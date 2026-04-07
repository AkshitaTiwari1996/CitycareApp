'use client';
import React, { useState, useEffect } from 'react';

interface DoctorCardProps {
  doctor_id: string;
  first_name: string;
  last_name: string;
  specialty: string;
  avg_rating: string | number;
  clinic_name?: string;
  distance_m?: number;
  consultation_fee?: number | string;
  pre_requirements?: string;
  bio?: string;
  years_of_experience?: number;
  review_count?: number;
}

interface SlotOption {
  slot_id: string;
  start_time: string;
  end_time: string;
  clinic_name: string;
}

export default function DoctorCard({
  doctor_id,
  first_name,
  last_name,
  specialty,
  avg_rating,
  clinic_name,
  distance_m,
  consultation_fee,
  pre_requirements,
  bio,
  years_of_experience,
  review_count
}: DoctorCardProps) {
  const ratingNum = typeof avg_rating === 'string' ? parseFloat(avg_rating) : avg_rating;
  
  const [showModal, setShowModal] = useState(false);
  const [symptoms, setSymptoms] = useState('');
  const [reports, setReports] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [slots, setSlots] = useState<SlotOption[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [slotsLoading, setSlotsLoading] = useState(false);

  // Fetch available slots when modal opens
  useEffect(() => {
    if (showModal) {
      setSlotsLoading(true);
      fetch(`/api/appointments/slots?doctor_id=${doctor_id}`)
        .then(res => res.json())
        .then(data => {
          setSlots(data.slots || []);
          setSlotsLoading(false);
        })
        .catch(() => setSlotsLoading(false));
    }
  }, [showModal, doctor_id]);

  const handleBook = async () => {
    if (symptoms.length < 5) return alert('Please enter at least 5 characters for symptoms.');
    setLoading(true);
    try {
      const res = await fetch('/api/appointments/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctor_id,
          symptoms,
          test_reports: reports,
          slot_id: selectedSlot || undefined,
        })
      });
      if (res.ok) {
         setSuccess(true);
         setTimeout(() => {
             setShowModal(false);
             setSuccess(false);
             setSymptoms('');
             setReports('');
             setSelectedSlot('');
         }, 2000);
      } else {
         const data = await res.json();
         alert(data.error || 'Failed to book. Please make sure you are logged in as a patient.');
      }
    } catch (e) {
      alert('Error booking.');
    } finally {
      setLoading(false);
    }
  };

  // Group slots by date
  const groupedSlots: Record<string, SlotOption[]> = {};
  slots.forEach(slot => {
    const dateKey = new Date(slot.start_time).toLocaleDateString('en-IN', {
      weekday: 'short', month: 'short', day: 'numeric'
    });
    if (!groupedSlots[dateKey]) groupedSlots[dateKey] = [];
    groupedSlots[dateKey].push(slot);
  });

  return (
    <>
      <div className="bg-slate-900 border border-slate-800 hover:border-teal-500/50 rounded-2xl p-6 transition-all group hover:shadow-[0_4px_30px_rgba(45,212,191,0.1)] relative overflow-hidden flex flex-col justify-between">
        <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-3xl group-hover:bg-teal-500/10 transition-colors pointer-events-none" />
        
        <div>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-bold text-slate-100 mb-1">
                Dr. {first_name} {last_name}
              </h3>
              <p className="text-teal-400 text-sm font-medium">{specialty}</p>
            </div>
            <div className="flex items-center gap-1 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800">
              <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="text-slate-200 text-sm font-semibold">{ratingNum.toFixed(1)}</span>
            </div>
          </div>

          {/* Extra info row */}
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            {years_of_experience !== undefined && years_of_experience > 0 && (
              <span className="text-xs text-slate-400 bg-slate-800/60 px-2 py-1 rounded-md border border-slate-700/50">
                {years_of_experience}+ yrs exp
              </span>
            )}
            {review_count !== undefined && review_count > 0 && (
              <span className="text-xs text-slate-400 bg-slate-800/60 px-2 py-1 rounded-md border border-slate-700/50">
                {review_count} reviews
              </span>
            )}
          </div>

          <div className="space-y-2">
            {clinic_name && (
              <div className="flex items-center text-slate-400 text-sm">
                <svg className="w-4 h-4 mr-2 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                <span>{clinic_name}</span>
              </div>
            )}
            {distance_m !== undefined && (
              <div className="flex items-center text-slate-400 text-sm">
                <svg className="w-4 h-4 mr-2 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                <span>{(distance_m / 1000).toFixed(1)} km away</span>
              </div>
            )}
            {consultation_fee && (
              <div className="flex items-center text-emerald-400 font-bold mt-2 text-sm">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                ₹{consultation_fee} per visit
              </div>
            )}
          </div>
        </div>

        <button onClick={() => setShowModal(true)} className="w-full mt-6 bg-slate-800 hover:bg-teal-500 hover:text-slate-900 text-slate-300 font-bold py-3 px-4 rounded-xl transition-all active:scale-95 border border-slate-700 hover:border-transparent">
          Book Appointment
        </button>
      </div>

      {/* ─── BOOKING MODAL ─── */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700/50 rounded-3xl w-full max-w-lg p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => { setShowModal(false); setSelectedSlot(''); }} className="absolute top-4 right-4 text-slate-500 hover:text-white z-10">✕</button>
            <h2 className="text-2xl font-bold text-white mb-1">Book Consultation</h2>
            <p className="text-sm text-teal-400 font-medium mb-6">Dr. {first_name} {last_name} • {specialty} {consultation_fee ? `• ₹${consultation_fee}` : ''}</p>
            
            {success ? (
               <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-6 rounded-xl text-center">
                 <svg className="w-12 h-12 mx-auto mb-3 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 <p className="font-bold text-lg">Booking Confirmed!</p>
                 <p className="text-emerald-400/60 text-sm mt-1">Redirecting...</p>
               </div>
            ) : (
              <div className="space-y-5">
                {pre_requirements && (
                  <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-lg text-xs text-amber-200/80">
                    <strong className="text-amber-400 block mb-1">Doctor&apos;s Note:</strong>
                    {pre_requirements}
                  </div>
                )}

                {/* ─── SLOT PICKER ─── */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-3">Choose a Time Slot</label>
                  {slotsLoading ? (
                    <div className="flex items-center justify-center py-6">
                      <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                      <span className="ml-2 text-slate-400 text-sm">Loading slots...</span>
                    </div>
                  ) : slots.length === 0 ? (
                    <div className="bg-slate-950/60 border border-slate-700/50 rounded-xl p-4 text-center">
                      <p className="text-slate-400 text-sm">No available slots right now.</p>
                      <p className="text-slate-500 text-xs mt-1">The doctor hasn&apos;t added future availability yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                      {Object.entries(groupedSlots).map(([date, dateSlots]) => (
                        <div key={date}>
                          <p className="text-xs text-slate-500 font-semibold mb-2 uppercase">{date}</p>
                          <div className="flex flex-wrap gap-2">
                            {dateSlots.map(slot => {
                              const startTime = new Date(slot.start_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
                              const endTime = new Date(slot.end_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
                              const isSelected = selectedSlot === slot.slot_id;
                              return (
                                <button
                                  key={slot.slot_id}
                                  onClick={() => setSelectedSlot(isSelected ? '' : slot.slot_id)}
                                  className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                                    isSelected 
                                      ? 'bg-teal-500/20 text-teal-300 border-teal-500/50 shadow-[0_0_10px_rgba(45,212,191,0.15)]' 
                                      : 'bg-slate-800/60 text-slate-300 border-slate-700/50 hover:border-teal-500/30'
                                  }`}
                                >
                                  {startTime} – {endTime}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* ─── SYMPTOMS ─── */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Describe Your Symptoms</label>
                  <textarea 
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-sm text-slate-200 focus:border-teal-500 outline-none h-24 transition-colors"
                    placeholder="E.g., I have been experiencing a mild fever and cough for 3 days..."
                  />
                </div>

                {/* ─── TEST REPORTS ─── */}
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Test Reports (Optional Link)</label>
                  <input 
                    type="url"
                    value={reports}
                    onChange={(e) => setReports(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-sm text-slate-200 focus:border-teal-500 outline-none transition-colors"
                    placeholder="https://drive.google.com/..."
                  />
                </div>
                
                <button 
                  onClick={handleBook}
                  disabled={loading}
                  className="w-full mt-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold py-3.5 rounded-xl hover:shadow-[0_0_20px_rgba(45,212,191,0.3)] transition-all disabled:opacity-50"
                >
                  {loading ? 'Processing...' : selectedSlot ? 'Confirm Booking' : 'Book Next Available'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
