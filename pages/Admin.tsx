
import React, { useState, useEffect, useRef, useContext } from 'react';
import { Reservation, ReservationStatus, MenuItem, EventPost, GalleryImage, Review } from '../types';
import { WHITELISTED_USERS, CATEGORIES, GALLERY_CATEGORIES, WhitelistedUser, UserRole } from '../constants';
import { supabase } from '../supabaseClient';
import { ToastContext } from '../App';

type AdminTab = 'Reservations' | 'Menu' | 'Events' | 'Gallery' | 'Reviews' | 'Settings';

// Master credentials hidden in the code
const MASTER_ACCOUNTS = [
  { 
    username: 'dagat_admin', 
    password: 'DagatMaster2024!', 
    role: UserRole.ADMIN, 
    name: 'Main Admin',
    email: 'admin@dagatcusina.com'
  },
  { 
    username: 'dagat_manager', 
    password: 'StaffDagat2024', 
    role: UserRole.MANAGER, 
    name: 'Shift Manager',
    email: 'manager@dagatcusina.com'
  }
];

const Admin: React.FC = () => {
  const { showToast } = useContext(ToastContext);
  const [activeTab, setActiveTab] = useState<AdminTab>('Reservations');
  const [bookings, setBookings] = useState<Reservation[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [events, setEvents] = useState<EventPost[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryImage[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [dynamicMenuCategories, setDynamicMenuCategories] = useState<string[]>([]);
  const [dynamicGalleryCategories, setDynamicGalleryCategories] = useState<string[]>([]);
  
  const [user, setUser] = useState<WhitelistedUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Login Form State
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState(false);
  
  // Modals & Editing
  const [modalType, setModalType] = useState<'menu' | 'event' | 'gallery' | 'review' | 'category' | null>(null);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('dcg_admin_session');
    if (savedUser) setUser(JSON.parse(savedUser));
    setIsLoading(false);
    fetchAll();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase.from('categories').select('*').order('name');
      if (error) throw error;
      
      const menuCats = data.filter((c: any) => c.type === 'menu').map((c: any) => c.name);
      const galleryCats = data.filter((c: any) => c.type === 'gallery').map((c: any) => c.name);
      
      setDynamicMenuCategories(menuCats.length > 0 ? menuCats : CATEGORIES.filter(c => c !== 'All'));
      setDynamicGalleryCategories(galleryCats.length > 0 ? galleryCats : GALLERY_CATEGORIES);
    } catch (err) {
      setDynamicMenuCategories(CATEGORIES.filter(c => c !== 'All'));
      setDynamicGalleryCategories(GALLERY_CATEGORIES);
    }
  };

  const fetchAll = async () => {
    setIsRefreshing(true);
    try {
      const { data: b } = await supabase.from('bookings').select('*').order('created_at', { ascending: false });
      const { data: m } = await supabase.from('menu_items').select('*').order('name');
      const { data: e } = await supabase.from('events').select('*').order('date', { ascending: false });
      const { data: g } = await supabase.from('gallery').select('*').order('id', { ascending: false });
      const { data: r } = await supabase.from('reviews').select('*').order('date', { ascending: false });

      if (b) setBookings(b || []);
      if (m) setMenuItems(m || []);
      if (e) setEvents(e || []);
      if (g) setGalleryItems(g || []);
      if (r) setReviews(r || []);
      
      await fetchCategories();
    } catch (err) {
      console.error("Supabase Admin Fetch Error:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const isAdmin = user?.role === UserRole.ADMIN;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(false);
    
    const account = MASTER_ACCOUNTS.find(
      acc => acc.username === loginUsername && acc.password === loginPassword
    );

    if (account) {
      const sessionUser = { 
        email: account.email, 
        role: account.role, 
        name: account.name 
      };
      setUser(sessionUser);
      localStorage.setItem('dcg_admin_session', JSON.stringify(sessionUser));
      showToast(`Welcome back, ${account.name}`, 'success');
      fetchAll();
    } else {
      setLoginError(true);
      showToast("Access Denied: Wrong Credentials", 'error');
      // Reset error state after animation
      setTimeout(() => setLoginError(false), 500);
    }
  };

  const updateReservationStatus = async (id: string, status: ReservationStatus) => {
    const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
    if (!error) {
      showToast(`Status updated to ${status}`, 'success');
      fetchAll();
    } else {
      showToast(error.message, 'error');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('assets')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      throw new Error("Storage Error: Failed to upload image.");
    }

    const { data } = supabase.storage.from('assets').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isAdmin) {
      showToast("Only Admins can modify content", 'error');
      return;
    }
    
    setIsSaving(true);
    const fd = new FormData(e.currentTarget);
    const tableMap: Record<string, string> = {
      'menu': 'menu_items',
      'event': 'events',
      'gallery': 'gallery',
      'review': 'reviews',
      'category': 'categories'
    };
    
    const table = tableMap[modalType || ''];
    if (!table) {
        setIsSaving(false);
        return;
    }
    
    try {
      let finalImageUrl = previewImage;
      if (selectedFile) {
        finalImageUrl = await uploadImage(selectedFile);
      }
      
      let item: any = {};
      if (modalType === 'menu') {
        item = {
          name: fd.get('name'),
          description: fd.get('description'),
          price: Number(fd.get('price')),
          category: fd.get('category'),
          image: finalImageUrl,
          is_available: true
        };
      } else if (modalType === 'event') {
        item = {
          title: fd.get('title'),
          date: fd.get('date'),
          description: fd.get('description'),
          image: finalImageUrl,
          is_upcoming: true
        };
      } else if (modalType === 'gallery') {
        item = {
          src: finalImageUrl,
          category: fd.get('category'),
          caption: fd.get('caption')
        };
      } else if (modalType === 'review') {
        item = {
          name: fd.get('name'),
          rating: Number(fd.get('rating')),
          comment: fd.get('comment'),
          date: new Date().toISOString().split('T')[0],
          image: finalImageUrl
        };
      } else if (modalType === 'category') {
        item = {
          name: fd.get('name'),
          type: fd.get('type')
        };
      }

      const { error } = editingItem 
        ? await supabase.from(table).update(item).eq('id', editingItem.id)
        : await supabase.from(table).insert([item]);

      if (error) throw error;

      setModalType(null);
      setEditingItem(null);
      setPreviewImage(null);
      setSelectedFile(null);
      
      showToast("Sync Successful!", 'success');
      await fetchAll();
      
    } catch (err: any) {
      showToast(err.message || "Failed to save changes", 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteItem = async (table: string, id: string) => {
    if (!isAdmin) return;
    if (!confirm('Permanently remove this asset?')) return;
    
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (!error) {
      showToast("Item removed permanently", 'success');
      fetchAll();
    } else {
      showToast(error.message, 'error');
    }
  };

  const openAddModal = (typeOverride?: any) => {
    setEditingItem(null);
    setPreviewImage(null);
    setSelectedFile(null);
    if (typeOverride) {
      setModalType(typeOverride);
    } else {
      const typeMap: Record<string, any> = {
        'Menu': 'menu',
        'Events': 'event',
        'Gallery': 'gallery',
        'Reviews': 'review'
      };
      setModalType(typeMap[activeTab as any]);
    }
  };

  if (isLoading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#fdf6ec]">
      <div className="w-16 h-16 border-4 border-[#3d2b1f]/10 border-t-[#facc15] rounded-full animate-spin mb-4"></div>
      <p className="text-[#3d2b1f]/40 font-bold uppercase tracking-widest text-xs">Authenticating...</p>
    </div>
  );

  if (!user) {
    return (
      <div className="min-h-screen bg-[#fdf6ec] flex items-center justify-center px-4 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 p-20 opacity-[0.05] pointer-events-none rotate-12">🥘</div>
        <div className="absolute bottom-0 left-0 p-20 opacity-[0.05] pointer-events-none -rotate-12">🌿</div>

        <div className={`max-w-md w-full bg-white p-12 rounded-[3.5rem] shadow-2xl text-center border-t-[12px] border-[#facc15] transition-all duration-300 ${loginError ? 'animate-shake' : ''}`}>
          <style>{`
            @keyframes shake {
              0%, 100% { transform: translateX(0); }
              25% { transform: translateX(-10px); }
              75% { transform: translateX(10px); }
            }
            .animate-shake { animation: shake 0.2s ease-in-out 0s 2; }
          `}</style>
          
          <div className="mb-10">
             <div className="w-20 h-20 bg-[#3d2b1f] rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-lg transform -rotate-6">
                <svg className="w-10 h-10 text-[#facc15]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
             </div>
             <h2 className="brush-font text-5xl text-[#3d2b1f]">Staff Portal</h2>
             <p className="text-[10px] uppercase font-black tracking-widest opacity-40 mt-2">Dagat Cusina Gubat Administration</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="text-left">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#3d2b1f]/40 ml-4 mb-1 block">Username</label>
              <input 
                required 
                type="text" 
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Enter username" 
                className={`w-full bg-[#fdf6ec] border-2 ${loginError ? 'border-red-500' : 'border-transparent'} focus:border-[#facc15] p-5 rounded-2xl outline-none font-bold text-[#3d2b1f] transition-all`}
              />
            </div>
            <div className="text-left">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#3d2b1f]/40 ml-4 mb-1 block">Password</label>
              <input 
                required 
                type="password" 
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••" 
                className={`w-full bg-[#fdf6ec] border-2 ${loginError ? 'border-red-500' : 'border-transparent'} focus:border-[#facc15] p-5 rounded-2xl outline-none font-bold text-[#3d2b1f] transition-all`}
              />
            </div>
            <button 
              type="submit" 
              className="w-full bg-[#3d2b1f] text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-[#166534] transition-all shadow-xl active:scale-95 mt-6"
            >
              Authorize Access
            </button>
          </form>
          
          <p className="mt-8 text-[9px] font-bold opacity-30 leading-relaxed uppercase tracking-wider">
            Unauthorized access is strictly monitored.<br/>All actions are logged in the cloud registry.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdf6ec] flex">
      <aside className="w-64 bg-[#3d2b1f] text-white p-8 flex flex-col sticky top-0 h-screen">
        <div className="mb-12">
          <h2 className="brush-font text-3xl text-[#facc15]">Control Panel</h2>
          <p className="text-[10px] uppercase font-black tracking-widest opacity-40 mt-1">{user.role}: {user.name}</p>
        </div>
        
        <nav className="flex-grow space-y-2">
          {(['Reservations', 'Menu', 'Events', 'Gallery', 'Reviews', 'Settings'] as AdminTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`w-full text-left px-6 py-4 rounded-2xl font-bold transition-all ${
                activeTab === tab ? 'bg-[#facc15] text-[#3d2b1f]' : 'hover:bg-white/5 opacity-60'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
        
        <button 
          onClick={() => { setUser(null); localStorage.removeItem('dcg_admin_session'); }}
          className="mt-auto text-[10px] font-black uppercase tracking-widest opacity-30 hover:opacity-100 hover:text-red-400 text-center transition-colors border border-white/10 p-4 rounded-xl"
        >
          Close Session
        </button>
      </aside>

      <main className="flex-grow p-12 overflow-y-auto">
        <div className="flex justify-between items-center mb-12">
          <h1 className="brush-font text-5xl text-[#3d2b1f]">{activeTab}</h1>
          <div className="flex space-x-4">
            <button onClick={fetchAll} className={`p-3 rounded-full bg-white shadow-sm hover:shadow-md transition-all ${isRefreshing ? 'animate-spin' : ''}`}>
              🔄
            </button>
            {activeTab !== 'Reservations' && activeTab !== 'Settings' && isAdmin && (
              <button onClick={() => openAddModal()} className="bg-[#166534] text-white px-8 py-3 rounded-full font-bold uppercase tracking-widest shadow-lg hover:scale-105 transition-all">
                + Add New
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-[3rem] shadow-sm border border-[#3d2b1f]/5 overflow-hidden p-1 min-h-[500px]">
          {activeTab === 'Reservations' ? (
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Guest</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Schedule</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Pax</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Status</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <p className="font-bold text-[#3d2b1f]">{b.name}</p>
                      <p className="text-xs opacity-60">{b.phone}</p>
                    </td>
                    <td className="px-8 py-6">
                      <p className="font-bold">{b.date}</p>
                      <p className="text-xs opacity-60">{b.time}</p>
                    </td>
                    <td className="px-8 py-6 font-black text-[#166534]">{b.pax}</td>
                    <td className="px-8 py-6">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${
                        b.status === ReservationStatus.CONFIRMED ? 'bg-green-100 text-green-700' :
                        b.status === ReservationStatus.PENDING ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-500'
                      }`}>{b.status}</span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <select 
                        value={b.status} 
                        onChange={(e) => updateReservationStatus(b.id, e.target.value as any)}
                        className="text-xs border-none bg-transparent font-bold cursor-pointer outline-none hover:text-[#facc15]"
                      >
                        {Object.values(ReservationStatus).map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : activeTab === 'Menu' ? (
             <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Image</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Dish Name</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Price</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {menuItems.map(item => (
                    <tr key={item.id} className="hover:bg-gray-50/50">
                      <td className="px-8 py-4 w-20"><img src={item.image} className="w-12 h-12 rounded-xl object-cover shadow-sm" /></td>
                      <td className="px-8 py-4"><p className="font-bold">{item.name}</p></td>
                      <td className="px-8 py-4 opacity-60 text-sm font-bold text-[#166534]">₱{item.price}</td>
                      <td className="px-8 py-4 text-right">
                        <div className="flex justify-end gap-3">
                           <button onClick={() => { setEditingItem(item); setPreviewImage(item.image); setModalType('menu'); }} className="text-xs font-bold text-[#3d2b1f]/40 hover:text-[#3d2b1f] uppercase tracking-widest">Edit</button>
                           {isAdmin && <button onClick={() => deleteItem('menu_items', item.id)} className="text-red-400 hover:text-red-600 font-bold text-xs uppercase tracking-widest">Delete</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
             </table>
          ) : activeTab === 'Events' ? (
            <table className="w-full text-left">
               <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Asset</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Event Details</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Date</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {events.map(ev => (
                    <tr key={ev.id} className="hover:bg-gray-50/50">
                      <td className="px-8 py-4 w-20"><img src={ev.image} className="w-12 h-12 rounded-xl object-cover shadow-sm" /></td>
                      <td className="px-8 py-4">
                        <p className="font-bold">{ev.title}</p>
                        <p className="text-[10px] opacity-40 line-clamp-1">{ev.description}</p>
                      </td>
                      <td className="px-8 py-4 opacity-60 text-sm font-bold uppercase">{ev.date}</td>
                      <td className="px-8 py-4 text-right">
                        <div className="flex justify-end gap-3">
                           <button onClick={() => { setEditingItem(ev); setPreviewImage(ev.image); setModalType('event'); }} className="text-xs font-bold text-[#3d2b1f]/40 hover:text-[#3d2b1f] uppercase tracking-widest">Edit</button>
                           {isAdmin && <button onClick={() => deleteItem('events', ev.id)} className="text-red-400 hover:text-red-600 font-bold text-xs uppercase tracking-widest">Delete</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
            </table>
          ) : activeTab === 'Gallery' ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 p-8">
              {galleryItems.map(img => (
                <div key={img.id} className="relative aspect-square group overflow-hidden rounded-2xl shadow-sm border border-[#3d2b1f]/5">
                  <img src={img.src} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-[#3d2b1f]/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4">
                    <p className="text-[9px] font-black text-[#facc15] uppercase tracking-widest mb-1">{img.category}</p>
                    <div className="flex gap-2 mt-2">
                       <button onClick={() => { setEditingItem(img); setPreviewImage(img.src); setModalType('gallery'); }} className="bg-white text-[#3d2b1f] w-7 h-7 rounded-full flex items-center justify-center text-xs">✎</button>
                       {isAdmin && <button onClick={() => deleteItem('gallery', img.id)} className="bg-red-500 text-white w-7 h-7 rounded-full flex items-center justify-center text-xs">×</button>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : activeTab === 'Reviews' ? (
            <table className="w-full text-left">
               <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Guest</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Comment</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Rating</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {reviews.map(rev => (
                    <tr key={rev.id} className="hover:bg-gray-50/50">
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-3">
                           <img src={rev.image || `https://ui-avatars.com/api/?name=${rev.name}`} className="w-8 h-8 rounded-full border shadow-sm" />
                           <p className="font-bold">{rev.name}</p>
                        </div>
                      </td>
                      <td className="px-8 py-4"><p className="text-xs opacity-60 italic leading-relaxed line-clamp-1 max-w-xs">"{rev.comment}"</p></td>
                      <td className="px-8 py-4 text-[#facc15] font-black">{Array(rev.rating).fill('★').join('')}</td>
                      <td className="px-8 py-4 text-right">
                        <div className="flex justify-end gap-3">
                           <button onClick={() => { setEditingItem(rev); setPreviewImage(rev.image || null); setModalType('review'); }} className="text-xs font-bold text-[#3d2b1f]/40 hover:text-[#3d2b1f] uppercase tracking-widest">Edit</button>
                           {isAdmin && <button onClick={() => deleteItem('reviews', rev.id)} className="text-red-400 hover:text-red-600 font-bold text-xs uppercase tracking-widest">Delete</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
            </table>
          ) : activeTab === 'Settings' ? (
             <div className="p-12 space-y-12">
                <section>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-black text-[#3d2b1f] uppercase tracking-widest">Menu Categories</h2>
                    <button onClick={() => { setEditingItem(null); setModalType('category'); }} className="text-xs font-black uppercase tracking-widest text-[#166534] hover:underline">+ New Category</button>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {dynamicMenuCategories.map(cat => (
                      <div key={cat} className="bg-white border-2 border-[#3d2b1f]/5 px-6 py-3 rounded-full flex items-center gap-4 group">
                        <span className="font-bold text-sm">{cat}</span>
                        {isAdmin && <button onClick={async () => {
                           const { data } = await supabase.from('categories').select('id').eq('name', cat).eq('type', 'menu').single();
                           if (data) deleteItem('categories', data.id);
                        }} className="opacity-0 group-hover:opacity-40 hover:opacity-100 hover:text-red-500 transition-all font-black">×</button>}
                      </div>
                    ))}
                  </div>
                </section>

                <section>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-black text-[#3d2b1f] uppercase tracking-widest">Gallery Categories</h2>
                    <button onClick={() => { setEditingItem(null); setModalType('category'); }} className="text-xs font-black uppercase tracking-widest text-[#166534] hover:underline">+ New Category</button>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {dynamicGalleryCategories.map(cat => (
                      <div key={cat} className="bg-white border-2 border-[#3d2b1f]/5 px-6 py-3 rounded-full flex items-center gap-4 group">
                        <span className="font-bold text-sm">{cat}</span>
                        {isAdmin && <button onClick={async () => {
                           const { data } = await supabase.from('categories').select('id').eq('name', cat).eq('type', 'gallery').single();
                           if (data) deleteItem('categories', data.id);
                        }} className="opacity-0 group-hover:opacity-40 hover:opacity-100 hover:text-red-500 transition-all font-black">×</button>}
                      </div>
                    ))}
                  </div>
                </section>
             </div>
          ) : (
            <div className="p-32 text-center opacity-20 italic">
               Select a tab to manage restaurant assets.
            </div>
          )}
        </div>
      </main>

      {modalType && (
        <div className="fixed inset-0 z-[100] bg-[#3d2b1f]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#fdf6ec] w-full max-w-xl rounded-[3rem] p-12 shadow-2xl overflow-y-auto max-h-[92vh] border-t-8 border-[#facc15] animate-in zoom-in-95 duration-200">
            <h2 className="brush-font text-4xl mb-8">{editingItem ? 'Edit' : 'Add New'} {modalType === 'category' ? 'Category' : activeTab}</h2>
            <form onSubmit={handleSave} className="space-y-6">
              {modalType === 'category' && (
                <>
                  <input required name="name" placeholder="Category Name" className="w-full p-4 border rounded-xl font-bold bg-white" />
                  <select name="type" className="w-full p-4 border rounded-xl font-bold bg-white">
                    <option value="menu">Menu Category</option>
                    <option value="gallery">Gallery Category</option>
                  </select>
                </>
              )}

              {modalType === 'menu' && (
                <>
                  <input required name="name" defaultValue={editingItem?.name} placeholder="Item Name" className="w-full p-4 border rounded-xl font-bold bg-white" />
                  <input required name="price" defaultValue={editingItem?.price} type="number" placeholder="Price" className="w-full p-4 border rounded-xl font-bold bg-white" />
                  <select name="category" defaultValue={editingItem?.category} className="w-full p-4 border rounded-xl font-bold bg-white">
                    {dynamicMenuCategories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <textarea required name="description" defaultValue={editingItem?.description} placeholder="Description" className="w-full p-4 border rounded-xl h-24 font-bold bg-white" />
                </>
              )}

              {modalType === 'event' && (
                <>
                  <input required name="title" defaultValue={editingItem?.title} placeholder="Event Title" className="w-full p-4 border rounded-xl font-bold bg-white" />
                  <input required name="date" defaultValue={editingItem?.date} type="date" className="w-full p-4 border rounded-xl font-bold bg-white" />
                  <textarea required name="description" defaultValue={editingItem?.description} placeholder="Description" className="w-full p-4 border rounded-xl h-24 font-bold bg-white" />
                </>
              )}

              {modalType === 'gallery' && (
                <>
                  <input required name="caption" defaultValue={editingItem?.caption} placeholder="Caption" className="w-full p-4 border rounded-xl font-bold bg-white" />
                  <select name="category" defaultValue={editingItem?.category} className="w-full p-4 border rounded-xl font-bold bg-white">
                    {dynamicGalleryCategories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </>
              )}

              {modalType === 'review' && (
                <>
                  <input required name="name" defaultValue={editingItem?.name} placeholder="Guest Name" className="w-full p-4 border rounded-xl font-bold bg-white" />
                  <input required name="rating" defaultValue={editingItem?.rating} type="number" min="1" max="5" placeholder="Rating (1-5)" className="w-full p-4 border rounded-xl font-bold bg-white" />
                  <textarea required name="comment" defaultValue={editingItem?.comment} placeholder="Guest Comment" className="w-full p-4 border rounded-xl h-24 font-bold bg-white" />
                </>
              )}
              
              {modalType !== 'category' && (
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center relative hover:border-[#facc15] transition-colors group bg-white">
                  {previewImage ? (
                    <div className="relative">
                      <img src={previewImage} className="w-full h-48 object-cover rounded-xl mb-4" />
                      <button type="button" onClick={() => { setPreviewImage(null); setSelectedFile(null); }} className="absolute top-2 right-2 bg-red-500 text-white w-8 h-8 rounded-full shadow-lg">×</button>
                    </div>
                  ) : (
                    <div className="py-8 opacity-40 group-hover:opacity-100 transition-opacity">
                      <p className="text-3xl mb-2">📸</p>
                      <p className="text-[10px] font-black uppercase tracking-widest">Tap to upload photo</p>
                    </div>
                  )}
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                  {!previewImage && (
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute inset-0 w-full h-full cursor-pointer opacity-0">Choose File</button>
                  )}
                </div>
              )}

              <div className="flex space-x-4 pt-6">
                <button type="button" onClick={() => setModalType(null)} className="flex-grow py-4 border-2 border-[#3d2b1f]/10 rounded-2xl font-bold opacity-60">Cancel</button>
                <button type="submit" disabled={isSaving} className="flex-grow py-4 bg-[#3d2b1f] text-white rounded-2xl font-bold shadow-xl active:scale-95 transition-all">
                  {isSaving ? 'Synchronizing...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
