
import React, { useState, useEffect, useContext, useRef } from 'react';
import { Reservation, ReservationStatus, MenuItem, EventPost, GalleryImage, Review } from '../types';
import { CATEGORIES, GALLERY_CATEGORIES, UserRole, WhitelistedUser } from '../constants';
import { supabase } from '../supabaseClient';
import { ToastContext } from '../App';

type AdminTab = 'Reservations' | 'Menu' | 'Events' | 'Gallery' | 'Reviews' | 'Settings';

const MASTER_ACCOUNTS = [
  { username: 'dagat_admin', password: 'DagatMaster2024!', role: UserRole.ADMIN, name: 'Main Admin' },
  { username: 'dagat_manager', password: 'StaffDagat2024', role: UserRole.MANAGER, name: 'Shift Manager' }
];

const Admin: React.FC = () => {
  const { showToast } = useContext(ToastContext);
  const [activeTab, setActiveTab] = useState<AdminTab>('Reservations');
  const [bookings, setBookings] = useState<Reservation[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [events, setEvents] = useState<EventPost[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryImage[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  
  const [dbCategories, setDbCategories] = useState<{id: string, name: string, type: string}[]>([]);
  const [categoriesTableMissing, setCategoriesTableMissing] = useState(false);
  
  const [user, setUser] = useState<WhitelistedUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState(false);
  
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
    if (savedUser) fetchAll();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase.from('categories').select('*').order('name');
      if (error) {
        if (error.code === 'PGRST204' || error.code === 'PGRST205' || error.message.toLowerCase().includes('not found')) {
          setCategoriesTableMissing(true);
        }
        throw error;
      }
      setCategoriesTableMissing(false);
      setDbCategories(data || []);
    } catch (err) {
      console.error("Categories fetch failed:", err);
    }
  };

  const fetchAll = async () => {
    setIsRefreshing(true);
    try {
      const [b, m, e, g, r] = await Promise.all([
        supabase.from('bookings').select('*').order('created_at', { ascending: false }),
        supabase.from('menu_items').select('*').order('name'),
        supabase.from('events').select('*').order('date', { ascending: false }),
        supabase.from('gallery').select('*').order('id', { ascending: false }),
        supabase.from('reviews').select('*').order('date', { ascending: false })
      ]);

      await fetchCategories();

      if (b.data) setBookings(b.data);
      if (m.data) setMenuItems(m.data);
      if (e.data) setEvents(e.data);
      if (g.data) setGalleryItems(g.data);
      if (r.data) setReviews(r.data);
    } catch (err) {
      console.error("Bulk fetch failed:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const menuCats = [...new Set([
    ...CATEGORIES.filter(c => c !== 'All'), 
    ...dbCategories.filter(c => c.type === 'menu').map(c => c.name)
  ])];
  
  const galleryCats = [...new Set([
    ...GALLERY_CATEGORIES, 
    ...dbCategories.filter(c => c.type === 'gallery').map(c => c.name)
  ])];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const account = MASTER_ACCOUNTS.find(acc => acc.username === loginUsername && acc.password === loginPassword);
    if (account) {
      const sessionUser = { email: `${account.username}@dagat.com`, role: account.role, name: account.name };
      setUser(sessionUser);
      localStorage.setItem('dcg_admin_session', JSON.stringify(sessionUser));
      showToast(`Welcome back, ${account.name}`, 'success');
      fetchAll();
    } else {
      setLoginError(true);
      showToast("Access Denied", 'error');
      setTimeout(() => setLoginError(false), 500);
    }
  };

  const deleteItem = async (table: string, id: string) => {
    if (!confirm('Permanently delete this item?')) return;
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (!error) { 
      showToast("Item removed", 'success'); 
      fetchAll(); 
    } else {
      showToast(error.message, 'error');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Manage 50MB Limit: Warn if file is over 1MB
      if (file.size > 1024 * 1024) {
        showToast("File exceeds 1MB. Please compress it to save storage space.", "error");
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    // Note: Bucket name changed to 'assets' to match user's provided SQL script
    const { error: uploadError } = await supabase.storage
      .from('assets')
      .upload(filePath, file);

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}. Make sure 'assets' bucket exists.`);
    }

    const { data: { publicUrl } } = supabase.storage
      .from('assets')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    const fd = new FormData(e.currentTarget);
    const tableMap: Record<string, string> = { 
      menu: 'menu_items', 
      event: 'events', 
      gallery: 'gallery', 
      review: 'reviews', 
      category: 'categories' 
    };
    const table = tableMap[modalType!];
    
    try {
      let finalImageUrl = previewImage;

      if (selectedFile) {
        finalImageUrl = await uploadImage(selectedFile);
      }

      let item: any = {};
      if (modalType === 'menu') {
        item = { 
          name: fd.get('name'), 
          price: Number(fd.get('price')), 
          category: fd.get('category'), 
          description: fd.get('description'), 
          image: finalImageUrl || 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2',
          is_available: true 
        };
      } else if (modalType === 'category') {
        item = { 
          name: fd.get('name'), 
          type: fd.get('type') 
        };
      } else if (modalType === 'event') {
        item = { 
          title: fd.get('title'), 
          date: fd.get('date'), 
          description: fd.get('description'), 
          image: finalImageUrl || 'https://images.unsplash.com/photo-1514525253361-bee8718a74a2',
          is_upcoming: true 
        };
      } else if (modalType === 'gallery') {
        item = { 
          caption: fd.get('caption'), 
          category: fd.get('category'), 
          src: finalImageUrl || (editingItem ? editingItem.src : 'https://picsum.photos/seed/dagat/800/800') 
        };
      } else if (modalType === 'review') {
        item = {
          name: fd.get('name'),
          rating: Number(fd.get('rating')),
          comment: fd.get('comment'),
          image: finalImageUrl || null,
          date: editingItem ? editingItem.date : new Date().toISOString().split('T')[0]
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
      showToast(editingItem ? "Updated successfully" : "Added successfully", 'success');
      fetchAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const updateReservationStatus = async (id: string, status: ReservationStatus) => {
    const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
    if (!error) { showToast("Status updated", 'success'); fetchAll(); }
    else showToast(error.message, 'error');
  };

  // REUSABLE HIGH-CONTRAST STYLES
  const inputBaseStyle = "w-full p-4 rounded-xl border-2 border-[#3d2b1f]/20 bg-white text-[#3d2b1f] focus:border-[#facc15] focus:ring-4 focus:ring-[#facc15]/10 outline-none font-bold shadow-sm placeholder-[#3d2b1f]/30 transition-all";
  const labelBaseStyle = "block text-[10px] font-black uppercase text-[#3d2b1f]/70 mb-2 ml-1 tracking-widest";
  
  // ACTION COLUMN SELECT STYLE: Forced high contrast light background (White bg, Dark Brown text)
  const tableSelectStyle = "text-[11px] font-black bg-white !bg-white text-[#3d2b1f] !text-[#3d2b1f] border-2 border-[#3d2b1f]/15 rounded-lg px-3 py-2 focus:border-[#facc15] outline-none shadow-sm cursor-pointer hover:bg-gray-50 transition-colors appearance-none pr-8 bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2024%2024%22%20stroke%3D%22%233d2b1f%22%3E%3Cpath%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%222%22%20d%3D%22M19%209l-7%207-7-7%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1em_1em] bg-[right_0.5rem_center] bg-no-repeat";

  if (isLoading) return <div className="min-h-screen flex items-center justify-center font-black uppercase tracking-widest opacity-30 animate-pulse">Initializing Portal...</div>;

  if (!user) {
    return (
      <div className="min-h-screen bg-[#3d2b1f] flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className={`bg-[#fdf6ec] p-10 rounded-[3rem] shadow-2xl w-full max-w-md transition-all ${loginError ? 'animate-shake' : ''}`}>
          <h2 className="brush-font text-5xl text-[#3d2b1f] mb-8 text-center">Staff Entrance</h2>
          <div className="space-y-4">
            <input type="text" placeholder="Username" className={inputBaseStyle} value={loginUsername} onChange={e => setLoginUsername(e.target.value)} required />
            <input type="password" placeholder="Password" className={inputBaseStyle} value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required />
            <button type="submit" className="w-full bg-[#3d2b1f] text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-[#166534] transition-all">Authorize</button>
          </div>
        </form>
      </div>
    );
  }

  const getAddButtonLabel = () => {
    switch (activeTab) {
      case 'Menu': return 'Menu Item';
      case 'Events': return 'Event';
      case 'Gallery': return 'Photo';
      case 'Reviews': return 'Review';
      default: return activeTab.slice(0, -1);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-[#3d2b1f] text-white p-6 hidden lg:flex flex-col border-r border-white/5 h-screen sticky top-0">
        <h2 className="brush-font text-3xl text-[#facc15] mb-10">Admin Portal</h2>
        <nav className="flex-grow space-y-2">
          {(['Reservations', 'Menu', 'Events', 'Gallery', 'Reviews', 'Settings'] as AdminTab[]).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`w-full text-left px-4 py-3 rounded-xl font-bold transition-all ${activeTab === tab ? 'bg-[#facc15] text-[#3d2b1f]' : 'hover:bg-white/10 opacity-70 hover:opacity-100'}`}>{tab}</button>
          ))}
        </nav>
        <button onClick={() => { setUser(null); localStorage.removeItem('dcg_admin_session'); }} className="mt-10 text-[10px] font-black opacity-30 hover:opacity-100 uppercase tracking-widest border border-white/20 py-2 rounded-full">Logout Session</button>
      </aside>

      <main className="flex-grow p-8 overflow-x-hidden">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-black text-[#3d2b1f] uppercase tracking-tighter">{activeTab}</h1>
            <p className="text-xs opacity-40 font-bold uppercase tracking-widest">Management Console</p>
          </div>
          <div className="flex gap-4">
            {activeTab !== 'Reservations' && activeTab !== 'Settings' && (
              <button onClick={() => { 
                setEditingItem(null); 
                setPreviewImage(null); 
                setSelectedFile(null);
                setModalType((activeTab === 'Menu' ? 'menu' : activeTab === 'Events' ? 'event' : activeTab === 'Gallery' ? 'gallery' : 'review') as any); 
              }} className="bg-[#166534] text-white px-6 py-3 rounded-full font-black uppercase tracking-widest text-[10px] shadow-lg hover:bg-[#14532d] transition-all">
                Add New {getAddButtonLabel()}
              </button>
            )}
            <button onClick={fetchAll} className={`p-3 rounded-full bg-white shadow-md border border-gray-100 transition-all ${isRefreshing ? 'animate-spin' : ''}`}>
               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-[#0369a1]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357-2H15" />
               </svg>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden min-h-[400px]">
          {activeTab === 'Reservations' && (
             bookings.length > 0 ? (
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b">
                    <tr className="text-[10px] uppercase tracking-widest font-black opacity-40">
                      <th className="px-8 py-4">Guest</th><th className="px-8 py-4">Schedule</th><th className="px-8 py-4 text-center">Pax</th><th className="px-8 py-4 text-center">Status</th><th className="px-8 py-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {bookings.map(b => (
                      <tr key={b.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-8 py-4 font-bold text-[#3d2b1f]">{b.name}</td>
                        <td className="px-8 py-4 font-bold text-[#3d2b1f]/70">{b.date} {b.time}</td>
                        <td className="px-8 py-4 font-black text-center">{b.pax}</td>
                        <td className="px-8 py-4 text-center">
                          <span className="px-3 py-1 bg-[#fdf6ec] text-[#3d2b1f] border border-[#3d2b1f]/10 rounded-full text-[9px] font-black uppercase">
                            {b.status}
                          </span>
                        </td>
                        <td className="px-8 py-4 text-center">
                          <div className="inline-block relative">
                            <select 
                              className={tableSelectStyle} 
                              value={b.status} 
                              onChange={(e) => updateReservationStatus(b.id, e.target.value as ReservationStatus)}
                            >
                              {Object.values(ReservationStatus).map(s => (
                                <option key={s} value={s} className="font-bold text-[#3d2b1f] bg-white">
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             ) : <div className="p-20 text-center opacity-30 italic font-bold">No reservations found.</div>
          )}

          {activeTab === 'Menu' && (
             menuItems.length > 0 ? (
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b">
                    <tr className="text-[10px] uppercase tracking-widest font-black opacity-40">
                      <th className="px-8 py-4">Dish</th><th className="px-8 py-4">Category</th><th className="px-8 py-4">Price</th><th className="px-8 py-4 text-right">Ops</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {menuItems.map(m => (
                      <tr key={m.id}>
                        <td className="px-8 py-4 flex items-center gap-4"><img src={m.image} className="w-10 h-10 rounded-lg object-cover" /><p className="font-bold">{m.name}</p></td>
                        <td className="px-8 py-4 text-xs font-bold opacity-40 uppercase">{m.category}</td>
                        <td className="px-8 py-4 font-black">₱{m.price}</td>
                        <td className="px-8 py-4 text-right">
                          <button onClick={() => { setEditingItem(m); setPreviewImage(m.image); setModalType('menu'); }} className="text-[10px] font-black text-blue-600 mr-4 uppercase">Edit</button>
                          <button onClick={() => deleteItem('menu_items', m.id)} className="text-[10px] font-black text-red-600 uppercase">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             ) : <div className="p-20 text-center opacity-30 italic font-bold">Menu is empty. Click "Add New" to begin.</div>
          )}

          {activeTab === 'Events' && (
             events.length > 0 ? (
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b">
                    <tr className="text-[10px] uppercase tracking-widest font-black opacity-40">
                      <th className="px-8 py-4">Event</th><th className="px-8 py-4">Date</th><th className="px-8 py-4 text-right">Ops</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {events.map(ev => (
                      <tr key={ev.id}>
                        <td className="px-8 py-4 flex items-center gap-4"><img src={ev.image} className="w-10 h-10 rounded-lg object-cover" /><p className="font-bold">{ev.title}</p></td>
                        <td className="px-8 py-4 text-xs font-bold uppercase">{ev.date}</td>
                        <td className="px-8 py-4 text-right">
                          <button onClick={() => { setEditingItem(ev); setPreviewImage(ev.image); setModalType('event'); }} className="text-[10px] font-black text-blue-600 mr-4 uppercase">Edit</button>
                          <button onClick={() => deleteItem('events', ev.id)} className="text-[10px] font-black text-red-600 uppercase">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             ) : <div className="p-20 text-center opacity-30 italic font-bold">No events posted.</div>
          )}

          {activeTab === 'Settings' && (
            <div className="p-10 space-y-12 max-w-4xl mx-auto">
              {/* Storage Strategy Section for 50MB Limit */}
              <section className="bg-amber-50 p-8 rounded-[2rem] border-2 border-[#facc15]/30 shadow-sm">
                <h3 className="text-[#3d2b1f] font-black uppercase text-sm tracking-widest mb-4 flex items-center gap-2">
                  <span>🚀</span> Free Tier Storage Optimizer (50MB Limit)
                </h3>
                <p className="text-[#3d2b1f]/70 text-[11px] mb-6 leading-relaxed">
                  Your Supabase account is limited to 50MB. At 5MB per photo, you can only upload 10 images. 
                  However, if you compress images to 150KB, you can upload over <strong>300 images</strong>!
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white/90 p-5 rounded-2xl shadow-sm border border-[#3d2b1f]/5">
                    <p className="font-black text-[10px] text-[#166534] uppercase mb-2">Rule 1: Compress Before Upload</p>
                    <p className="text-[10px] text-[#3d2b1f]/70">Use <strong>TinyPNG.com</strong> or <strong>Squoosh.app</strong> to reduce image size without losing quality. Aim for under 200KB per file.</p>
                  </div>
                  <div className="bg-white/90 p-5 rounded-2xl shadow-sm border border-[#3d2b1f]/5">
                    <p className="font-black text-[10px] text-[#0369a1] uppercase mb-2">Rule 2: Optimal Resolution</p>
                    <p className="text-[10px] text-[#3d2b1f]/70">Dagat's website only needs images at <strong>1200px width</strong>. Standard phone photos are 4000px+, which is unnecessarily large.</p>
                  </div>
                </div>
              </section>

              <section className="bg-red-50 p-8 rounded-[2rem] border-2 border-dashed border-red-200">
                <h3 className="text-red-800 font-black uppercase text-sm tracking-widest mb-4 flex items-center gap-2">
                  <span>🛠️</span> Current SQL Status & Table Access
                </h3>
                <p className="text-red-700 text-[11px] mb-6 leading-relaxed">
                  Make sure you have run the following SQL for the 'assets' bucket in your Supabase Editor:
                </p>
                <div className="relative group">
                  <pre className="bg-[#3d2b1f] text-[#facc15] p-6 rounded-2xl text-[10px] overflow-x-auto shadow-xl">
{`-- Ensure 'assets' bucket exists
INSERT INTO storage.buckets (id, name, public) 
VALUES ('assets', 'assets', true) 
ON CONFLICT (id) DO UPDATE SET public = true;

-- Allow Public Access to the 'assets' bucket
create policy "Public Access" on storage.objects for select to anon using (bucket_id = 'assets');
create policy "Public Upload" on storage.objects for insert to anon with check (bucket_id = 'assets');
create policy "Public Update" on storage.objects for update to anon using (bucket_id = 'assets');
create policy "Public Delete" on storage.objects for delete to anon using (bucket_id = 'assets');`}
                  </pre>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(`create policy "Public Access" on storage.objects for select to anon using (bucket_id = 'assets');\ncreate policy "Public Upload" on storage.objects for insert to anon with check (bucket_id = 'assets');`);
                      showToast("SQL Copied!", "success");
                    }}
                    className="absolute top-4 right-4 bg-white/10 text-white p-2 rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-white/20"
                  >
                    Copy
                  </button>
                </div>
              </section>

              <section>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-black text-[#3d2b1f] uppercase tracking-tighter text-xl">Manage Categories</h3>
                  <button onClick={() => { setEditingItem(null); setModalType('category'); }} className="text-[10px] font-black text-[#166534] bg-[#166534]/10 px-6 py-3 rounded-full uppercase hover:bg-[#166534] hover:text-white transition-all">+ Add New Category</button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="border rounded-2xl overflow-hidden bg-white shadow-sm">
                    <div className="bg-[#166534] text-white p-3 text-[10px] font-black uppercase tracking-widest text-center">Food & Drinks</div>
                    <table className="w-full text-left text-xs">
                      <tbody className="divide-y">
                        {dbCategories.filter(c => c.type === 'menu').map(cat => (
                          <tr key={cat.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-bold uppercase">{cat.name}</td>
                            <td className="px-4 py-3 text-right">
                              <button onClick={() => { setEditingItem(cat); setModalType('category'); }} className="text-[9px] font-black text-blue-600 mr-3 uppercase">Edit</button>
                              <button onClick={() => deleteItem('categories', cat.id)} className="text-[9px] font-black text-red-600 uppercase">Delete</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="border rounded-2xl overflow-hidden bg-white shadow-sm">
                    <div className="bg-[#0369a1] text-white p-3 text-[10px] font-black uppercase tracking-widest text-center">Gallery Topics</div>
                    <table className="w-full text-left text-xs">
                      <tbody className="divide-y">
                        {dbCategories.filter(c => c.type === 'gallery').map(cat => (
                          <tr key={cat.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-bold uppercase">{cat.name}</td>
                            <td className="px-4 py-3 text-right">
                              <button onClick={() => { setEditingItem(cat); setModalType('category'); }} className="text-[9px] font-black text-blue-600 mr-3 uppercase">Edit</button>
                              <button onClick={() => deleteItem('categories', cat.id)} className="text-[9px] font-black text-red-600 uppercase">Delete</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'Gallery' && (
             galleryItems.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 p-8">
                  {galleryItems.map(img => (
                    <div key={img.id} className="group relative aspect-square rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                      <img src={img.src} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center p-2 text-center transition-opacity">
                         <p className="text-white text-[9px] font-black uppercase mb-3 tracking-widest">{img.category}</p>
                         <div className="flex flex-col gap-2">
                            <button onClick={() => { setEditingItem(img); setPreviewImage(img.src); setModalType('gallery'); }} className="bg-white text-[#3d2b1f] text-[9px] font-black px-4 py-1.5 rounded-full uppercase">Edit</button>
                            <button onClick={() => deleteItem('gallery', img.id)} className="bg-red-500 text-white text-[9px] font-black px-4 py-1.5 rounded-full uppercase">Delete</button>
                         </div>
                      </div>
                    </div>
                  ))}
                </div>
             ) : <div className="p-20 text-center opacity-30 italic font-bold">Gallery is empty.</div>
          )}

          {activeTab === 'Reviews' && (
             reviews.length > 0 ? (
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b">
                    <tr className="text-[10px] uppercase tracking-widest font-black opacity-40">
                      <th className="px-8 py-4">Reviewer</th><th className="px-8 py-4">Comment</th><th className="px-8 py-4">Rating</th><th className="px-8 py-4 text-right">Ops</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {reviews.map(r => (
                      <tr key={r.id}>
                        <td className="px-8 py-4 font-bold flex items-center gap-3 text-[#3d2b1f]">
                          <img src={r.image || `https://ui-avatars.com/api/?name=${r.name}&background=facc15`} className="w-8 h-8 rounded-full object-cover border border-gray-100 shadow-sm" />
                          {r.name}
                        </td>
                        <td className="px-8 py-4 text-xs opacity-60 italic max-w-md truncate text-[#3d2b1f]">"{r.comment}"</td>
                        <td className="px-8 py-4 font-black text-[#facc15]">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</td>
                        <td className="px-8 py-4 text-right">
                          <button onClick={() => { setEditingItem(r); setPreviewImage(r.image || null); setModalType('review'); }} className="text-[10px] font-black text-blue-600 mr-4 uppercase">Edit</button>
                          <button onClick={() => deleteItem('reviews', r.id)} className="text-[10px] font-black text-red-600 uppercase">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             ) : <div className="p-20 text-center opacity-30 italic font-bold">No guest reviews yet.</div>
          )}
        </div>
      </main>

      {/* Editor Modal */}
      {modalType && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#fdf6ec] w-full max-w-lg rounded-[3rem] p-10 shadow-2xl border-t-[10px] border-[#facc15] overflow-y-auto max-h-[90vh] border-b-[8px] border-[#3d2b1f]/20">
            <h2 className="brush-font text-4xl mb-8 text-[#3d2b1f]">{editingItem ? 'Update' : 'Add New'} {modalType.charAt(0).toUpperCase() + modalType.slice(1)}</h2>
            <form onSubmit={handleSave} className="space-y-5">
              {modalType === 'category' ? (
                <>
                  <label className={labelBaseStyle}>Category Name</label>
                  <input name="name" defaultValue={editingItem?.name} placeholder="e.g. Pasta, Cocktails" className={inputBaseStyle} required />
                  <label className={labelBaseStyle}>App Section</label>
                  <select name="type" defaultValue={editingItem?.type || 'menu'} className={inputBaseStyle}>
                    <option value="menu" className="text-[#3d2b1f] font-bold bg-white">Menu (Food/Drinks)</option>
                    <option value="gallery" className="text-[#3d2b1f] font-bold bg-white">Gallery (Photos)</option>
                  </select>
                </>
              ) : (
                <>
                  <div className="mb-2">
                    <label className={labelBaseStyle}>Upload Asset (Max 1MB)</label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="group relative h-44 bg-white border-2 border-dashed border-[#3d2b1f]/20 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-[#facc15] transition-all overflow-hidden shadow-inner"
                    >
                      {previewImage ? (
                        <>
                          <img src={previewImage} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-[#3d2b1f]/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <span className="text-white text-[10px] font-black uppercase tracking-widest bg-[#3d2b1f] px-6 py-3 rounded-full shadow-xl">Swap Image</span>
                          </div>
                        </>
                      ) : (
                        <div className="text-center p-6">
                          <span className="text-3xl mb-3 block">🖼️</span>
                          <span className="text-[10px] font-black uppercase tracking-widest text-[#3d2b1f]/50">Choose Compressed Photo</span>
                        </div>
                      )}
                      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
                    </div>
                    <p className="text-[9px] font-bold text-[#3d2b1f]/40 mt-3 italic text-center uppercase tracking-widest">Helpful: Compress at TinyPNG before uploading!</p>
                  </div>

                  <label className={labelBaseStyle}>
                    {modalType === 'review' ? 'Guest Name' : (modalType === 'event' ? 'Event Title' : 'Item Name')}
                  </label>
                  <input 
                    name={modalType === 'event' ? 'title' : (modalType === 'gallery' ? 'caption' : 'name')} 
                    defaultValue={editingItem?.name || editingItem?.title || editingItem?.caption} 
                    placeholder="Enter details..." 
                    className={inputBaseStyle} 
                    required 
                  />

                  {modalType === 'review' && (
                    <>
                      <label className={labelBaseStyle}>Rating</label>
                      <select name="rating" defaultValue={editingItem?.rating || 5} className={inputBaseStyle}>
                        {[5, 4, 3, 2, 1].map(num => <option key={num} value={num} className="font-bold text-[#3d2b1f] bg-white">{num} Stars</option>)}
                      </select>
                    </>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    {modalType === 'menu' && (
                      <div>
                        <label className={labelBaseStyle}>Price (₱)</label>
                        <input name="price" defaultValue={editingItem?.price} type="number" className={inputBaseStyle} required />
                      </div>
                    )}
                    {modalType === 'event' && (
                       <div>
                         <label className={labelBaseStyle}>Event Date</label>
                         <input name="date" type="date" defaultValue={editingItem?.date} className={inputBaseStyle} required />
                       </div>
                    )}
                    {(modalType === 'menu' || modalType === 'gallery') && (
                      <div className={modalType === 'gallery' ? 'col-span-2' : ''}>
                        <label className={labelBaseStyle}>Category</label>
                        <select name="category" defaultValue={editingItem?.category} className={inputBaseStyle}>
                          {(modalType === 'menu' ? menuCats : galleryCats).map(c => <option key={c} value={c} className="font-bold text-[#3d2b1f] bg-white">{c}</option>)}
                        </select>
                      </div>
                    )}
                  </div>

                  {modalType !== 'gallery' && (
                    <>
                      <label className={labelBaseStyle}>{modalType === 'review' ? 'Testimonial' : 'Short Description'}</label>
                      <textarea 
                        name={modalType === 'review' ? 'comment' : 'description'} 
                        defaultValue={editingItem?.description || editingItem?.comment} 
                        placeholder="Type some context..." 
                        className={`${inputBaseStyle} h-28 resize-none`} 
                      />
                    </>
                  )}
                </>
              )}

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => { setModalType(null); setEditingItem(null); setSelectedFile(null); }} className="flex-grow py-4 rounded-2xl font-black uppercase text-[10px] border-2 border-[#3d2b1f]/10 bg-white text-[#3d2b1f] hover:bg-gray-50 tracking-widest transition-all">Cancel</button>
                <button type="submit" disabled={isSaving} className="flex-grow py-4 rounded-2xl font-black uppercase text-[10px] bg-[#3d2b1f] text-white shadow-xl hover:bg-[#166534] disabled:opacity-50 transition-all tracking-widest">
                  {isSaving ? 'Saving...' : (editingItem ? 'Update Record' : 'Add to List')}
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
