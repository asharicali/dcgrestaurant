
import React, { useState, useEffect, createContext, useContext } from 'react';
import { MemoryRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Reservations from './pages/Reservations';
import Admin from './pages/Admin';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import Policies from './pages/Policies';
import { CONTACT_INFO } from './constants';

// Context for Toasts
interface ToastContextType {
  showToast: (message: string, type?: 'success' | 'error') => void;
}
export const ToastContext = createContext<ToastContextType>({ showToast: () => {} });

// Helper to ensure page starts at top when navigating
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const Toast: React.FC<{ message: string; type: 'success' | 'error'; onClose: () => void }> = ({ message, type, onClose }) => (
  <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] px-6 py-4 rounded-2xl shadow-2xl border flex items-center space-x-3 animate-in slide-in-from-bottom-10 fade-in duration-300 ${
    type === 'success' ? 'bg-[#166534] text-white border-[#166534]' : 'bg-red-600 text-white border-red-700'
  }`}>
    <span className="text-xl">{type === 'success' ? '🥘' : '⚠️'}</span>
    <span className="font-bold text-sm tracking-wide">{message}</span>
    <button onClick={onClose} className="ml-4 opacity-60 hover:opacity-100">&times;</button>
  </div>
);

const NipaHutLogo: React.FC = () => (
  <div className="relative w-12 h-12 mr-3 float-animation">
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
      <line x1="30" y1="70" x2="30" y2="90" stroke="#3d2b1f" strokeWidth="4" />
      <line x1="70" y1="70" x2="70" y2="90" stroke="#3d2b1f" strokeWidth="4" />
      <rect x="25" y="45" width="50" height="35" fill="#fdf6ec" stroke="#3d2b1f" strokeWidth="3" rx="2" />
      <rect x="42" y="55" width="16" height="25" fill="#3d2b1f" rx="1" />
      <path d="M15 50 L50 15 L85 50 Z" fill="#3d2b1f" />
      <path d="M20 50 L50 22 L80 50" stroke="#facc15" strokeWidth="2" fill="none" opacity="0.5" />
      <circle cx="65" cy="25" r="3" fill="#3d2b1f" opacity="0.3" className="animate-pulse" />
      <circle cx="72" cy="18" r="2" fill="#3d2b1f" opacity="0.2" className="animate-pulse delay-75" />
    </svg>
    <div className="absolute top-1/2 -right-1 bg-[#facc15] text-[6px] font-black px-1 rounded transform rotate-12 border border-[#3d2b1f]">
      OPEN
    </div>
  </div>
);

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Menu', path: '/menu' },
    { name: 'Reservations', path: '/reservations' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Contact', path: '/contact' },
  ];

  const handleNav = (path: string) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#fdf6ec]/95 backdrop-blur-sm border-b border-[#3d2b1f]/10 px-4 md:px-8 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <button onClick={() => navigate('/')} className="flex items-center text-left hover:opacity-90 transition-opacity">
          <NipaHutLogo />
          <div className="flex flex-col">
            <span className="brush-font text-2xl text-[#3d2b1f] leading-none">DAGAT CUSINA GUBAT</span>
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#166534] font-black">Restaurant</span>
          </div>
        </button>

        <nav className="hidden md:flex space-x-8">
          {navLinks.map((link) => (
            <button
              key={link.path}
              onClick={() => handleNav(link.path)}
              className={`text-sm font-bold uppercase tracking-wider transition-all hover:text-[#facc15] relative ${
                location.pathname === link.path ? 'text-[#166534]' : 'text-[#3d2b1f]'
              }`}
            >
              {link.name}
              {location.pathname === link.path && (
                <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-[#facc15] rounded-full"></span>
              )}
            </button>
          ))}
          <button onClick={() => navigate('/admin')} className="text-[10px] font-bold text-[#3d2b1f]/30 hover:text-[#3d2b1f] self-center uppercase tracking-widest bg-[#3d2b1f]/5 px-3 py-1 rounded-full">Admin</button>
        </nav>

        <button 
          className="md:hidden text-[#3d2b1f] p-2 bg-white/50 rounded-full shadow-sm"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {isMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-[#fdf6ec] shadow-2xl p-6 flex flex-col space-y-6 animate-in slide-in-from-top duration-300">
          {navLinks.map((link) => (
            <button
              key={link.path}
              className={`text-left text-xl font-bold border-b border-[#3d2b1f]/5 pb-3 transition-colors ${
                location.pathname === link.path ? 'text-[#166534]' : 'text-[#3d2b1f]'
              }`}
              onClick={() => handleNav(link.path)}
            >
              {link.name}
            </button>
          ))}
          <button 
            onClick={() => handleNav('/reservations')} 
            className="w-full bg-[#3d2b1f] text-white py-4 rounded-2xl font-bold uppercase tracking-widest shadow-lg"
          >
            Book Now
          </button>
        </div>
      )}
    </header>
  );
};

const Footer: React.FC = () => {
  const navigate = useNavigate();
  return (
    <footer className="bg-[#3d2b1f] text-[#fdf6ec] pt-16 pb-8 px-4">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="col-span-1 md:col-span-2">
          <h3 className="brush-font text-3xl mb-4 text-[#facc15]">Dagat Cusina Gubat</h3>
          <p className="max-w-md opacity-80 mb-6 leading-relaxed">
            Experience the authentic flavors of Quezon in a rustic setting that feels like home. 
            Fresh seafood, mountain views, and the warmth of Filipino hospitality.
          </p>
          <div className="flex space-x-4">
            <a href={CONTACT_INFO.facebook} target="_blank" rel="noreferrer" className="bg-[#fdf6ec]/10 p-2 rounded-full hover:bg-[#facc15] hover:text-[#3d2b1f] transition-all" aria-label="Facebook">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"></path></svg>
            </a>
            <a href={CONTACT_INFO.instagram} target="_blank" rel="noreferrer" className="bg-[#fdf6ec]/10 p-2 rounded-full hover:bg-[#facc15] hover:text-[#3d2b1f] transition-all" aria-label="Instagram">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"></path></svg>
            </a>
          </div>
        </div>
        
        <div>
          <h4 className="font-bold mb-4 uppercase tracking-wider text-[#facc15]">Contact Us</h4>
          <ul className="space-y-3 opacity-80 text-sm">
            <li className="flex items-start space-x-2">
              <span className="opacity-50">📍</span>
              <span>{CONTACT_INFO.address}</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="opacity-50">📞</span>
              <span>{CONTACT_INFO.phone}</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="opacity-50">⏰</span>
              <span>{CONTACT_INFO.hours}</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-4 uppercase tracking-wider text-[#facc15]">Quick Links</h4>
          <ul className="space-y-2 opacity-80 text-sm">
            <li><button onClick={() => navigate('/menu')} className="hover:text-[#facc15] transition-colors">View Menu</button></li>
            <li><button onClick={() => navigate('/reservations')} className="hover:text-[#facc15] transition-colors">Book a Table</button></li>
            <li><button onClick={() => navigate('/gallery')} className="hover:text-[#facc15] transition-colors">Gallery</button></li>
            <li><button onClick={() => navigate('/contact')} className="hover:text-[#facc15] transition-colors">Find Us</button></li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-[#fdf6ec]/10 flex flex-col md:flex-row justify-between items-center text-xs opacity-50">
        <p>&copy; {new Date().getFullYear()} Dagat Cusina Gubat. All rights reserved.</p>
        <div className="flex space-x-6 mt-4 md:mt-0">
          <button onClick={() => navigate('/policies')} className="hover:underline">Privacy Policy</button>
          <button onClick={() => navigate('/policies')} className="hover:underline">Terms of Service</button>
        </div>
      </div>
    </footer>
  );
};

const App: React.FC = () => {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <Router>
      <ToastContext.Provider value={{ showToast }}>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col fade-in">
          <Header />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/reservations" element={<Reservations />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/policies" element={<Policies />} />
            </Routes>
          </main>
          <Footer />
          
          {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
          
          <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end space-y-3">
             {showBackToTop && (
               <button 
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="bg-[#3d2b1f] text-white p-3 rounded-full shadow-lg hover:bg-[#166534] transition-all animate-in fade-in slide-in-from-bottom-4"
               >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
               </button>
             )}
             
             <div className="md:hidden flex flex-col space-y-3 items-end">
                <a href={`tel:${CONTACT_INFO.phone}`} className="bg-[#166534] text-white p-4 rounded-full shadow-2xl transition-transform active:scale-90">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </a>
                <Link to="/reservations" className="bg-[#facc15] text-[#3d2b1f] font-black py-4 px-8 rounded-full shadow-2xl uppercase tracking-widest text-xs active:scale-95 transition-all">
                  Book Now
                </Link>
             </div>
          </div>
        </div>
      </ToastContext.Provider>
    </Router>
  );
};

export default App;
