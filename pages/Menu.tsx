
import React, { useState, useMemo, useEffect } from 'react';
import { MOCK_MENU, CATEGORIES } from '../constants';
import { MenuItem } from '../types';
import { supabase } from '../supabaseClient';

const Menu: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [dbCategories, setDbCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [menuRes, catRes] = await Promise.all([
          supabase.from('menu_items').select('*').order('name', { ascending: true }),
          supabase.from('categories').select('name').eq('type', 'menu').order('name')
        ]);

        if (menuRes.error) throw menuRes.error;
        
        // Use database data or fallback to MOCK/Constants
        setMenuItems(menuRes.data && menuRes.data.length > 0 ? menuRes.data : (MOCK_MENU as any));
        
        if (!catRes.error && catRes.data) {
          setDbCategories(catRes.data.map(c => c.name));
        }
      } catch (err) {
        console.error('Fetch Error:', err);
        setMenuItems(MOCK_MENU as any);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Merge default categories with DB categories for the filter bar
  const allCategories = [...new Set(['All', ...CATEGORIES.filter(c => c !== 'All'), ...dbCategories])];

  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesAvailability = !showOnlyAvailable || item.is_available;
      return matchesCategory && matchesSearch && matchesAvailability;
    });
  }, [activeCategory, searchTerm, showOnlyAvailable, menuItems]);

  if (loading) return <div className="min-h-screen flex items-center justify-center font-black uppercase tracking-widest opacity-30 animate-pulse">Preparing Menu...</div>;

  return (
    <div className="min-h-screen bg-[#fdf6ec] py-12 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="brush-font text-6xl text-[#3d2b1f]">Our Menu</h1>
          <div className="h-1 w-24 bg-[#facc15] mx-auto mt-4 rounded-full"></div>
        </div>

        <div className="flex flex-col md:flex-row gap-6 mb-12 items-center justify-between">
           <div className="w-full md:w-auto overflow-x-auto no-scrollbar flex space-x-2 pb-2">
              {allCategories.map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)} className={`whitespace-nowrap px-6 py-2.5 rounded-full font-bold text-[10px] uppercase tracking-widest transition-all shadow-sm ${activeCategory === cat ? 'bg-[#3d2b1f] text-[#facc15]' : 'bg-white text-[#3d2b1f]/60 hover:bg-[#3d2b1f]/5'}`}>
                  {cat}
                </button>
              ))}
           </div>
           
           <div className="flex items-center space-x-4">
              <input 
                type="text" 
                placeholder="Search dish..."
                className="bg-white border border-[#3d2b1f]/10 rounded-full px-6 py-2 text-sm focus:ring-2 focus:ring-[#facc15] outline-none w-48"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
           </div>
        </div>

        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((item) => (
              <div key={item.id} className="bg-white rounded-[2.5rem] overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 group flex flex-col h-full border border-[#3d2b1f]/5">
                <div className="relative h-72 overflow-hidden">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute bottom-6 right-6 bg-white/95 backdrop-blur-sm px-6 py-2.5 rounded-full text-xl font-black text-[#3d2b1f] shadow-2xl border border-[#facc15]/20">₱{item.price}</div>
                  {!item.is_available && (
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
                      <span className="bg-white text-[#3d2b1f] px-6 py-2 rounded-full font-black text-xs uppercase tracking-widest">Sold Out</span>
                    </div>
                  )}
                </div>
                <div className="p-10 flex flex-col flex-grow">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-2xl font-bold text-[#3d2b1f] leading-tight">{item.name}</h3>
                  </div>
                  <p className="text-[#3d2b1f]/60 leading-relaxed text-sm flex-grow">{item.description}</p>
                  <div className="mt-8 pt-6 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#166534]">{item.category}</span>
                    {item.is_best_seller && <span className="text-[10px] font-black uppercase tracking-widest text-[#facc15]">Best Seller ★</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-32 opacity-30 italic">
             <p className="text-2xl font-bold">No dishes found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Menu;
