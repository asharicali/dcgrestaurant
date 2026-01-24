
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ReservationStatus } from '../types';
import { CONTACT_INFO } from '../constants';
import { ToastContext } from '../App';
import { supabase } from '../supabaseClient';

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
    
    try {
      const { data, error } = await supabase
        .from('bookings')
        .insert([{
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          date: formData.date,
          time: formData.time,
          pax: formData.pax,
          notes: formData.notes,
          status: ReservationStatus.PENDING
        }])
        .select();

      if (error) {
        if (error.code === '42501') {
          showToast("Permission Error: Database is locked. Please configure RLS Policies.", 'error');
          console.error("Supabase RLS Violation: You must run the SQL commands provided in the SQL Editor to allow 'anon' inserts.");
        } else {
          showToast("Database Error: " + error.message, 'error');
        }
        return;
      }

      const newId = data[0].id.split('-')[0].toUpperCase();
      setConfirmedId(newId);
      setStep(4);
      showToast("Reservation successfully placed! Salamat po!", 'success');
    } catch (error: any) {
      console.error('Submission Error:', error);
      showToast("Something went wrong. Please try again.", 'error');
    } finally {
      setIsSubmitting(false);
    }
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
                className="w-full bg-white border-2 border-[#3d2b1f]/10 p-4 rounded-xl focus:ring-4 focus:ring-[#facc15]/30 focus:border-[#3d2b1f] outline-none font-bold text-[#3d2b1f]"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-[#3d2b1f]/60 mb-2 uppercase tracking-widest">Number of Guests</label>
              <div className="flex items-center space-x-6 p-2 bg-gray-50 rounded-2xl w-fit">
                <button type="button" onClick={() => setFormData({...formData, pax: Math.max(1, formData.pax - 1)})} className="w-12 h-12 rounded-full bg-white border border-[#3d2b1f]/10 flex items-center justify-center font-bold hover:bg-[#facc15] shadow-sm transition-colors">-</button>
                <span className="text-3xl font-black w-10 text-center text-[#3d2b1f]">{formData.pax}</span>
                <button type="button" onClick={() => setFormData({...formData, pax: Math.min(20, formData.pax + 1)})} className="w-12 h-12 rounded-full bg-white border border-[#3d2b1f]/10 flex items-center justify-center font-bold hover:bg-[#facc15] shadow-sm transition-colors">+</button>
              </div>
            </div>
            <button disabled={!formData.date} onClick={handleNext} className="w-full bg-[#3d2b1f] text-white py-5 rounded-2xl font-black uppercase tracking-widest text-lg hover:bg-[#166534] disabled:opacity-30 transition-all shadow-xl">Check Availability</button>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-[#3d2b1f]">Select a Time</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {timeSlots.map(slot => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => { setFormData({...formData, time: slot}); handleNext(); }}
                  className={`p-4 rounded-2xl border-2 font-black text-xs uppercase tracking-widest transition-all ${
                    formData.time === slot ? 'bg-[#166534] text-white border-[#166534]' : 'bg-white border-[#3d2b1f]/5 hover:border-[#facc15]'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
            <button onClick={handleBack} className="text-[#3d2b1f]/60 font-bold underline text-sm tracking-widest uppercase">Go Back</button>
          </div>
        );
      case 3:
        return (
          <form onSubmit={handleSubmit} className="space-y-6">
            <h3 className="text-2xl font-bold text-[#3d2b1f]">Contact Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input required type="text" placeholder="Full Name" className="w-full p-4 border-2 rounded-xl font-bold bg-white text-[#3d2b1f]" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <input required type="tel" placeholder="Mobile Number" className="w-full p-4 border-2 rounded-xl font-bold bg-white text-[#3d2b1f]" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
            </div>
            <input type="email" placeholder="Email (Optional)" className="w-full p-4 border-2 rounded-xl font-bold bg-white text-[#3d2b1f]" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            <textarea placeholder="Special Requests (e.g. Birthday, Anniversary...)" className="w-full p-4 border-2 rounded-xl h-24 font-bold bg-white text-[#3d2b1f]" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
            <button type="submit" disabled={isSubmitting} className="w-full bg-[#3d2b1f] text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl hover:bg-[#166534] disabled:opacity-50 transition-all">
              {isSubmitting ? 'Syncing with Cloud...' : 'Confirm My Reservation'}
            </button>
            <button type="button" onClick={handleBack} className="w-full text-[#3d2b1f]/40 font-bold uppercase text-[10px] tracking-widest">Wait, I need to change details</button>
          </form>
        );
      case 4:
        return (
          <div className="text-center py-12 space-y-6">
            <div className="w-24 h-24 bg-[#166534] rounded-full mx-auto flex items-center justify-center text-white text-4xl shadow-2xl float-animation">✓</div>
            <h3 className="brush-font text-6xl text-[#3d2b1f]">Salamat!</h3>
            <div className="bg-[#fdf6ec] p-8 rounded-[2.5rem] border-2 border-dashed border-[#3d2b1f]/20 inline-block shadow-inner">
               <p className="text-[10px] uppercase font-black tracking-[0.2em] opacity-40 mb-3">Confirmation Reference</p>
               <p className="text-4xl font-black tracking-[0.2em] text-[#166534] brush-font">{confirmedId}</p>
            </div>
            <p className="text-sm opacity-60 max-w-sm mx-auto">Please present this reference when you arrive. We look forward to serving you!</p>
            <div className="pt-8">
               <button onClick={() => navigate('/')} className="px-12 py-4 bg-[#3d2b1f] text-white rounded-full font-black uppercase tracking-widest hover:bg-[#166534] transition-all shadow-xl transform active:scale-95">Return to Home</button>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#fdf6ec] py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
           <h1 className="brush-font text-6xl text-[#3d2b1f] mb-4">Book Your Table</h1>
           <p className="serif-font italic text-[#3d2b1f]/60">Reservation is free and instant.</p>
        </div>
        <div className="bg-white p-8 md:p-16 rounded-[3.5rem] shadow-2xl border-t-[12px] border-[#facc15] border-b-[8px] border-[#3d2b1f] fade-in relative overflow-hidden">
           {/* Decorative leaf */}
           <div className="absolute -top-10 -right-10 text-9xl opacity-[0.03] pointer-events-none rotate-12">🌿</div>
           {renderStep()}
        </div>
      </div>
    </div>
  );
};

export default Reservations;
