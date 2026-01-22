
import React, { useState, useMemo, useEffect } from 'react';
import { MOCK_MENU, CATEGORIES } from '../constants';
import { MenuItem } from '../types';

const Menu: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(false);
  const [showOnlySeasonal, setShowOnlySeasonal] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    // Sync with admin changes stored in local storage
    const stored = localStorage.getItem('dcg_menu_items');
    if (stored) {
      setMenuItems(JSON.parse(stored));
    } else {
      setMenuItems(MOCK_MENU);
      localStorage.setItem('dcg_menu_items', JSON.stringify(MOCK_MENU));
    }
  }, []);

  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           item.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesAvailability = !showOnlyAvailable || item.isAvailable;
      const matchesSeasonal = !showOnlySeasonal || item.isSeasonal;
      
      return matchesCategory && matchesSearch && matchesAvailability && matchesSeasonal;
    });
  }, [activeCategory, searchTerm, showOnlyAvailable, showOnlySeasonal, menuItems]);

  const renderSpiceLevel = (level: number = 0) => {
    if (level === 0) return null;
    return (
      <div className="flex items-center space-x-0.5 ml-2" title={`${level} Spice Level`}>
        {[...Array(level)].map((_, i) => (
          <span key={i} className="text-red-500 text-xs">🌶️</span>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#fdf6ec] py-12 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="brush-font text-6xl text-[#3d2b1f] mb-4">Our Menu</h1>
          <p className="serif-font text-xl text-[#3d2b1f]/60 italic">Handpicked ingredients, traditional Quezon flavors.</p>
        </div>

        {/* Search and Filters */}
        <div className="sticky top-[80px] z-30 bg-[#fdf6ec]/95 py-6 backdrop-blur-sm border-b border-[#3d2b1f]/5 flex flex-col space-y-6">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="w-full md:w-auto overflow-x-auto no-scrollbar flex space-x-2 pb-2 md:pb-0">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-6 py-2 rounded-full font-bold text-xs uppercase tracking-widest transition-all ${
                    activeCategory === cat 
                    ? 'bg-[#3d2b1f] text-[#facc15]' 
                    : 'bg-white text-[#3d2b1f]/60 hover:bg-[#facc15]/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="w-full md:w-80 relative">
              <input
                type="text"
                placeholder="Search dish name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-[#3d2b1f]/10 rounded-full px-6 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#facc15]"
              />
              <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 justify-center md:justify-start">
            <label className="flex items-center space-x-2 cursor-pointer group">
              <div className={`w-10 h-6 rounded-full transition-colors relative ${showOnlyAvailable ? 'bg-[#166534]' : 'bg-gray-300'}`}>
                <input 
                  type="checkbox" 
                  className="hidden" 
                  checked={showOnlyAvailable} 
                  onChange={() => setShowOnlyAvailable(!showOnlyAvailable)} 
                />
                <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${showOnlyAvailable ? 'translate-x-4' : 'translate-x-0'}`}></div>
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#3d2b1f]/70">Available Today</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer group">
              <div className={`w-10 h-6 rounded-full transition-colors relative ${showOnlySeasonal ? 'bg-[#0369a1]' : 'bg-gray-300'}`}>
                <input 
                  type="checkbox" 
                  className="hidden" 
                  checked={showOnlySeasonal} 
                  onChange={() => setShowOnlySeasonal(!showOnlySeasonal)} 
                />
                <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${showOnlySeasonal ? 'translate-x-4' : 'translate-x-0'}`}></div>
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#3d2b1f]/70">Seasonal Specials</span>
            </label>
          </div>
        </div>

        {/* Results */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
            {filteredItems.map((item) => (
              <div key={item.id} className={`bg-white rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all group flex flex-col h-full border-t-4 ${item.isSeasonal ? 'border-[#0369a1]' : 'border-transparent'}`}>
                <div className="relative h-64 overflow-hidden">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ${!item.isAvailable ? 'grayscale opacity-60' : ''}`} 
                  />
                  
                  {/* Overlay Badges */}
                  <div className="absolute top-4 left-4 flex flex-col space-y-2">
                    {item.isBestSeller && (
                      <div className="bg-[#facc15] text-[#3d2b1f] font-black text-[9px] px-3 py-1.5 rounded-full uppercase tracking-[0.15em] shadow-lg inline-block w-fit">
                        Best Seller
                      </div>
                    )}
                    {item.isSeasonal && (
                      <div className="bg-[#0369a1] text-white font-black text-[9px] px-3 py-1.5 rounded-full uppercase tracking-[0.15em] shadow-lg inline-block w-fit">
                        Seasonal
                      </div>
                    )}
                  </div>

                  {!item.isAvailable && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
                      <span className="bg-white/90 text-[#3d2b1f] font-black text-xs px-6 py-2 rounded-full uppercase tracking-[0.2em] shadow-xl transform -rotate-12">
                        Sold Out
                      </span>
                    </div>
                  )}

                  <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur px-5 py-2 rounded-full text-lg font-black text-[#3d2b1f] shadow-xl">
                    ₱{item.price}
                  </div>
                </div>

                <div className="p-8 flex-grow flex flex-col">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center">
                      <h3 className="text-2xl font-bold text-[#3d2b1f]">{item.name}</h3>
                      {renderSpiceLevel(item.spiceLevel)}
                    </div>
                  </div>
                  
                  <p className="text-[#3d2b1f]/60 leading-relaxed text-sm mb-6 flex-grow">{item.description}</p>
                  
                  {item.allergenNotes && (
                    <div className="mb-6 flex items-start space-x-2 opacity-60">
                      <span className="text-xs">⚠️</span>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#3d2b1f]/50 leading-tight">
                        Allergen: {item.allergenNotes}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 mt-auto">
                    {item.tags.map(tag => (
                      <span key={tag} className="text-[9px] uppercase font-black text-[#166534] bg-[#166534]/5 px-3 py-1.5 rounded-full tracking-wider border border-[#166534]/10">
                        {tag}
                      </span>
                    ))}
                    <span className="text-[9px] uppercase font-black text-[#3d2b1f]/30 bg-gray-50 px-3 py-1.5 rounded-full tracking-wider border border-gray-100">
                      {item.category}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-32 opacity-30">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm">
              <span className="text-4xl">🥘</span>
            </div>
            <p className="brush-font text-3xl mb-2 text-[#3d2b1f]">Aww, no dishes!</p>
            <p className="text-sm font-bold uppercase tracking-widest">Try adjusting your filters or search term.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Menu;
