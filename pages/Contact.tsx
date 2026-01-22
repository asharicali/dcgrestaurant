
import React from 'react';
import { CONTACT_INFO } from '../constants';

const Contact: React.FC = () => {
  const mapAddress = "Dagat Cusina Gubat, WCF7+C72, Candelaria, Quezon";
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapAddress)}`;
  
  // Note: Using a standard search query URL which is widely compatible for display.
  const previewMapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapAddress)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="min-h-screen bg-[#fdf6ec] py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="brush-font text-6xl text-[#3d2b1f] mb-4">Visit Us</h1>
          <p className="serif-font text-xl text-[#3d2b1f]/60 italic">Located along the scenic Candelaria Bypass Road.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border-l-8 border-[#166534]">
               <h3 className="font-bold text-xl mb-6 text-[#3d2b1f] uppercase tracking-wider">Business Details</h3>
               <div className="space-y-6">
                 <div className="flex items-start space-x-4">
                   <div className="text-2xl">📍</div>
                   <div>
                     <p className="font-bold text-[#3d2b1f]">Address</p>
                     <p className="text-[#3d2b1f]/60 text-sm">{CONTACT_INFO.address}</p>
                     <div className="flex space-x-4 mt-4">
                       <a 
                        href={googleMapsUrl}
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs font-bold text-[#166534] underline underline-offset-4 decoration-[#facc15] decoration-2"
                       >
                         Open in Google Maps
                       </a>
                       <a 
                        href={`https://waze.com/ul?q=${encodeURIComponent(mapAddress)}`}
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs font-bold text-[#166534] underline underline-offset-4 decoration-[#facc15] decoration-2"
                       >
                         Open in Waze
                       </a>
                     </div>
                   </div>
                 </div>
                 <div className="flex items-start space-x-4">
                   <div className="text-2xl">📞</div>
                   <div>
                     <p className="font-bold text-[#3d2b1f]">Phone</p>
                     <p className="text-[#3d2b1f]/60 text-sm">{CONTACT_INFO.phone}</p>
                   </div>
                 </div>
                 <div className="flex items-start space-x-4">
                   <div className="text-2xl">⏰</div>
                   <div>
                     <p className="font-bold text-[#3d2b1f]">Hours</p>
                     <p className="text-[#3d2b1f]/60 text-sm">{CONTACT_INFO.hours}</p>
                     <p className="text-[10px] text-[#166534] font-bold uppercase mt-2">Open on holidays unless posted on FB</p>
                   </div>
                 </div>
               </div>
            </div>

            <div className="bg-[#3d2b1f] text-white p-8 rounded-[2rem] shadow-xl">
               <h3 className="brush-font text-3xl mb-4 text-[#facc15]">Talk to Us</h3>
               <p className="opacity-70 text-sm mb-8 leading-relaxed">
                 For quick inquiries regarding bulk orders, event packages, or special requests, 
                 the fastest way is to message our official Facebook page.
               </p>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <a href={CONTACT_INFO.facebook} target="_blank" rel="noreferrer" className="bg-[#0369a1] text-white py-3 rounded-full text-center font-bold text-sm hover:opacity-90 transition-opacity">
                    Messenger
                  </a>
                  <a href={`tel:${CONTACT_INFO.phone}`} className="bg-[#166534] text-white py-3 rounded-full text-center font-bold text-sm hover:opacity-90 transition-opacity">
                    Call Direct
                  </a>
               </div>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden h-[600px] border-4 border-white relative group">
            {/* Real Map Backdrop */}
            <iframe 
              width="100%" 
              height="100%" 
              frameBorder="0" 
              scrolling="no" 
              marginHeight={0} 
              marginWidth={0} 
              src={previewMapUrl}
              className="absolute inset-0 grayscale-[20%] contrast-[110%] opacity-90 group-hover:opacity-100 transition-opacity duration-700"
              title="Dagat Cusina Gubat Location"
            ></iframe>

            {/* Content Overlay Card - Sized Down */}
            <div className="absolute inset-x-0 bottom-0 p-4 flex justify-center">
               <div className="bg-white/95 backdrop-blur-md p-5 rounded-[1.5rem] shadow-2xl border-t-4 border-[#3d2b1f] text-center relative z-10 transform transition-transform duration-500 group-hover:-translate-y-1 w-full max-w-sm">
                 <div className="w-10 h-10 bg-[#3d2b1f] rounded-full mx-auto mb-3 flex items-center justify-center text-white text-lg shadow-lg">
                   📍
                 </div>
                 <h4 className="brush-font text-2xl mb-1 text-[#3d2b1f]">Quezon's Hidden Gem</h4>
                 <p className="text-[11px] opacity-70 leading-tight mb-4 font-medium">
                   Candelaria Bypass Road<br/>
                   <span className="text-[#166534] font-bold">WCF7+C72, Candelaria, Quezon</span>
                 </p>
                 <button 
                  onClick={() => window.open(googleMapsUrl, "_blank")}
                  className="bg-[#3d2b1f] text-white px-6 py-2 rounded-full font-bold text-[11px] uppercase tracking-wider hover:bg-[#166534] transition-all transform active:scale-95 shadow-lg"
                 >
                   Directions via Maps
                 </button>
               </div>
            </div>
            
            {/* Top Badge */}
            <div className="absolute top-6 right-6">
              <div className="bg-[#facc15] text-[#3d2b1f] px-4 py-2 rounded-full font-bold text-[10px] uppercase tracking-widest shadow-lg">
                Live Location
              </div>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="mt-24 max-w-4xl mx-auto">
          <h2 className="brush-font text-4xl text-[#3d2b1f] mb-12 text-center">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {[
              { q: "Is there parking available?", a: "Yes, we have a spacious and free parking area for cars, motorcycles, and bicycles." },
              { q: "Are pets allowed?", a: "We are pet-friendly! Please ensure your pets are on a leash and you bring your own pet hygiene kits." },
              { q: "Do you accept credit cards?", a: "Currently, we accept Cash and GCash. Digital bank transfers are available for bulk/advance bookings." },
              { q: "Is the restaurant wheelchair accessible?", a: "Yes, our main dining area is on the ground level with accessible ramps." }
            ].map((faq, idx) => (
              <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm">
                <p className="font-bold text-[#166534] mb-2 uppercase tracking-widest text-xs">Question</p>
                <p className="font-bold text-lg mb-4 text-[#3d2b1f]">{faq.q}</p>
                <p className="text-[#3d2b1f]/60 text-sm border-l-2 border-[#facc15] pl-4">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
