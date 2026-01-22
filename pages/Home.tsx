
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CONTACT_INFO, MOCK_MENU, MOCK_EVENTS, MOCK_REVIEWS } from '../constants';
import { EventPost, MenuItem, Review } from '../types';

const MagicTrail: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<any[]>([]);
  const mouse = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    window.addEventListener('resize', resize);
    resize();

    const createParticle = (x: number, y: number) => {
      return {
        x,
        y,
        size: Math.random() * 4 + 1,
        speedX: (Math.random() - 0.5) * 2,
        speedY: (Math.random() - 0.5) * 2,
        life: 1.0,
        decay: Math.random() * 0.02 + 0.01,
        color: `hsla(${Math.random() * 40 + 40}, 100%, 70%, ` // Golden/yellowish hues
      };
    };

    const animate = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (mouse.current.active) {
        for (let i = 0; i < 2; i++) {
          particles.current.push(createParticle(mouse.current.x, mouse.current.y));
        }
      }

      for (let i = 0; i < particles.current.length; i++) {
        const p = particles.current[i];
        p.x += p.speedX;
        p.y += p.speedY;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.current.splice(i, 1);
          i--;
          continue;
        }

        ctx.fillStyle = p.color + p.life + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Add a little glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#facc15';
      }
      ctx.shadowBlur = 0;

      requestAnimationFrame(animate);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current.x = e.clientX - rect.left;
      mouse.current.y = e.clientY - rect.top;
      mouse.current.active = true;
    };

    const handleMouseLeave = () => {
      mouse.current.active = false;
    };

    const parent = canvas.parentElement;
    if (parent) {
      parent.addEventListener('mousemove', handleMouseMove);
      parent.addEventListener('mouseleave', handleMouseLeave);
    }

    const animId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      if (parent) {
        parent.removeEventListener('mousemove', handleMouseMove);
        parent.removeEventListener('mouseleave', handleMouseLeave);
      }
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-70"
    />
  );
};

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [upcomingEvents, setUpcomingEvents] = useState<EventPost[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [latestReviews, setLatestReviews] = useState<Review[]>([]);

  useEffect(() => {
    // Load menu items
    const storedMenu = localStorage.getItem('dcg_menu_items');
    if (storedMenu) {
      setMenuItems(JSON.parse(storedMenu));
    } else {
      setMenuItems(MOCK_MENU);
    }

    // Load events
    const storedEvents = localStorage.getItem('dcg_events');
    if (storedEvents) {
      const allEvents: EventPost[] = JSON.parse(storedEvents);
      setUpcomingEvents(allEvents.filter(e => e.isUpcoming).slice(0, 3));
    } else {
      setUpcomingEvents(MOCK_EVENTS.filter(e => e.isUpcoming));
    }

    // Load newest 5 reviews
    const storedReviews = localStorage.getItem('dcg_reviews');
    if (storedReviews) {
      const allReviews: Review[] = JSON.parse(storedReviews);
      // Sorting by date descending if possible, or just slice latest 5 if they were pushed to end
      const sorted = [...allReviews].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setLatestReviews(sorted.slice(0, 5));
    } else {
      setLatestReviews(MOCK_REVIEWS.slice(0, 5));
    }
  }, []);

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center text-center px-4 overflow-hidden">
        {/* Animated Sky Background */}
        <div className="absolute inset-0 animate-sky z-0 overflow-hidden">
           {/* Magic Mouse Trail */}
           <MagicTrail />

           {/* Cloud Layers */}
           <div className="absolute inset-0 pointer-events-none">
              {/* Layer 1: Slow / Distant */}
              <svg className="animate-cloud-slow absolute w-96 h-auto" style={{top: '5%', left: '-10%'}} viewBox="0 0 200 100">
                <ellipse cx="40" cy="60" rx="30" ry="20" fill="white" />
                <ellipse cx="80" cy="50" rx="50" ry="35" fill="white" />
                <ellipse cx="130" cy="65" rx="40" ry="25" fill="white" />
              </svg>
              
              <svg className="animate-cloud-slow absolute w-[30rem] h-auto" style={{top: '40%', left: '-30%', animationDelay: '-40s'}} viewBox="0 0 200 100">
                <ellipse cx="60" cy="50" rx="60" ry="40" fill="white" />
                <ellipse cx="120" cy="60" rx="50" ry="30" fill="white" />
              </svg>

              {/* Layer 2: Medium */}
              <svg className="animate-cloud-medium absolute w-72 h-auto" style={{top: '20%', left: '-20%', animationDelay: '-15s'}} viewBox="0 0 160 80">
                <circle cx="40" cy="40" r="30" fill="white" />
                <circle cx="80" cy="40" r="40" fill="white" />
                <circle cx="120" cy="40" r="30" fill="white" />
              </svg>

              <svg className="animate-cloud-medium absolute w-64 h-auto" style={{top: '60%', left: '-15%', animationDelay: '-35s'}} viewBox="0 0 160 80">
                <circle cx="50" cy="40" r="35" fill="white" />
                <circle cx="100" cy="45" r="35" fill="white" />
              </svg>

              {/* Layer 3: Fast / Near */}
              <svg className="animate-cloud-fast absolute w-[40rem] h-auto opacity-10" style={{top: '15%', left: '-50%', animationDelay: '-5s'}} viewBox="0 0 300 150">
                <ellipse cx="100" cy="75" rx="80" ry="50" fill="white" />
                <ellipse cx="200" cy="75" rx="100" ry="60" fill="white" />
              </svg>
           </div>
           
           {/* Vast Field Landscape */}
           <div className="absolute bottom-0 left-0 w-full h-[30%] opacity-30 pointer-events-none">
             <svg viewBox="0 0 1440 320" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
               <path fill="#166534" fillOpacity="1" d="M0,280 C200,260 400,290 720,270 C1000,250 1200,280 1440,260 L1440,320 L0,320 Z"></path>
               <path fill="#14532d" fillOpacity="0.5" d="M0,300 C300,280 600,310 900,290 C1200,270 1440,300 1440,300 L1440,320 L0,320 Z"></path>
             </svg>
           </div>
        </div>

        <div className="relative z-10 max-w-4xl">
          <div className="mb-6 inline-block">
             <div className="w-24 h-24 bg-[#facc15] rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg float-animation">
                <svg className="w-12 h-12 text-[#3d2b1f]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
             </div>
             <span className="uppercase tracking-[0.5em] font-bold text-[#166534] text-sm">Welcome to</span>
          </div>
          
          <h1 className="brush-font text-6xl md:text-8xl text-[#3d2b1f] mb-6 leading-tight drop-shadow-sm">
            Dagat Cusina Gubat
          </h1>
          
          <p className="serif-font text-xl md:text-2xl text-[#3d2b1f]/80 mb-10 max-w-2xl mx-auto italic drop-shadow-sm">
            "Experience the heart of Quezon's rustic countryside with every bite."
          </p>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            <Link to="/reservations" className="w-full md:w-auto px-8 py-4 bg-[#3d2b1f] text-white rounded-full font-bold text-lg hover:bg-[#166534] transition-all transform hover:scale-105 shadow-xl">
              Book a Table
            </Link>
            <Link to="/menu" className="w-full md:w-auto px-8 py-4 bg-[#facc15] text-[#3d2b1f] rounded-full font-bold text-lg hover:bg-white border-2 border-[#facc15] transition-all transform hover:scale-105 shadow-xl">
              View Menu
            </Link>
          </div>
          
          <div className="mt-12 flex items-center justify-center space-x-6 opacity-60">
             <a href={CONTACT_INFO.facebook} target="_blank" rel="noreferrer" className="flex items-center space-x-2 hover:opacity-100 transition-opacity">
                <span className="text-sm font-bold underline decoration-[#facc15]">Message on FB</span>
             </a>
             <a href={CONTACT_INFO.instagram} target="_blank" rel="noreferrer" className="flex items-center space-x-2 hover:opacity-100 transition-opacity">
                <span className="text-sm font-bold underline decoration-[#facc15]">Follow on IG</span>
             </a>
             <div className="h-4 w-px bg-[#3d2b1f]"></div>
             <a href={`tel:${CONTACT_INFO.phone}`} className="flex items-center space-x-2 hover:opacity-100 transition-opacity">
                <span className="text-sm font-bold">Call Now</span>
             </a>
          </div>
        </div>
      </section>

      {/* Quick Info Strip */}
      <section className="bg-[#3d2b1f] text-[#fdf6ec] py-6 overflow-hidden">
        <div className="flex animate-[scroll_30s_linear_infinite] whitespace-nowrap text-lg font-bold opacity-80">
          <span className="mx-8 uppercase tracking-widest">• Open Daily 9:00 AM - 9:00 PM</span>
          <span className="mx-8 uppercase tracking-widest">• Candelaria Bypass Road, Quezon</span>
          <span className="mx-8 uppercase tracking-widest">• Authentic Filipino Comfort Food</span>
          <span className="mx-8 uppercase tracking-widest">• Fresh Seafood Daily</span>
          <span className="mx-8 uppercase tracking-widest">• Live Acoustic Music Weekends</span>
          <span className="mx-8 uppercase tracking-widest">• Family & Barkada Friendly</span>
        </div>
      </section>

      {/* Story Cards */}
      <section className="py-24 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: "Dagat", sub: "Fresh Harvest", icon: "🌊", desc: "Our seafood is sourced daily from the coastal markets of Quezon, ensuring peak freshness on your plate." },
            { title: "Cusina", sub: "Heirloom Recipes", icon: "🔥", desc: "Tasting like home, our dishes are slow-cooked using traditional wood-fire techniques and local spices." },
            { title: "Gubat", sub: "Nature Dining", icon: "🎋", desc: "Dine under the shade of bamboo and native materials, surrounded by the refreshing provincial breeze." }
          ].map((item, idx) => (
            <div key={idx} className="bg-white p-8 rounded-3xl border-b-8 border-[#facc15] hover:shadow-2xl transition-all duration-300 group">
              <div className="text-5xl mb-6 group-hover:scale-110 transition-transform inline-block">{item.icon}</div>
              <h3 className="brush-font text-3xl mb-1">{item.title}</h3>
              <p className="text-[#166534] font-bold text-sm uppercase tracking-widest mb-4">{item.sub}</p>
              <p className="text-[#3d2b1f]/70 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Dishes */}
      <section className="py-24 bg-[#166534]/5 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12">
            <div>
              <h2 className="brush-font text-5xl text-[#3d2b1f] mb-4">Chef's Favorites</h2>
              <p className="serif-font text-xl italic text-[#3d2b1f]/60">Must-try highlights from our Quezon-inspired kitchen.</p>
            </div>
            <Link to="/menu" className="hidden md:block text-[#166534] font-bold underline decoration-[#facc15] decoration-4 underline-offset-8">Explore Full Menu</Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {menuItems.slice(0, 4).map((item) => (
              <div key={item.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow group">
                <div className="relative h-48">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-4 left-4">
                    <span className="bg-[#facc15] text-[#3d2b1f] text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-widest">
                      {item.category}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h4 className="font-bold text-lg mb-2">{item.name}</h4>
                  <p className="text-sm text-[#3d2b1f]/60 mb-4 line-clamp-2">{item.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#166534]">₱{item.price}</span>
                    <Link to="/menu" className="text-xs font-bold uppercase tracking-widest hover:text-[#facc15]">Details →</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Events & Reviews Feed */}
      <section className="py-24 px-4 bg-[#3d2b1f] text-[#fdf6ec]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Left: Events */}
          <div className="sticky top-32">
            <span className="bg-[#facc15] text-[#3d2b1f] px-3 py-1 rounded text-xs font-bold uppercase mb-4 inline-block">Happening Soon</span>
            <h2 className="brush-font text-5xl mb-8">Barkada & Live Music</h2>
            
            {upcomingEvents.length > 0 ? (
              <div className="space-y-6">
                {upcomingEvents.map(ev => (
                  <div key={ev.id} className="flex items-start space-x-6 border-l-4 border-[#facc15] pl-6 py-2 group cursor-default">
                    <div className="text-center min-w-[60px]">
                      <p className="text-3xl font-bold leading-none group-hover:text-[#facc15] transition-colors">
                        {new Date(ev.date).toLocaleString('default', { month: 'short' }).toUpperCase()}
                      </p>
                      <p className="text-xs uppercase opacity-60">{new Date(ev.date).getDate()}</p>
                    </div>
                    <div>
                      <h4 className="font-bold text-xl">{ev.title}</h4>
                      <p className="opacity-70 mt-1">{ev.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="opacity-60 italic">Check back soon for upcoming events!</p>
            )}
            
            <button 
              onClick={() => navigate('/reservations')}
              className="mt-12 px-8 py-3 bg-[#facc15] text-[#3d2b1f] rounded-full font-bold hover:bg-white transition-colors shadow-lg"
            >
              Book for Event
            </button>
          </div>

          {/* Right: Newest 5 Edited Reviews */}
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-2">
               <h3 className="brush-font text-3xl text-[#facc15]">Guest Stories</h3>
               <Link to="/gallery" className="text-[10px] font-black uppercase tracking-widest opacity-60 hover:opacity-100 underline decoration-[#facc15]">View Gallery</Link>
            </div>
            
            {latestReviews.length > 0 ? (
              latestReviews.map((rev, idx) => (
                <div 
                  key={rev.id} 
                  className="bg-[#166534] p-6 rounded-[2rem] shadow-xl relative overflow-hidden group hover:-translate-y-1 transition-transform"
                  style={{ animationDelay: `${idx * 150}ms` }}
                >
                  <div className="flex items-center space-x-4 mb-3">
                    <img 
                      src={rev.image || `https://ui-avatars.com/api/?name=${rev.name}&background=facc15&color=3d2b1f`} 
                      className="w-10 h-10 rounded-full border-2 border-[#facc15] shadow-sm object-cover" 
                      alt={rev.name}
                    />
                    <div>
                      <h5 className="font-bold text-sm">{rev.name}</h5>
                      <div className="flex text-[#facc15] text-[10px]">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className={i < rev.rating ? 'opacity-100' : 'opacity-20'}>★</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm italic opacity-90 leading-relaxed font-medium">"{rev.comment}"</p>
                  
                  {/* Subtle Background Icon */}
                  <div className="absolute -bottom-2 -right-2 text-6xl opacity-5 pointer-events-none group-hover:scale-110 transition-transform">💬</div>
                </div>
              ))
            ) : (
              <p className="opacity-40 italic">Share your experience with us!</p>
            )}

            <div className="pt-4 flex flex-col items-center space-y-3">
              <a 
                href={CONTACT_INFO.facebook} 
                target="_blank" 
                rel="noreferrer" 
                className="inline-flex items-center space-x-2 text-xs font-black uppercase tracking-widest text-[#facc15] hover:text-white transition-colors"
              >
                <span>Share your experience on Facebook</span>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"></path></svg>
              </a>
              <a 
                href={CONTACT_INFO.instagram} 
                target="_blank" 
                rel="noreferrer" 
                className="inline-flex items-center space-x-2 text-xs font-black uppercase tracking-widest text-[#facc15] hover:text-white transition-colors"
              >
                <span>Follow us on Instagram</span>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"></path></svg>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
