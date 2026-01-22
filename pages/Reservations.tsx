
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ReservationStatus } from '../types';
import { CONTACT_INFO } from '../constants';
import { ToastContext } from '../App';

const Reservations: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useContext(ToastContext);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    date: '',
    pax: 2,
    time: '',
    name: '',
    phone: '',
    email: '',
    notes: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedId, setConfirmedId] = useState('');

  const timeSlots = [
    '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
    '5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM'
  ];

  const handleNext = () => setStep(step + 1);
  const handleBack = () => setStep(step - 1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      const id = 'DCG-' + Math.random().toString(36).substr(2, 6).toUpperCase();
      setConfirmedId(id);
      setIsSubmitting(false);
      setStep(4);
      showToast("Reservation successfully placed! Salamat po!", 'success');
      
      const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
      bookings.push({
        ...formData,
        id,
        status: ReservationStatus.PENDING,
        createdAt: new Date().toISOString()
      });
      localStorage.setItem('bookings', JSON.stringify(bookings));
    }, 1500);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[#3d2b1f]">Select Date & Party Size</h3>
            <div>
              <label className="block text-sm font-bold text-[#3d2b1f]/60 mb-2 uppercase tracking-widest">Preferred Date</label>
              <input 
                type="date" 
                required
                className="w-full bg-white border border-[#3d2b1f]/10 p-4 rounded-xl focus:ring-2 focus:ring-[#facc15] outline-none font-medium"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-[#3d2b1f]/60 mb-2 uppercase tracking-widest">Number of Guests</label>
              <div className="flex items-center space-x-6 p-2 bg-gray-50 rounded-2xl w-fit">
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, pax: Math.max(1, formData.pax - 1)})}
                  className="w-12 h-12 rounded-full bg-white border border-[#3d2b1f]/10 flex items-center justify-center font-bold hover:bg-[#facc15] transition-colors shadow-sm"
                >-</button>
                <span className="text-3xl font-black w-10 text-center text-[#3d2b1f]">{formData.pax}</span>
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, pax: Math.min(20, formData.pax + 1)})}
                  className="w-12 h-12 rounded-full bg-white border border-[#3d2b1f]/10 flex items-center justify-center font-bold hover:bg-[#facc15] transition-colors shadow-sm"
                >+</button>
              </div>
            </div>
            <button 
              disabled={!formData.date}
              onClick={handleNext}
              className="w-full bg-[#3d2b1f] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#166534] disabled:opacity-30 transition-all shadow-xl hover:-translate-y-1"
            >
              Check Availability
            </button>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[#3d2b1f]">Select a Time</h3>
            <p className="text-[#3d2b1f]/60 text-sm">Available slots for {new Date(formData.date).toDateString()}:</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {timeSlots.map(slot => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => {
                    setFormData({...formData, time: slot});
                    handleNext();
                  }}
                  className={`p-4 rounded-2xl border-2 font-black text-xs uppercase tracking-widest transition-all ${
                    formData.time === slot 
                    ? 'bg-[#166534] text-white border-[#166534] shadow-lg scale-105' 
                    : 'bg-white border-[#3d2b1f]/5 hover:border-[#facc15] hover:bg-[#facc15]/5'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
            <button onClick={handleBack} className="text-[#3d2b1f]/60 font-bold underline text-sm">Go Back</button>
          </div>
        );
      case 3:
        return (
          <form onSubmit={handleSubmit} className="space-y-6">
            <h3 className="text-2xl font-bold text-[#3d2b1f]">Customer Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black uppercase opacity-60 mb-1 tracking-widest">Full Name</label>
                <input required type="text" className="w-full p-4 bg-white border border-[#3d2b1f]/10 rounded-xl focus:ring-2 focus:ring-[#facc15] outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase opacity-60 mb-1 tracking-widest">Mobile Number</label>
                <input required type="tel" className="w-full p-4 bg-white border border-[#3d2b1f]/10 rounded-xl focus:ring-2 focus:ring-[#facc15] outline-none" placeholder="+63" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase opacity-60 mb-1 tracking-widest">Email (Optional)</label>
              <input type="email" className="w-full p-4 bg-white border border-[#3d2b1f]/10 rounded-xl focus:ring-2 focus:ring-[#facc15] outline-none" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase opacity-60 mb-1 tracking-widest">Special Requests</label>
              <textarea className="w-full p-4 bg-white border border-[#3d2b1f]/10 rounded-xl h-24 focus:ring-2 focus:ring-[#facc15] outline-none" placeholder="Allergies, birthday celebration, seating preference..." value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
            </div>
            <div className="p-5 bg-[#166534]/5 rounded-2xl border border-[#166534]/10">
              <p className="font-black text-[10px] uppercase tracking-widest text-[#166534] mb-2 underline decoration-[#facc15]">Reservation Summary</p>
              <p className="font-bold text-[#3d2b1f]">{formData.pax} Guests • {new Date(formData.date).toLocaleDateString()} at {formData.time}</p>
            </div>
            <div className="flex gap-4 pt-4">
              <button type="button" onClick={handleBack} className="flex-1 border border-[#3d2b1f]/20 py-4 rounded-xl font-bold opacity-60 hover:opacity-100 transition-opacity">Back</button>
              <button type="submit" disabled={isSubmitting} className="flex-[2] bg-[#3d2b1f] text-white py-4 rounded-xl font-black uppercase tracking-widest shadow-xl hover:bg-[#166534] disabled:opacity-50 transition-all">
                {isSubmitting ? 'Processing...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        );
      case 4:
        return (
          <div className="text-center py-12 space-y-6">
            <div className="w-24 h-24 bg-[#166534] rounded-full mx-auto flex items-center justify-center text-white text-4xl shadow-2xl float-animation">✓</div>
            <h3 className="brush-font text-6xl text-[#3d2b1f]">Salamat!</h3>
            <p className="text-lg text-[#3d2b1f]/60 max-w-sm mx-auto serif-font italic">
              "Your table is being prepared. See you at the countryside!"
            </p>
            <div className="bg-[#fdf6ec] p-8 rounded-[2.5rem] border-2 border-dashed border-[#3d2b1f]/20 inline-block">
               <p className="text-[10px] uppercase font-black tracking-[0.2em] opacity-40 mb-3">Confirmation Reference</p>
               <p className="text-4xl font-black tracking-[0.2em] text-[#166534] brush-font">{confirmedId}</p>
            </div>
            <div className="pt-8">
               <button onClick={() => navigate('/')} className="px-10 py-4 bg-[#3d2b1f] text-white rounded-full font-black uppercase tracking-widest hover:bg-[#166534] transition-all shadow-xl">Return Home</button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#fdf6ec] py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
           <h1 className="brush-font text-6xl md:text-7xl text-[#3d2b1f] mb-4">Book Your Table</h1>
           <p className="serif-font text-xl text-[#3d2b1f]/60 italic">Authentic native dining awaits you.</p>
        </div>

        {step < 4 && (
          <div className="flex items-center justify-center mb-16 space-x-2">
            {[1, 2, 3].map(s => (
              <div key={s} className="flex items-center">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-sm border-2 transition-all shadow-sm ${
                  step >= s ? 'bg-[#3d2b1f] border-[#3d2b1f] text-white' : 'border-[#3d2b1f]/10 text-[#3d2b1f]/20 bg-white'
                }`}>
                  {s}
                </div>
                {s < 3 && <div className={`w-12 h-1 mx-2 rounded-full ${step > s ? 'bg-[#3d2b1f]' : 'bg-[#3d2b1f]/10'}`}></div>}
              </div>
            ))}
          </div>
        )}

        <div className="bg-white p-8 md:p-16 rounded-[3rem] shadow-2xl border-t-[12px] border-[#facc15] fade-in">
           {renderStep()}
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="bg-[#3d2b1f] text-[#fdf6ec] p-10 rounded-[2.5rem] shadow-xl">
              <h4 className="font-black text-xs mb-6 text-[#facc15] uppercase tracking-[0.2em] underline decoration-[#fdf6ec]/20 underline-offset-8">Dining Policy</h4>
              <ul className="space-y-4 text-sm opacity-80 list-none pl-0">
                <li className="flex items-start space-x-3"><span>✓</span> <span>Tables held for 15 mins buffer.</span></li>
                <li className="flex items-start space-x-3"><span>✓</span> <span>Large groups (10+) please call.</span></li>
                <li className="flex items-start space-x-3"><span>✓</span> <span>Kubo seating is first-come-first-reserved.</span></li>
                <li className="flex items-start space-x-3"><span>✓</span> <span>Pet friendly outdoors!</span></li>
              </ul>
           </div>
           <div className="bg-[#166534] text-white p-10 rounded-[2.5rem] shadow-xl">
              <h4 className="font-black text-xs mb-6 text-[#facc15] uppercase tracking-[0.2em] underline decoration-white/20 underline-offset-8">Direct Assistance</h4>
              <p className="text-sm opacity-80 mb-8 font-medium">Have questions or a special request for a reunion or birthday?</p>
              <div className="space-y-4">
                <a href={`tel:${CONTACT_INFO.phone}`} className="flex items-center space-x-4 text-sm font-bold bg-white/10 p-4 rounded-2xl hover:bg-white/20 transition-all">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-lg">📞</div>
                  <span>{CONTACT_INFO.phone}</span>
                </a>
                <a href={CONTACT_INFO.facebook} target="_blank" rel="noreferrer" className="flex items-center space-x-4 text-sm font-bold bg-white/10 p-4 rounded-2xl hover:bg-white/20 transition-all">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-lg">💬</div>
                  <span>Facebook Messenger</span>
                </a>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Reservations;
