
import React, { useState, useEffect, useRef } from 'react';
import { Reservation, ReservationStatus, MenuItem, EventPost, GalleryImage, Review } from '../types';
import { WHITELISTED_USERS, UserRole, WhitelistedUser, MOCK_MENU, CATEGORIES, MOCK_EVENTS, MOCK_GALLERY, GALLERY_CATEGORIES, MOCK_REVIEWS } from '../constants';
import { jwtDecode } from 'jwt-decode';

interface GoogleUser {
  email: string;
  name: string;
  picture: string;
  sub: string;
}

const Admin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'Reservations' | 'Menu' | 'Events' | 'Gallery' | 'Reviews'>('Reservations');
  const [bookings, setBookings] = useState<Reservation[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [events, setEvents] = useState<EventPost[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryImage[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  
  const [user, setUser] = useState<WhitelistedUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false);
  const [filter, setFilter] = useState<ReservationStatus | 'All'>('All');
  
  // Modals & Editing
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null);
  
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventPost | null>(null);
  
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [editingGallery, setEditingGallery] = useState<GalleryImage | null>(null);

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const GOOGLE_CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com"; 
  const IS_PRODUCTION = false; 

  useEffect(() => {
    const savedUser = localStorage.getItem('dcg_admin_session');
    if (savedUser) setUser(JSON.parse(savedUser));
    setIsLoading(false);

    // Load Bookings
    const storedBookings = localStorage.getItem('bookings');
    if (storedBookings) setBookings(JSON.parse(storedBookings).reverse());

    // Load Menu
    const storedMenu = localStorage.getItem('dcg_menu_items');
    if (storedMenu) setMenuItems(JSON.parse(storedMenu));
    else setMenuItems(MOCK_MENU);

    // Load Events
    const storedEvents = localStorage.getItem('dcg_events');
    if (storedEvents) setEvents(JSON.parse(storedEvents));
    else setEvents(MOCK_EVENTS);

    // Load Gallery
    const storedGallery = localStorage.getItem('dcg_gallery');
    if (storedGallery) setGalleryItems(JSON.parse(storedGallery));
    else setGalleryItems(MOCK_GALLERY);

    // Load Reviews
    const storedReviews = localStorage.getItem('dcg_reviews');
    if (storedReviews) setReviews(JSON.parse(storedReviews));
    else setReviews(MOCK_REVIEWS);

    const checkGoogle = setInterval(() => {
      // @ts-ignore
      if (window.google && window.google.accounts) {
        setIsGoogleLoaded(true);
        clearInterval(checkGoogle);
      }
    }, 500);
    return () => clearInterval(checkGoogle);
  }, []);

  useEffect(() => {
    if (isGoogleLoaded && !user && !isLoading) {
      try {
        // @ts-ignore
        window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: handleGoogleResponse });
        if (googleBtnRef.current) {
          // @ts-ignore
          window.google.accounts.id.renderButton(googleBtnRef.current, { theme: "filled_blue", size: "large", width: googleBtnRef.current.offsetWidth, text: "signin_with", shape: "pill" });
        }
      } catch (err) { console.error("Google Init Error:", err); }
    }
  }, [isGoogleLoaded, user, isLoading]);

  const handleGoogleResponse = (response: any) => {
    try {
      const decoded: GoogleUser = jwtDecode(response.credential);
      const matchedUser = WHITELISTED_USERS.find(u => u.email === decoded.email);
      if (matchedUser) {
        setUser(matchedUser);
        localStorage.setItem('dcg_admin_session', JSON.stringify(matchedUser));
        setAuthError(null);
      } else {
        setAuthError(`Access Denied: ${decoded.email} is not authorized.`);
      }
    } catch (err) { setAuthError("Authentication failed."); }
  };

  const handleDevOverride = (mockEmail: string) => {
    const matchedUser = WHITELISTED_USERS.find(u => u.email === mockEmail);
    if (matchedUser) {
      setUser(matchedUser);
      localStorage.setItem('dcg_admin_session', JSON.stringify(matchedUser));
      setAuthError(null);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('dcg_admin_session');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const updateReservationStatus = (id: string, status: ReservationStatus) => {
    const updated = bookings.map(b => b.id === id ? { ...b, status } : b);
    setBookings(updated);
    localStorage.setItem('bookings', JSON.stringify([...updated].reverse()));
  };

  const handleSaveMenu = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const item: MenuItem = {
      id: editingMenu?.id || Math.random().toString(36).substr(2, 9),
      name: fd.get('name') as string,
      description: fd.get('description') as string,
      price: Number(fd.get('price')),
      category: fd.get('category') as string,
      image: previewImage || editingMenu?.image || 'https://picsum.photos/600/400',
      tags: (fd.get('tags') as string).split(',').map(t => t.trim()).filter(Boolean),
      isAvailable: fd.get('isAvailable') === 'on',
      isSeasonal: fd.get('isSeasonal') === 'on',
      isBestSeller: fd.get('isBestSeller') === 'on',
      spiceLevel: Number(fd.get('spiceLevel')),
      allergenNotes: fd.get('allergenNotes') as string,
    };
    const updated = editingMenu ? menuItems.map(m => m.id === item.id ? item : m) : [...menuItems, item];
    setMenuItems(updated);
    localStorage.setItem('dcg_menu_items', JSON.stringify(updated));
    setShowMenuModal(false);
    setEditingMenu(null);
    setPreviewImage(null);
  };

  const handleSaveEvent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const item: EventPost = {
      id: editingEvent?.id || Math.random().toString(36).substr(2, 9),
      title: fd.get('title') as string,
      date: fd.get('date') as string,
      description: fd.get('description') as string,
      image: previewImage || editingEvent?.image || 'https://picsum.photos/800/600',
      isUpcoming: fd.get('isUpcoming') === 'on'
    };
    const updated = editingEvent ? events.map(ev => ev.id === item.id ? item : ev) : [...events, item];
    setEvents(updated);
    localStorage.setItem('dcg_events', JSON.stringify(updated));
    setShowEventModal(false);
    setEditingEvent(null);
    setPreviewImage(null);
  };

  const handleSaveGallery = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const item: GalleryImage = {
      id: editingGallery?.id || Math.random().toString(36).substr(2, 9),
      src: previewImage || editingGallery?.src || 'https://picsum.photos/800/800',
      category: fd.get('category') as string,
      caption: fd.get('caption') as string
    };
    const updated = editingGallery ? galleryItems.map(g => g.id === item.id ? item : g) : [...galleryItems, item];
    setGalleryItems(updated);
    localStorage.setItem('dcg_gallery', JSON.stringify(updated));
    setShowGalleryModal(false);
    setEditingGallery(null);
    setPreviewImage(null);
  };

  const handleSaveReview = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const item: Review = {
      id: editingReview?.id || Math.random().toString(36).substr(2, 9),
      name: fd.get('name') as string,
      rating: reviewRating,
      comment: fd.get('comment') as string,
      date: fd.get('date') as string || new Date().toISOString().split('T')[0],
      image: previewImage || editingReview?.image || undefined,
    };
    const updated = editingReview ? reviews.map(r => r.id === item.id ? item : r) : [...reviews, item];
    setReviews(updated);
    localStorage.setItem('dcg_reviews', JSON.stringify(updated));
    setShowReviewModal(false);
    setEditingReview(null);
    setPreviewImage(null);
  };

  const deleteItem = (type: 'menu' | 'event' | 'gallery' | 'review', id: string) => {
    if (!confirm(`Are you sure you want to delete this ${type}?`)) return;
    if (type === 'menu') {
      const updated = menuItems.filter(m => m.id !== id);
      setMenuItems(updated);
      localStorage.setItem('dcg_menu_items', JSON.stringify(updated));
    } else if (type === 'event') {
      const updated = events.filter(e => e.id !== id);
      setEvents(updated);
      localStorage.setItem('dcg_events', JSON.stringify(updated));
    } else if (type === 'gallery') {
      const updated = galleryItems.filter(g => g.id !== id);
      setGalleryItems(updated);
      localStorage.setItem('dcg_gallery', JSON.stringify(updated));
    } else if (type === 'review') {
      const updated = reviews.filter(r => r.id !== id);
      setReviews(updated);
      localStorage.setItem('dcg_reviews', JSON.stringify(updated));
    }
  };

  if (isLoading) return <div className="min-h-screen bg-[#fdf6ec] flex items-center justify-center font-bold text-[#3d2b1f]">Loading Dagat Portal...</div>;

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fdf6ec] px-4">
        <div className="bg-white p-10 rounded-[3rem] shadow-2xl w-full max-w-md border-t-[12px] border-[#3d2b1f] text-center">
          <h2 className="brush-font text-4xl text-[#3d2b1f] mb-2 uppercase">Staff Access</h2>
          <div ref={googleBtnRef} className="min-h-[50px] flex justify-center mt-4"></div>
          {authError && <div className="mt-4 p-4 bg-red-50 text-red-700 text-xs rounded-2xl border border-red-100">{authError}</div>}
        </div>
        {!IS_PRODUCTION && (
          <div className="mt-8 w-full max-w-md bg-orange-50 border-2 border-dashed border-orange-200 p-6 rounded-[2rem] text-center">
            <h4 className="text-[10px] font-black text-orange-600 uppercase tracking-[0.2em] mb-4">Dev Bypass</h4>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => handleDevOverride('admin@example.com')} className="bg-orange-600 text-white text-[10px] font-bold py-2 px-4 rounded-full">Admin</button>
              <button onClick={() => handleDevOverride('manager@dagatcusina.com')} className="bg-white border text-orange-600 text-[10px] font-bold py-2 px-4 rounded-full">Manager</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdf6ec]">
      <div className="bg-[#3d2b1f] text-[#fdf6ec] px-4 md:px-8 py-4 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-[#facc15] rounded-full flex items-center justify-center text-[#3d2b1f] font-bold shadow-sm">{user.name.charAt(0)}</div>
              <div className="hidden sm:block">
                <p className="font-bold text-sm leading-none">{user.name}</p>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] mt-1 text-[#facc15]">{user.role}</p>
              </div>
            </div>
            <nav className="flex items-center space-x-1 bg-white/5 rounded-full p-1 overflow-x-auto no-scrollbar max-w-[300px] sm:max-w-none">
              {(['Reservations', 'Menu', 'Events', 'Gallery', 'Reviews'] as const).map(tab => (
                <button 
                  key={tab} 
                  onClick={() => setActiveTab(tab)} 
                  className={`px-4 py-2 rounded-full text-[9px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === tab ? 'bg-[#facc15] text-[#3d2b1f]' : 'text-white/60 hover:text-white'}`}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>
          <button onClick={handleLogout} className="text-[10px] font-bold uppercase bg-white/10 px-6 py-2 rounded-full hover:bg-white/20">Sign Out</button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 md:p-8">
        {/* --- TAB: RESERVATIONS --- */}
        {activeTab === 'Reservations' && (
          <>
            <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-4">
              <h1 className="brush-font text-5xl text-[#3d2b1f]">Reservations</h1>
              <select className="bg-white border p-3 rounded-2xl font-bold text-sm shadow-sm border-[#3d2b1f]/10" value={filter} onChange={(e) => setFilter(e.target.value as any)}>
                <option value="All">All Statuses</option>
                {Object.values(ReservationStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-[#3d2b1f]/10">
              <table className="w-full text-left">
                <thead className="bg-[#fdf6ec]/80 text-[#3d2b1f]/40 text-[10px] uppercase tracking-[0.2em]">
                  <tr>
                    <th className="p-8 font-bold">Booking Details</th>
                    <th className="p-8 font-bold">Customer</th>
                    <th className="p-8 font-bold">Status</th>
                    <th className="p-8 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#3d2b1f]/5">
                  {bookings.filter(b => filter === 'All' || b.status === filter).map(b => (
                    <tr key={b.id} className="hover:bg-[#fdf6ec]/20 transition-all">
                      <td className="p-8">
                        <p className="font-bold text-[#3d2b1f] text-lg leading-tight">#{b.id}</p>
                        <p className="text-[11px] opacity-60 font-medium mt-1">{new Date(b.date).toLocaleDateString()} • {b.time} • {b.pax} Guests</p>
                      </td>
                      <td className="p-8">
                        <p className="font-bold text-base text-[#3d2b1f]">{b.name}</p>
                        <p className="text-xs text-[#3d2b1f]/60">{b.phone}</p>
                      </td>
                      <td className="p-8">
                        <span className={`text-[10px] uppercase font-bold px-4 py-2 rounded-full tracking-widest ${b.status === ReservationStatus.CONFIRMED ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="p-8 text-right">
                        <select className="text-[10px] border border-[#3d2b1f]/10 p-2.5 rounded-2xl font-bold bg-white" value={b.status} onChange={(e) => updateReservationStatus(b.id, e.target.value as ReservationStatus)}>
                          {Object.values(ReservationStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* --- TAB: MENU --- */}
        {activeTab === 'Menu' && (
          <>
            <div className="flex justify-between items-center mb-12">
              <h1 className="brush-font text-5xl text-[#3d2b1f]">Menu Manager</h1>
              <button onClick={() => { setEditingMenu(null); setPreviewImage(null); setShowMenuModal(true); }} className="bg-[#3d2b1f] text-white px-8 py-3 rounded-2xl font-bold text-sm shadow-xl">+ Add Dish</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {menuItems.map(item => (
                <div key={item.id} className="bg-white rounded-[2rem] p-6 shadow-xl border border-[#3d2b1f]/5 flex flex-col">
                  <img src={item.image} className="w-full h-40 object-cover rounded-2xl mb-4" alt={item.name} />
                  <div className="flex-grow">
                    <h3 className="font-bold text-lg text-[#3d2b1f]">{item.name}</h3>
                    <p className="text-xs text-[#166534] font-black uppercase mb-2">{item.category} • ₱{item.price}</p>
                    <p className="text-[10px] opacity-60 line-clamp-2">{item.description}</p>
                  </div>
                  <div className="mt-6 flex justify-between gap-2">
                    <button onClick={() => { setEditingMenu(item); setPreviewImage(null); setShowMenuModal(true); }} className="flex-1 bg-gray-50 text-[10px] font-black uppercase py-2 rounded-xl border border-gray-100 hover:bg-gray-100">Edit</button>
                    <button onClick={() => deleteItem('menu', item.id)} className="flex-1 bg-red-50 text-red-600 text-[10px] font-black uppercase py-2 rounded-xl border border-red-100 hover:bg-red-100">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* --- TAB: EVENTS --- */}
        {activeTab === 'Events' && (
          <>
            <div className="flex justify-between items-center mb-12">
              <h1 className="brush-font text-5xl text-[#3d2b1f]">Events Manager</h1>
              <button onClick={() => { setEditingEvent(null); setPreviewImage(null); setShowEventModal(true); }} className="bg-[#166534] text-white px-8 py-3 rounded-2xl font-bold text-sm shadow-xl">+ Add Event</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {events.map(ev => (
                <div key={ev.id} className="bg-white rounded-[2rem] overflow-hidden shadow-xl border border-[#3d2b1f]/5 flex flex-col md:flex-row">
                  <img src={ev.image} className="w-full md:w-48 h-48 object-cover" alt={ev.title} />
                  <div className="p-6 flex flex-col flex-grow">
                    <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full w-fit mb-2 ${ev.isUpcoming ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {ev.isUpcoming ? 'Upcoming' : 'Past Event'}
                    </span>
                    <h3 className="font-bold text-xl text-[#3d2b1f] mb-1">{ev.title}</h3>
                    <p className="text-xs text-[#3d2b1f]/60 font-bold mb-3">{new Date(ev.date).toDateString()}</p>
                    <p className="text-[11px] opacity-60 flex-grow line-clamp-3">{ev.description}</p>
                    <div className="mt-4 flex gap-4">
                      <button onClick={() => { setEditingEvent(ev); setPreviewImage(null); setShowEventModal(true); }} className="text-[10px] font-black uppercase text-[#3d2b1f] hover:underline">Edit</button>
                      <button onClick={() => deleteItem('event', ev.id)} className="text-[10px] font-black uppercase text-red-500 hover:underline">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* --- TAB: GALLERY --- */}
        {activeTab === 'Gallery' && (
          <>
            <div className="flex justify-between items-center mb-12">
              <h1 className="brush-font text-5xl text-[#3d2b1f]">Gallery Manager</h1>
              <button onClick={() => { setEditingGallery(null); setPreviewImage(null); setShowGalleryModal(true); }} className="bg-[#0369a1] text-white px-8 py-3 rounded-2xl font-bold text-sm shadow-xl">+ Add Photo</button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {galleryItems.map(g => (
                <div key={g.id} className="relative group rounded-2xl overflow-hidden aspect-square border border-[#3d2b1f]/10">
                  <img src={g.src} className="w-full h-full object-cover" alt={g.caption} />
                  <div className="absolute inset-0 bg-[#3d2b1f]/80 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center p-4 transition-all text-center">
                    <p className="text-white text-[10px] font-bold mb-1">{g.caption}</p>
                    <p className="text-[#facc15] text-[8px] font-black uppercase mb-4 tracking-widest">{g.category}</p>
                    <div className="flex gap-2">
                      <button onClick={() => { setEditingGallery(g); setPreviewImage(null); setShowGalleryModal(true); }} className="bg-white/20 p-2 rounded-full text-white hover:bg-white/40"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg></button>
                      <button onClick={() => deleteItem('gallery', g.id)} className="bg-red-500/20 p-2 rounded-full text-white hover:bg-red-500/40"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* --- TAB: REVIEWS --- */}
        {activeTab === 'Reviews' && (
          <>
            <div className="flex justify-between items-center mb-12">
              <h1 className="brush-font text-5xl text-[#3d2b1f]">Reviews & Testimonials</h1>
              <button onClick={() => { setEditingReview(null); setReviewRating(5); setPreviewImage(null); setShowReviewModal(true); }} className="bg-[#facc15] text-[#3d2b1f] px-8 py-3 rounded-2xl font-bold text-sm shadow-xl">+ Add Review</button>
            </div>
            
            <div className="bg-[#3d2b1f] text-white p-6 rounded-3xl mb-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
              <div>
                <h4 className="font-bold text-lg text-[#facc15] mb-2 uppercase tracking-wider">Social Proof CTA</h4>
                <p className="text-sm opacity-70">Linking to your official Facebook reviews increases credibility.</p>
              </div>
              <a href="https://facebook.com/DagatCusinaGubatOfficial/reviews" target="_blank" rel="noreferrer" className="bg-white text-[#3d2b1f] px-6 py-2 rounded-full font-bold text-xs uppercase tracking-widest">Share Experience Link</a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {reviews.map(r => (
                <div key={r.id} className="bg-white rounded-[2.5rem] p-8 shadow-xl flex flex-col relative overflow-hidden group">
                  <div className="flex items-center space-x-4 mb-6">
                    <img src={r.image || `https://ui-avatars.com/api/?name=${r.name}&background=facc15&color=3d2b1f`} className="w-14 h-14 rounded-full object-cover shadow-md" alt={r.name} />
                    <div>
                      <h4 className="font-bold text-[#3d2b1f]">{r.name}</h4>
                      <p className="text-[10px] opacity-40 font-bold uppercase">{r.date}</p>
                    </div>
                  </div>
                  <div className="flex text-[#facc15] mb-4 text-xs">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={i < r.rating ? 'opacity-100' : 'opacity-20'}>★</span>
                    ))}
                  </div>
                  <p className="text-[#3d2b1f]/70 italic text-sm leading-relaxed mb-8 flex-grow">"{r.comment}"</p>
                  <div className="flex gap-4">
                    <button onClick={() => { setEditingReview(r); setReviewRating(r.rating); setPreviewImage(null); setShowReviewModal(true); }} className="text-[10px] font-black uppercase text-[#3d2b1f] hover:underline">Edit</button>
                    <button onClick={() => deleteItem('review', r.id)} className="text-[10px] font-black uppercase text-red-500 hover:underline">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* --- MODAL: MENU --- */}
      {showMenuModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-[3rem] w-full max-w-2xl p-10 relative my-8">
            <button onClick={() => setShowMenuModal(false)} className="absolute top-8 right-8 text-2xl opacity-40 hover:opacity-100">&times;</button>
            <h2 className="brush-font text-4xl mb-8 text-[#3d2b1f]">{editingMenu ? 'Edit Dish' : 'Add Dish'}</h2>
            <form onSubmit={handleSaveMenu} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <div onClick={() => fileInputRef.current?.click()} className="w-full aspect-video rounded-3xl border-4 border-dashed border-[#3d2b1f]/10 bg-gray-50 flex items-center justify-center overflow-hidden cursor-pointer hover:border-[#facc15] transition-all">
                  {previewImage || editingMenu?.image ? <img src={previewImage || editingMenu?.image} className="w-full h-full object-cover" /> : <div className="text-center"><p className="text-[10px] font-black uppercase opacity-30 tracking-widest">Click to upload photo</p></div>}
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="text-[10px] font-black uppercase opacity-40 mb-1 block">Name</label>
                <input required name="name" defaultValue={editingMenu?.name} className="w-full p-3 border rounded-xl bg-gray-50" />
              </div>
              <div className="md:col-span-2">
                <label className="text-[10px] font-black uppercase opacity-40 mb-1 block">Description</label>
                <textarea name="description" defaultValue={editingMenu?.description} className="w-full p-3 border rounded-xl bg-gray-50 h-20" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase opacity-40 mb-1 block">Price</label>
                <input type="number" name="price" defaultValue={editingMenu?.price} className="w-full p-3 border rounded-xl bg-gray-50" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase opacity-40 mb-1 block">Category</label>
                <select name="category" defaultValue={editingMenu?.category || 'Seafood'} className="w-full p-3 border rounded-xl bg-gray-50">
                  {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="md:col-span-2 py-2 flex gap-6">
                <label className="flex items-center space-x-2 text-xs font-bold uppercase"><input type="checkbox" name="isAvailable" defaultChecked={editingMenu ? editingMenu.isAvailable : true} /> <span>Available</span></label>
                <label className="flex items-center space-x-2 text-xs font-bold uppercase"><input type="checkbox" name="isBestSeller" defaultChecked={editingMenu?.isBestSeller} /> <span>Best Seller</span></label>
              </div>
              <button type="submit" className="md:col-span-2 bg-[#3d2b1f] text-white py-4 rounded-2xl font-bold hover:bg-[#166534] transition-all">Save Changes</button>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: EVENT --- */}
      {showEventModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-[3rem] w-full max-w-xl p-10 relative my-8">
            <button onClick={() => setShowEventModal(false)} className="absolute top-8 right-8 text-2xl opacity-40 hover:opacity-100">&times;</button>
            <h2 className="brush-font text-4xl mb-8 text-[#3d2b1f]">{editingEvent ? 'Edit Event' : 'Add Event'}</h2>
            <form onSubmit={handleSaveEvent} className="space-y-6">
              <div onClick={() => fileInputRef.current?.click()} className="w-full aspect-video rounded-3xl border-4 border-dashed border-[#3d2b1f]/10 bg-gray-50 flex items-center justify-center overflow-hidden cursor-pointer">
                {previewImage || editingEvent?.image ? <img src={previewImage || editingEvent?.image} className="w-full h-full object-cover" /> : <div className="text-center"><p className="text-[10px] font-black uppercase opacity-30">Click to upload photo</p></div>}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black uppercase opacity-40 mb-1 block">Title</label>
                  <input required name="title" defaultValue={editingEvent?.title} className="w-full p-3 border rounded-xl bg-gray-50" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase opacity-40 mb-1 block">Date</label>
                  <input required type="date" name="date" defaultValue={editingEvent?.date} className="w-full p-3 border rounded-xl bg-gray-50" />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <input type="checkbox" name="isUpcoming" defaultChecked={editingEvent ? editingEvent.isUpcoming : true} />
                  <label className="text-xs font-bold uppercase">Upcoming</label>
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black uppercase opacity-40 mb-1 block">Description</label>
                  <textarea required name="description" defaultValue={editingEvent?.description} className="w-full p-3 border rounded-xl bg-gray-50 h-24" />
                </div>
              </div>
              <button type="submit" className="w-full bg-[#166534] text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all">Save Event</button>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: GALLERY --- */}
      {showGalleryModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[3rem] w-full max-w-lg p-10 relative">
            <button onClick={() => setShowGalleryModal(false)} className="absolute top-8 right-8 text-2xl opacity-40 hover:opacity-100">&times;</button>
            <h2 className="brush-font text-4xl mb-8 text-[#3d2b1f]">{editingGallery ? 'Edit Photo' : 'Add Photo'}</h2>
            <form onSubmit={handleSaveGallery} className="space-y-6">
              <div onClick={() => fileInputRef.current?.click()} className="w-full aspect-square max-w-[250px] mx-auto rounded-3xl border-4 border-dashed border-[#3d2b1f]/10 bg-gray-50 flex items-center justify-center overflow-hidden cursor-pointer">
                {previewImage || editingGallery?.src ? <img src={previewImage || editingGallery?.src} className="w-full h-full object-cover" /> : <p className="text-[10px] font-black uppercase opacity-30">Click to upload</p>}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase opacity-40 mb-1 block">Title (Caption)</label>
                <input required name="caption" defaultValue={editingGallery?.caption} className="w-full p-3 border rounded-xl bg-gray-50" placeholder="e.g. Beautiful Sunset Dining" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase opacity-40 mb-1 block">Category (Subtitle)</label>
                <select name="category" defaultValue={editingGallery?.category || 'Ambience'} className="w-full p-3 border rounded-xl bg-gray-50">
                  {GALLERY_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <button type="submit" className="w-full bg-[#0369a1] text-white py-4 rounded-2xl font-bold hover:opacity-90">Save Photo</button>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: REVIEW --- */}
      {showReviewModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-[3rem] w-full max-w-xl p-10 relative my-8">
            <button onClick={() => setShowReviewModal(false)} className="absolute top-8 right-8 text-2xl opacity-40 hover:opacity-100">&times;</button>
            <h2 className="brush-font text-4xl mb-8 text-[#3d2b1f]">{editingReview ? 'Edit Review' : 'Add Review'}</h2>
            <form onSubmit={handleSaveReview} className="space-y-6">
              <div className="flex flex-col items-center">
                <div onClick={() => fileInputRef.current?.click()} className="w-32 h-32 rounded-full border-4 border-dashed border-[#3d2b1f]/10 bg-gray-50 flex items-center justify-center overflow-hidden cursor-pointer mb-2">
                  {previewImage || editingReview?.image ? <img src={previewImage || editingReview?.image} className="w-full h-full object-cover" /> : <p className="text-[8px] font-black uppercase opacity-30">Photo</p>}
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                </div>
                <p className="text-[9px] font-bold uppercase opacity-40 tracking-widest">Customer Avatar</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black uppercase opacity-40 mb-1 block">Customer Name</label>
                  <input required name="name" defaultValue={editingReview?.name} className="w-full p-3 border rounded-xl bg-gray-50" placeholder="Maria Santos" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase opacity-40 mb-1 block">Date</label>
                  <input type="date" name="date" defaultValue={editingReview?.date || new Date().toISOString().split('T')[0]} className="w-full p-3 border rounded-xl bg-gray-50" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase opacity-40 mb-1 block">Rating</label>
                  <div className="flex space-x-2 p-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button key={star} type="button" onClick={() => setReviewRating(star)} className={`text-2xl ${star <= reviewRating ? 'text-[#facc15]' : 'text-gray-200'}`}>★</button>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black uppercase opacity-40 mb-1 block">Comment / Short Quote</label>
                  <textarea required name="comment" defaultValue={editingReview?.comment} className="w-full p-3 border rounded-xl bg-gray-50 h-32" placeholder="Tell us about the food and experience..." />
                </div>
              </div>
              <button type="submit" className="w-full bg-[#facc15] text-[#3d2b1f] py-4 rounded-2xl font-bold hover:opacity-90 shadow-lg">Save Testimonial</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
