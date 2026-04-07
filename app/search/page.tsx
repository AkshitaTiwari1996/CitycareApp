'use client';
import { useState, useEffect } from 'react';
import DoctorCard from '@/components/DoctorCard';

const SPECIALTIES = [
  { value: '', label: 'All Specialties' },
  { value: 'Cardiology', label: 'Cardiology' },
  { value: 'Dermatology', label: 'Dermatology' },
  { value: 'General', label: 'General Practice' },
  { value: 'Pediatrics', label: 'Pediatrics' },
  { value: 'Orthopedics', label: 'Orthopedics' },
  { value: 'Neurology', label: 'Neurology' },
  { value: 'ENT', label: 'ENT' },
  { value: 'Ophthalmology', label: 'Ophthalmology' },
];

const TIME_SLOTS = [
  { value: '', label: 'Any Time' },
  { value: '06:00-12:00', label: '🌅 Morning (6 AM – 12 PM)' },
  { value: '12:00-17:00', label: '☀️ Afternoon (12 PM – 5 PM)' },
  { value: '17:00-21:00', label: '🌆 Evening (5 PM – 9 PM)' },
];

const SORT_OPTIONS = [
  { value: '', label: 'Relevance' },
  { value: 'rating_desc', label: '⭐ Highest Rated' },
  { value: 'price_asc', label: '💰 Price: Low → High' },
  { value: 'price_desc', label: '💎 Price: High → Low' },
];

export default function SearchPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [specialty, setSpecialty] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [maxFee, setMaxFee] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [lat] = useState('28.6139');
  const [lng] = useState('77.2090');

  const hasActiveFilters = specialty || date || timeSlot || minRating > 0 || maxFee || sortBy;

  const clearFilters = () => {
    setSpecialty('');
    setDate('');
    setTimeSlot('');
    setMinRating(0);
    setMaxFee('');
    setSortBy('');
  };

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const url = new URL('/api/doctors', window.location.origin);
      if (specialty) url.searchParams.set('specialty', specialty);
      if (date) url.searchParams.set('date', date);
      if (timeSlot) {
        const [start, end] = timeSlot.split('-');
        url.searchParams.set('time_start', start);
        url.searchParams.set('time_end', end);
      }
      if (minRating > 0) url.searchParams.set('min_rating', minRating.toString());
      if (maxFee) url.searchParams.set('max_fee', maxFee);
      if (sortBy) url.searchParams.set('sort_by', sortBy);
      url.searchParams.set('lat', lat);
      url.searchParams.set('lng', lng);
      
      const res = await fetch(url.toString());
      if (res.ok) {
        const json = await res.json();
        setDoctors(json.data || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [specialty, date, timeSlot, minRating, maxFee, sortBy]);

  // Get today's date in YYYY-MM-DD for min date
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <nav className="fixed w-full z-50 top-0 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 h-16 flex items-center px-4 sm:px-8">
        <a href="/" className="font-extrabold text-xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400">CityCare</a>
        <div className="ml-auto flex items-center gap-3">
          <a href="/dashboard" className="text-sm text-slate-400 hover:text-white transition-colors">Dashboard</a>
          {/* Mobile filter toggle */}
          <button onClick={() => setFiltersOpen(!filtersOpen)} className="md:hidden px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-300">
            {filtersOpen ? 'Hide' : 'Filters'} {hasActiveFilters ? '●' : ''}
          </button>
        </div>
      </nav>

      <main className="pt-24 pb-12 px-4 sm:px-8 max-w-7xl mx-auto flex flex-col md:flex-row gap-8">
        {/* ─── FILTER SIDEBAR ─── */}
        <aside className={`w-full md:w-80 space-y-5 shrink-0 ${filtersOpen ? 'block' : 'hidden md:block'}`}>
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sticky top-24 backdrop-blur-sm">
             <div className="flex items-center justify-between mb-6">
               <h2 className="font-bold text-lg text-slate-200">Filters</h2>
               {hasActiveFilters && (
                 <button onClick={clearFilters} className="text-xs text-rose-400 hover:text-rose-300 font-medium transition-colors">
                   Clear All
                 </button>
               )}
             </div>

             {/* Specialty */}
             <div className="mb-5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Specialty</label>
                <div className="relative">
                  <select 
                     className="w-full appearance-none bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-teal-500 text-slate-200 transition-colors"
                     value={specialty}
                     onChange={e => setSpecialty(e.target.value)}
                  >
                    {SPECIALTIES.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>
             </div>

             {/* Date Filter */}
             <div className="mb-5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Available On Date</label>
                <input
                  type="date"
                  min={today}
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-teal-500 transition-colors [color-scheme:dark]"
                />
             </div>

             {/* Time of Day */}
             <div className="mb-5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Time of Day</label>
                <div className="grid grid-cols-1 gap-2">
                  {TIME_SLOTS.map(ts => (
                    <button
                      key={ts.value}
                      onClick={() => setTimeSlot(timeSlot === ts.value ? '' : ts.value)}
                      className={`text-left px-3 py-2.5 rounded-lg text-xs font-medium border transition-all ${
                        timeSlot === ts.value
                          ? 'bg-teal-500/15 text-teal-300 border-teal-500/40'
                          : 'bg-slate-800/40 text-slate-400 border-slate-700/50 hover:border-slate-600'
                      }`}
                    >
                      {ts.label}
                    </button>
                  ))}
                </div>
             </div>

             {/* Min Rating */}
             <div className="mb-5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-3">Minimum Rating</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      onClick={() => setMinRating(minRating === star ? 0 : star)}
                      className="transition-transform hover:scale-110"
                    >
                      <svg
                        className={`w-7 h-7 ${star <= minRating ? 'text-amber-400' : 'text-slate-700'} transition-colors`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </button>
                  ))}
                  {minRating > 0 && (
                    <span className="text-xs text-slate-400 ml-2">{minRating}+ stars</span>
                  )}
                </div>
             </div>

             {/* Max Fee */}
             <div className="mb-5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Max Consultation Fee</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={maxFee}
                    onChange={e => setMaxFee(e.target.value)}
                    placeholder="e.g. 2000"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-8 pr-4 py-3 text-sm text-slate-200 outline-none focus:border-teal-500 transition-colors"
                  />
                </div>
             </div>

             {/* Sort By */}
             <div className="mb-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Sort By</label>
                <div className="relative">
                  <select
                    className="w-full appearance-none bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-teal-500 transition-colors"
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                  >
                    {SORT_OPTIONS.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>
             </div>
          </div>
        </aside>

        {/* ─── RESULTS GRID ─── */}
        <section className="flex-1">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-3">
             <div>
               <h1 className="text-3xl font-bold tracking-tight">Available Specialists</h1>
               <p className="text-sm text-slate-400 mt-1">
                 Found {doctors.length} doctor{doctors.length !== 1 ? 's' : ''} 
                 {hasActiveFilters ? ' matching your filters' : ' near you'}
               </p>
             </div>
             {hasActiveFilters && (
               <div className="flex flex-wrap gap-2">
                 {specialty && (
                   <span className="px-2.5 py-1 bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-full text-xs font-medium flex items-center gap-1">
                     {specialty}
                     <button onClick={() => setSpecialty('')} className="ml-1 hover:text-white">×</button>
                   </span>
                 )}
                 {date && (
                   <span className="px-2.5 py-1 bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-full text-xs font-medium flex items-center gap-1">
                     {new Date(date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                     <button onClick={() => setDate('')} className="ml-1 hover:text-white">×</button>
                   </span>
                 )}
                 {minRating > 0 && (
                   <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-xs font-medium flex items-center gap-1">
                     {minRating}+ ⭐
                     <button onClick={() => setMinRating(0)} className="ml-1 hover:text-white">×</button>
                   </span>
                 )}
                 {maxFee && (
                   <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-medium flex items-center gap-1">
                     ≤ ₹{maxFee}
                     <button onClick={() => setMaxFee('')} className="ml-1 hover:text-white">×</button>
                   </span>
                 )}
               </div>
             )}
          </div>

          {loading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {[1, 2, 3, 4].map(i => (
                 <div key={i} className="h-[260px] bg-slate-800/20 border border-slate-800/50 rounded-2xl animate-pulse" />
               ))}
             </div>
          ) : doctors.length > 0 ? (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {doctors.map((doc: any) => (
                  <DoctorCard 
                    key={doc.doctor_id}
                    doctor_id={doc.doctor_id}
                    first_name={doc.first_name}
                    last_name={doc.last_name}
                    specialty={doc.specialty}
                    avg_rating={doc.avg_rating}
                    clinic_name={doc.clinic_name}
                    distance_m={doc.distance_m}
                    consultation_fee={doc.consultation_fee}
                    pre_requirements={doc.pre_requirements}
                    bio={doc.bio}
                    years_of_experience={doc.years_of_experience}
                    review_count={doc.review_count}
                  />
                ))}
             </div>
          ) : (
             <div className="text-center py-20 px-6 bg-slate-900/50 border border-dashed border-slate-800 rounded-3xl">
               <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                 <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
               </div>
               <h3 className="text-lg font-medium text-slate-200 mb-1">No specialists found</h3>
               <p className="text-slate-400 text-sm mb-4">We couldn&apos;t find any doctors matching your filters.</p>
               {hasActiveFilters && (
                 <button
                   onClick={clearFilters}
                   className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 transition-colors"
                 >
                   Clear All Filters
                 </button>
               )}
             </div>
          )}
        </section>
      </main>
    </div>
  );
}
