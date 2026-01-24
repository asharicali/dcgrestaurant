
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CONTACT_INFO } from '../constants';
import { EventPost, MenuItem, Review } from '../types';
import { supabase } from '../supabaseClient';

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
        color: `hsla(${Math.random() * 40 + 40}, 100%, 70%, `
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

    const parent = canvas.parentElement;
    if (parent) {
      parent.addEventListener('mousemove', handleMouseMove);
      parent.addEventListener('mouseleave', () => mouse.current.active = false);
    }

    const animId = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-70" />;
};

const Cloud: React.FC<{ speed: 'slow' | 'medium' | 'fast'; top: string; delay?: string }> = ({ speed, top, delay }) => {
  const speedClass = speed === 'slow' ? 'animate-cloud-slow' : speed === 'medium' ? 'animate-cloud-medium' : 'animate-cloud-fast';
  return (
    <div className={`${speedClass} absolute w-96 h-auto pointer-events-none`} style={{ top, animationDelay: delay }}>
      <svg viewBox="0 0 200 100">
        <ellipse cx="40" cy="60" rx="30" ry="20" fill="white" />
        <ellipse cx="80" cy="50" rx="50" ry="35" fill="white" />
        <ellipse cx="130" cy="65" rx="40" ry="25" fill="white" />
      </svg>
    </div>
  );
};

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [upcomingEvents, setUpcomingEvents] = useState<EventPost[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [latestReviews, setLatestReviews] = useState<Review[]>([]);

  useEffect(() => {
    const loadLiveContent = async () => {
      const { data: m } = await supabase.from('menu_items').select('*').limit(4);
      const { data: e } = await supabase.from('events').select('*').eq('is_upcoming', true).limit(3);
      const { data: r } = await supabase.from('reviews').select('*').order('date', { ascending: false }).limit(5);

      if (m) setMenuItems(m);
      if (e) setUpcomingEvents(e);
      if (r) setLatestReviews(r);
    };
    loadLiveContent();
  }, []);

  // Seamless Tiling Wave Path: Starts and Ends at Y=160
  const wavePath = "M0,160 C360,60 1080,260 1440,160 V320 H0 Z";

  return (
    <div className="overflow-hidden">
      <section className="relative h-[90vh] flex items-center justify-center text-center px-4 overflow-hidden">
        {/* Hero Background with Sky Pulse */}
        <div className="absolute inset-0 animate-sky z-0 overflow-hidden">
           <MagicTrail />
           {/* 3 Clouds moving from left to right */}
           <Cloud speed="slow" top="10%" delay="0s" />
           <Cloud speed="medium" top="25%" delay="-20s" />
           <Cloud speed="fast" top="45%" delay="-40s" />
           
           {/* Layered Smooth Marquee Waves */}
           <div className="absolute bottom-0 left-0 w-full h-[40%] pointer-events-none">
             {/* Back Layer - Slow & Light */}
             <div className="absolute bottom-0 left-0 w-full h-full opacity-10">
               <div className="flex w-[200%] h-full animate-marquee-wave">
                  <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-1/2 h-full" shapeRendering="geometricPrecision">
                    <path fill="#166534" d={wavePath} />
                  </svg>
                  <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-1/2 h-full" shapeRendering="geometricPrecision">
                    <path fill="#166534" d={wavePath} />
                  </svg>
               </div>
             </div>
             {/* Front Layer - Fast & Vibrant */}
             <div className="absolute bottom-0 left-0 w-full h-[80%] opacity-20">
               <div className="flex w-[200%] h-full animate-marquee-wave-fast">
                  <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-1/2 h-full" shapeRendering="geometricPrecision">
                    <path fill="#166534" d={wavePath} />
                  </svg>
                  <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-1/2 h-full" shapeRendering="geometricPrecision">
                    <path fill="#166534" d={wavePath} />
                  </svg>
               </div>
             </div>
           </div>
        </div>

        <div className="relative z-10 max-w-4xl">
          <div className="mb-6 inline-block">
             {/* Sun Icon: Circulating animation on hover */}
             <div className="w-24 h-24 bg-[#facc15] rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg float-animation sun-hover-rotate transition-transform duration-500 cursor-pointer">
                <svg className="w-12 h-12 text-[#3d2b1f]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
             </div>
             <span className="uppercase tracking-[0.5em] font-bold text-[#166534] text-sm">Welcome to</span>
          </div>
          <h1 className="brush-font text-6xl md:text-8xl text-[#3d2b1f] mb-6 drop-shadow-sm">Dagat Cusina Gubat</h1>
          <p className="serif-font text-xl md:text-2xl text-[#3d2b1f]/80 mb-10 italic max-w-2xl mx-auto">"Experience the heart of Quezon's rustic countryside with every bite."</p>
          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            <Link to="/reservations" className="w-full md:w-auto px-8 py-4 bg-[#3d2b1f] text-white rounded-full font-bold text-lg hover:bg-[#166534] transition-all transform hover:scale-105 shadow-xl">Book a Table</Link>
            <Link to="/menu" className="w-full md:w-auto px-8 py-4 bg-[#facc15] text-[#3d2b1f] rounded-full font-bold text-lg hover:bg-white border-2 border-[#facc15] transition-all transform hover:scale-105 shadow-xl">View Menu</Link>
          </div>
        </div>
      </section>

      <section className="py-24 bg-[#166534]/5 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="brush-font text-5xl text-[#3d2b1f] mb-12">Chef's Favorites</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {menuItems.map((item) => (
              <div key={item.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow group">
                <img src={item.image} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="p-6">
                  <h4 className="font-bold text-lg mb-2">{item.name}</h4>
                  <div className="flex justify-between items-center"><span className="font-bold text-[#166534]">₱{item.price}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4 bg-[#3d2b1f] text-[#fdf6ec]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <h2 className="brush-font text-5xl mb-8 text-[#facc15]">Happening Soon</h2>
            <div className="space-y-6">
              {upcomingEvents.map(ev => (
                <div key={ev.id} className="border-l-4 border-[#facc15] pl-6 py-2">
                  <h4 className="font-bold text-xl">{ev.title}</h4>
                  <p className="opacity-70 text-sm mt-1">{ev.description}</p>
                  <p className="text-[10px] font-black uppercase text-[#facc15] mt-2">{ev.date}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-6">
            <h3 className="brush-font text-3xl text-[#facc15]">Guest Stories</h3>
            {latestReviews.map(rev => (
              <div key={rev.id} className="bg-[#166534] p-6 rounded-[2rem] shadow-xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                <p className="text-sm italic font-medium">"{rev.comment}"</p>
                <div className="flex items-center space-x-3 mt-4">
                  <img src={rev.image || `https://ui-avatars.com/api/?name=${rev.name}&background=facc15`} className="w-8 h-8 rounded-full border-2 border-[#facc15]" />
                  <span className="font-bold text-xs">{rev.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
