
import React from 'react';

const Policies: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#fdf6ec] py-16 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="brush-font text-6xl text-[#3d2b1f] mb-4">Policies</h1>
          <p className="serif-font text-xl text-[#3d2b1f]/60 italic">Legal and operational guidelines for our guests.</p>
        </div>

        <div className="space-y-16">
          {/* Terms of Service Section */}
          <section className="bg-white p-8 md:p-12 rounded-[3rem] shadow-xl border-t-8 border-[#facc15]">
            <h2 className="brush-font text-4xl text-[#3d2b1f] mb-8 uppercase tracking-wider">Terms of Service</h2>
            <div className="prose prose-stone max-w-none text-[#3d2b1f]/80 leading-relaxed space-y-6">
              <div>
                <h3 className="font-bold text-lg text-[#3d2b1f] mb-2 uppercase tracking-widest">1. Reservation Policy</h3>
                <p>
                  Reservations made through our website are subject to availability. 
                  We hold your table for a maximum of <strong>15 minutes</strong> past your scheduled arrival time. 
                  After this period, the reservation will be automatically released to walk-in guests.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-lg text-[#3d2b1f] mb-2 uppercase tracking-widest">2. Cancellations & No-Shows</h3>
                <p>
                  We kindly request at least <strong>4 hours notice</strong> for any cancellations or changes to your party size. 
                  Consistent no-shows may lead to a temporary restriction on your ability to book online in the future.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-lg text-[#3d2b1f] mb-2 uppercase tracking-widest">3. Guest Conduct</h3>
                <p>
                  Dagat Cusina Gubat is a family-oriented establishment. We reserve the right to refuse service 
                  to individuals who exhibit unruly behavior, excessive intoxication, or conduct that disturbs 
                  the dining experience of other guests.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-lg text-[#3d2b1f] mb-2 uppercase tracking-widest">4. Outside Food & Drinks</h3>
                <p>
                  To ensure health and safety standards, outside food and beverages (including alcoholic drinks) 
                  are generally not permitted. Celebration cakes may be allowed subject to a minimal corkage fee.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-lg text-[#3d2b1f] mb-2 uppercase tracking-widest">5. Liability</h3>
                <p>
                  Dagat Cusina Gubat is not responsible for any lost, stolen, or damaged personal items while on the premises. 
                  Guests are encouraged to look after their belongings at all times.
                </p>
              </div>
            </div>
          </section>

          {/* Privacy Policy Section */}
          <section className="bg-white p-8 md:p-12 rounded-[3rem] shadow-xl border-t-8 border-[#166534]">
            <h2 className="brush-font text-4xl text-[#3d2b1f] mb-8 uppercase tracking-wider">Privacy Policy</h2>
            <div className="prose prose-stone max-w-none text-[#3d2b1f]/80 leading-relaxed space-y-6">
              <p>
                Your privacy is important to us. This policy outlines how <strong>Dagat Cusina Gubat</strong> collects, 
                uses, and protects your personal information in compliance with the Data Privacy Act of 2012 (RA 10173) of the Philippines.
              </p>

              <div>
                <h3 className="font-bold text-lg text-[#3d2b1f] mb-2 uppercase tracking-widest">Information We Collect</h3>
                <p>When you book a table or contact us, we collect the following:</p>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>Full Name</li>
                  <li>Mobile Phone Number</li>
                  <li>Email Address (Optional)</li>
                  <li>Special Requests or Occasion details</li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-lg text-[#3d2b1f] mb-2 uppercase tracking-widest">How We Use Your Data</h3>
                <p>Your information is used strictly for:</p>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>Processing and confirming your table reservations.</li>
                  <li>Sending automated SMS notifications regarding your booking.</li>
                  <li>Responding to your inquiries or event requests.</li>
                  <li>Internal analytics to improve our restaurant services.</li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-lg text-[#3d2b1f] mb-2 uppercase tracking-widest">Data Sharing</h3>
                <p>
                  We do not sell your data. We only share your contact details with our trusted <strong>SMS Gateway Provider</strong> 
                  solely for the purpose of sending you reservation-related alerts.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-lg text-[#3d2b1f] mb-2 uppercase tracking-widest">Data Retention</h3>
                <p>
                  We retain reservation data for a maximum of 1 year for business reporting purposes, after which 
                  personally identifiable information is purged from our systems.
                </p>
              </div>

              <div className="pt-8 border-t border-gray-100">
                <p className="text-xs italic opacity-60 text-center">
                  Last Updated: October 2023. For any privacy concerns, please email us at <span className="font-bold">privacy@dagatcusina.com</span>.
                </p>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-12 text-center">
          <button 
            onClick={() => window.history.back()}
            className="text-[#3d2b1f] font-bold underline decoration-[#facc15] decoration-4 underline-offset-8 hover:text-[#166534] transition-colors"
          >
            ← Back to Previous Page
          </button>
        </div>
      </div>
    </div>
  );
};

export default Policies;
