'use client';
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// ─── TYPES ──────────────────────────────────────────────
interface SlotData {
  slot_id: string;
  start_time: string;
  end_time: string;
  status: string;
  clinic_name: string;
  clinic_id: string;
}

interface ClinicOption { clinic_id: string; name: string; }

// ─── MINI CALENDAR COMPONENT ────────────────────────────
function MiniCalendar({ selectedDate, onSelectDate }: { selectedDate: Date; onSelectDate: (d: Date) => void }) {
  const [viewMonth, setViewMonth] = useState(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));

  const daysInMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1).getDay();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days = [];
  for (let i = 0; i < firstDayOfWeek; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const prevMonth = () => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1));
  const nextMonth = () => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1));

  const monthLabel = viewMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <div className="select-none">
      <div className="flex items-center justify-between mb-4">
        <button onClick={prevMonth} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-700 text-slate-400 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <span className="text-sm font-bold text-slate-200">{monthLabel}</span>
        <button onClick={nextMonth} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-700 text-slate-400 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
          <div key={d} className="text-[10px] font-bold text-slate-500 uppercase py-1">{d}</div>
        ))}
        {days.map((day, i) => {
          if (day === null) return <div key={`empty-${i}`} />;
          const cellDate = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day);
          cellDate.setHours(0, 0, 0, 0);
          const isPast = cellDate < today;
          const isSelected = cellDate.toDateString() === selectedDate.toDateString();
          const isToday = cellDate.toDateString() === today.toDateString();
          return (
            <button
              key={day}
              disabled={isPast}
              onClick={() => onSelectDate(cellDate)}
              className={`w-8 h-8 rounded-lg text-xs font-medium transition-all mx-auto flex items-center justify-center
                ${isPast ? 'text-slate-700 cursor-not-allowed' : ''}
                ${isSelected ? 'bg-teal-500 text-slate-950 font-bold shadow-[0_0_12px_rgba(45,212,191,0.3)]' : ''}
                ${!isSelected && isToday ? 'bg-slate-700 text-white' : ''}
                ${!isSelected && !isPast && !isToday ? 'text-slate-300 hover:bg-slate-800' : ''}
              `}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── MAIN DASHBOARD ─────────────────────────────────────
export default function Dashboard() {
  const router = useRouter();
  const [role, setRole] = useState<'PATIENT' | 'DOCTOR' | null>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // ─── DOCTOR AVAILABILITY STATE ─────────────
  const [slots, setSlots] = useState<SlotData[]>([]);
  const [clinics, setClinics] = useState<ClinicOption[]>([]);
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [newSlotStart, setNewSlotStart] = useState('09:00');
  const [newSlotEnd, setNewSlotEnd] = useState('10:00');
  const [newSlotClinic, setNewSlotClinic] = useState('');
  const [slotLoading, setSlotLoading] = useState(false);
  const [slotMsg, setSlotMsg] = useState('');

  // ─── EDIT PROFILE STATE ────────────────────
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    first_name: '', last_name: '', specialty: '', bio: '',
    consultation_fee: 0, pre_requirements: '', years_of_experience: 0, clinic_id: ''
  });
  const [editSaving, setEditSaving] = useState(false);
  const [allClinics, setAllClinics] = useState<ClinicOption[]>([]);

  // ─── TAB STATE ─────────────────────────────
  const [activeTab, setActiveTab] = useState<'schedule' | 'availability' | 'profile'>('schedule');

  useEffect(() => {
    const storedRole = localStorage.getItem('cc_role') as 'PATIENT' | 'DOCTOR' | null;
    const storedToken = localStorage.getItem('cc_token');

    if (!storedToken || !storedRole) {
      router.push('/login');
      return;
    }

    setRole(storedRole);

    async function fetchData() {
      try {
        const res = await fetch('/api/appointments/me');
        if (res.ok) {
          const json = await res.json();
          setAppointments(json.data || []);
          if (json.stats) {
            setStats(json.stats);
            // Pre-fill edit form from stats
            setEditForm({
              first_name: json.stats.first_name || '',
              last_name: json.stats.last_name || '',
              specialty: json.stats.specialty || '',
              bio: json.stats.bio || '',
              consultation_fee: json.stats.consultation_fee || 0,
              pre_requirements: json.stats.pre_requirements || '',
              years_of_experience: json.stats.years_of_experience || 0,
              clinic_id: json.stats.clinic_id || ''
            });
          }
          setIsLive(true);
        } else {
          // Handle specific errors like out-of-sync session token
          if (res.status === 401 || res.status === 403) {
            localStorage.removeItem('cc_token');
            localStorage.removeItem('cc_role');
            localStorage.removeItem('cc_userId');
            router.push('/login');
            return;
          }
          const errData = await res.json().catch(() => null);
          setErrorMsg(errData?.error || `Server returned ${res.status}`);
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Database disconnected');
      } finally {
        setLoading(false);
      }
    }
    
    async function fetchAllClinics() {
        try {
            const res = await fetch('/api/clinics');
            if (res.ok) {
                const data = await res.json();
                setAllClinics(data.clinics || []);
            }
        } catch {}
    }

    if (storedRole === 'DOCTOR') {
        fetchAllClinics();
    }
    fetchData();
  }, [router]);

  // Fetch slots for doctor
  useEffect(() => {
    if (role === 'DOCTOR' && isLive) {
      fetchSlots();
    }
  }, [role, isLive]);

  async function fetchSlots() {
    try {
      const res = await fetch('/api/doctors/slots');
      if (res.ok) {
        const data = await res.json();
        setSlots(data.slots || []);
        setClinics(data.clinics || []);
        if (data.clinics?.length > 0 && !newSlotClinic) {
          setNewSlotClinic(data.clinics[0].clinic_id);
        }
      }
    } catch { /* ok */ }
  }

  // Get slots for selected date
  const slotsForDate = useMemo(() => {
    return slots.filter(s => {
      const slotDate = new Date(s.start_time);
      return slotDate.toDateString() === selectedDate.toDateString();
    });
  }, [slots, selectedDate]);

  // Dates that have slots (for the calendar dots)
  const datesWithSlots = useMemo(() => {
    const set = new Set<string>();
    slots.forEach(s => set.add(new Date(s.start_time).toDateString()));
    return set;
  }, [slots]);

  async function handleAddSlot() {
    if (!newSlotClinic) return setSlotMsg('Please select a clinic first');
    setSlotLoading(true);
    setSlotMsg('');

    const dateStr = selectedDate.toISOString().split('T')[0];
    try {
      const res = await fetch('/api/doctors/slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clinic_id: newSlotClinic,
          date: dateStr,
          start_time: newSlotStart,
          end_time: newSlotEnd,
        })
      });
      const data = await res.json();
      if (res.ok) {
        setSlotMsg('✓ Slot added');
        fetchSlots();
      } else {
        setSlotMsg(data.error || 'Failed to add slot');
      }
    } catch {
      setSlotMsg('Network error');
    } finally {
      setSlotLoading(false);
      setTimeout(() => setSlotMsg(''), 3000);
    }
  }

  async function handleDeleteSlot(slotId: string) {
    if (!confirm('Delete this available slot?')) return;
    try {
      const res = await fetch('/api/doctors/slots', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slot_id: slotId })
      });
      if (res.ok) fetchSlots();
      else alert('Could not delete — slot may already be booked.');
    } catch { alert('Error'); }
  }

  async function handleSaveProfile() {
    setEditSaving(true);
    try {
      const res = await fetch('/api/doctors/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });
      if (res.ok) {
        setShowEditModal(false);
        window.location.reload();
      } else {
        const data = await res.json();
        alert(data.error ? JSON.stringify(data.error) : 'Failed to save');
      }
    } catch {
      alert('Error saving profile');
    } finally {
      setEditSaving(false);
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('cc_token');
    localStorage.removeItem('cc_role');
    localStorage.removeItem('cc_userId');
    router.push('/login');
  };

  if (loading || !role) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto animation-fade-in px-4">
      {/* DB status banner */}
      {!isLive && (
        <div className="mb-8 bg-amber-500/[0.08] border border-amber-500/20 rounded-2xl p-4 flex items-center gap-3">
          <span className="text-amber-400 text-lg">⚠️</span>
          <p className="text-sm text-amber-300/80">
            {errorMsg ? `Error: ${errorMsg}` : 'Could not fetch live data from MySQL. Make sure the database is running and seed data is loaded.'}
          </p>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1 tracking-tight">
            {role === 'DOCTOR' && stats ? `Dr. ${stats.first_name} ${stats.last_name}` : 'Welcome back!'}
          </h1>
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-slate-400">Here&apos;s your overview for today.</p>
            {role === 'DOCTOR' && stats?.specialty && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/10 text-violet-400 border border-violet-500/20">
                {stats.specialty}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border ${
            role === 'PATIENT'
              ? 'bg-teal-500/10 text-teal-400 border-teal-500/20'
              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
          }`}>
            {role === 'PATIENT' ? '🩺 Patient' : '👨‍⚕️ Doctor'}
          </span>
          {role === 'DOCTOR' && (
            <button
              onClick={() => setShowEditModal(true)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 border border-white/10 hover:bg-slate-800 hover:text-teal-400 hover:border-teal-500/30 transition-all"
            >
              ✏️ Edit Profile
            </button>
          )}
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 border border-white/5 hover:bg-slate-800 hover:text-rose-400 transition-all"
          >
            Log out
          </button>
        </div>
      </div>

      {/* ─── PATIENT DASHBOARD ────────────────────────────── */}
      {role === 'PATIENT' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Your Appointments</h2>
            <Link
              href="/search"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-teal-500 text-slate-950 hover:bg-teal-400 transition-colors"
            >
              + Book New
            </Link>
          </div>

          {appointments.length === 0 ? (
            <div className="bg-slate-900/60 border border-white/5 rounded-3xl p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800 flex items-center justify-center">
                <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-slate-200 mb-2">No appointments yet</h3>
              <p className="text-slate-500 text-sm mb-6">Find a specialist near you and book your first consultation.</p>
              <Link
                href="/search"
                className="inline-flex px-6 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 hover:shadow-[0_0_20px_rgba(45,212,191,0.3)] transition-all"
              >
                Find a Doctor →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {appointments.map((appt) => (
                <div
                  key={appt.appointment_id}
                  className="bg-slate-900/80 border border-white/5 rounded-3xl p-6 relative overflow-hidden group hover:border-teal-500/20 transition-all duration-300"
                >
                  <div className="absolute top-0 right-0 w-1.5 h-full bg-gradient-to-b from-teal-400 to-emerald-500" />
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg text-slate-100">
                      Dr. {appt.first_name} {appt.last_name}
                    </h3>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                      appt.status === 'SCHEDULED'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : appt.status === 'COMPLETED'
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}>
                      {appt.status}
                    </span>
                  </div>
                  {appt.specialty && (
                    <p className="text-teal-400 text-sm font-medium mb-5">{appt.specialty} Specialist</p>
                  )}
                  <div className="space-y-3 mb-8">
                    <div className="flex items-center text-slate-400 text-sm">
                      <svg className="w-4 h-4 mr-3 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {new Date(appt.start_time).toLocaleString('en-IN', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="flex items-center text-slate-400 text-sm">
                      <svg className="w-4 h-4 mr-3 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      {appt.clinic_name}
                    </div>
                  </div>
                  {appt.symptoms && (
                    <div className="mb-6 p-4 bg-slate-950/60 border border-white/5 rounded-xl text-xs">
                      <strong className="text-slate-400 block mb-1">Symptoms Reported:</strong>
                      <div className="text-slate-300 italic mb-2">&quot;{appt.symptoms}&quot;</div>
                      {appt.test_reports && (
                         <a href={appt.test_reports} target="_blank" rel="noreferrer" className="text-teal-400 hover:underline font-medium inline-flex items-center">
                           <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                           View test reports
                         </a>
                      )}
                    </div>
                  )}
                  {appt.status === 'SCHEDULED' && (
                    <div className="flex gap-3">
                      <button className="flex-1 bg-slate-800/80 hover:bg-slate-700 text-white font-medium py-2.5 rounded-xl transition-colors text-sm border border-white/5">Reschedule</button>
                      <button className="flex-1 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 font-medium py-2.5 rounded-xl transition-colors text-sm">Cancel</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── DOCTOR DASHBOARD ─────────────────────────────── */}
      {role === 'DOCTOR' && (
        <div className="space-y-8">
          
          {/* Profile incomplete banner */}
          {stats && stats.is_profile_completed === 0 && (
             <div className="bg-slate-900 border border-amber-500/30 rounded-3xl p-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-amber-500" />
                <h2 className="text-2xl font-bold text-white mb-2">Complete your Profile</h2>
                <p className="text-amber-400/80 mb-6 text-sm">You must set your consultation charges before patients can book you.</p>
                <form className="space-y-4 max-w-xl" onSubmit={async (e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget as HTMLFormElement);
                    try {
                      await fetch('/api/doctors/profile', {
                        method: 'PUT',
                        headers: {'Content-Type': 'application/json'},
                        body: JSON.stringify({
                          bio: fd.get('bio'),
                          consultation_fee: Number(fd.get('fee')),
                          pre_requirements: fd.get('reqs'),
                          clinic_id: fd.get('clinic_id')
                        })
                      });
                      window.location.reload();
                    } catch { alert('Failed updating profile'); }
                }}>
                   <div>
                     <label className="text-xs font-semibold text-slate-400 uppercase mb-2 block">Clinic</label>
                     <select name="clinic_id" required className="w-full bg-slate-950 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-amber-500">
                       <option value="">Select your clinic...</option>
                       {allClinics.map(c => <option key={c.clinic_id} value={c.clinic_id}>{c.name}</option>)}
                     </select>
                   </div>
                   <div>
                     <label className="text-xs font-semibold text-slate-400 uppercase mb-2 block">Professional Bio</label>
                     <textarea name="bio" required className="w-full bg-slate-950 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-amber-500" placeholder="Minimum 10 characters..." />
                   </div>
                   <div>
                     <label className="text-xs font-semibold text-slate-400 uppercase mb-2 block">Consultation Fee (₹)</label>
                     <input type="number" name="fee" required min="0" className="w-full bg-slate-950 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-amber-500" placeholder="e.g. 1500" />
                   </div>
                   <div>
                     <label className="text-xs font-semibold text-slate-400 uppercase mb-2 block">Patient Pre-Requirements (Optional)</label>
                     <input type="text" name="reqs" className="w-full bg-slate-950 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-amber-500" placeholder="E.g. Please fast for 12 hours prior to visit" />
                   </div>
                   <button type="submit" className="bg-gradient-to-r from-amber-500 to-orange-500 hover:scale-[1.02] transition-transform text-slate-950 font-bold py-3 px-6 rounded-xl mt-4">Save &amp; Publish Profile</button>
                </form>
             </div>
          )}

          {/* Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-900/80 border border-white/5 rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-teal-500/10 rounded-full blur-2xl" />
              <p className="text-slate-400 text-[10px] mb-1.5 uppercase tracking-wider font-bold">Upcoming</p>
              <h3 className="text-4xl font-extrabold text-slate-100 tracking-tight">
                {appointments.filter((a) => a.status === 'SCHEDULED').length}
              </h3>
            </div>
            <div className="bg-slate-900/80 border border-white/5 rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/10 rounded-full blur-2xl" />
              <p className="text-slate-400 text-[10px] mb-1.5 uppercase tracking-wider font-bold">Rating</p>
              <div className="flex items-baseline gap-1.5">
                <h3 className="text-4xl font-extrabold text-emerald-400 tracking-tight">{stats?.avg_rating || '—'}</h3>
                <span className="text-slate-500 text-xs font-medium">/ 5</span>
              </div>
            </div>
            <div className="bg-slate-900/80 border border-white/5 rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/10 rounded-full blur-2xl" />
              <p className="text-slate-400 text-[10px] mb-1.5 uppercase tracking-wider font-bold">Reviews</p>
              <h3 className="text-4xl font-extrabold text-slate-100 tracking-tight">{stats?.review_count || '0'}</h3>
            </div>
            <div className="bg-slate-900/80 border border-white/5 rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-violet-500/10 rounded-full blur-2xl" />
              <p className="text-slate-400 text-[10px] mb-1.5 uppercase tracking-wider font-bold">Fee</p>
              <h3 className="text-4xl font-extrabold text-slate-100 tracking-tight">
                {stats?.consultation_fee ? `₹${stats.consultation_fee}` : '—'}
              </h3>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center gap-1 bg-slate-900/60 border border-white/5 rounded-xl p-1 w-fit">
            {[
              { key: 'schedule' as const, label: 'Patient Schedule', icon: '📋' },
              { key: 'availability' as const, label: 'Manage Availability', icon: '📅' },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === tab.key 
                    ? 'bg-teal-500 text-slate-950 shadow-lg' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          {/* ─── SCHEDULE TAB ─── */}
          {activeTab === 'schedule' && (
            <div>
              <h2 className="text-xl font-bold mb-6">Your Patient Schedule</h2>
              {appointments.length === 0 ? (
                <div className="bg-slate-900/60 border border-white/5 rounded-3xl p-12 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800 flex items-center justify-center">
                    <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-slate-200 mb-2">No patients booked yet</h3>
                  <p className="text-slate-500 text-sm">Your upcoming appointments will appear here once patients book slots.</p>
                </div>
              ) : (
                <div className="bg-slate-900/80 border border-white/5 rounded-2xl overflow-hidden overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[600px]">
                    <thead className="bg-slate-950/80 border-b border-white/5 text-slate-400">
                      <tr>
                        <th className="px-6 py-4 font-medium tracking-wider">Patient Name</th>
                        <th className="px-6 py-4 font-medium tracking-wider">Time</th>
                        <th className="px-6 py-4 font-medium tracking-wider">Clinic</th>
                        <th className="px-6 py-4 font-medium tracking-wider w-1/3">Medical Details</th>
                        <th className="px-6 py-4 font-medium tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {appointments.map((appt) => (
                        <tr key={appt.appointment_id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="px-6 py-4 font-medium text-slate-200">{appt.first_name} {appt.last_name}</td>
                          <td className="px-6 py-4 text-slate-400">
                            {new Date(appt.start_time).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="px-6 py-4 text-slate-400">{appt.clinic_name}</td>
                          <td className="px-6 py-4">
                             {appt.symptoms ? (
                               <div className="space-y-1">
                                 <div className="text-xs text-slate-300 italic">&quot;{appt.symptoms}&quot;</div>
                                 {appt.test_reports && (
                                   <a href={appt.test_reports} target="_blank" className="text-amber-400 text-xs hover:underline block mt-1">📄 View Reports</a>
                                 )}
                               </div>
                             ) : (
                               <span className="text-xs text-slate-600">None provided</span>
                             )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                              appt.status === 'SCHEDULED'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : appt.status === 'COMPLETED'
                                ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}>
                              {appt.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ─── AVAILABILITY TAB ─── */}
          {activeTab === 'availability' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left: Calendar + Add Slot */}
              <div className="bg-slate-900/80 border border-white/5 rounded-2xl p-6">
                <h3 className="text-lg font-bold mb-5 text-slate-200">Select Date &amp; Add Slots</h3>
                
                <MiniCalendar selectedDate={selectedDate} onSelectDate={setSelectedDate} />
                
                <div className="mt-6 pt-6 border-t border-white/5">
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-3">
                    Add slot for {selectedDate.toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' })}
                  </p>
                  
                  {/* Clinic selector */}
                  {clinics.length > 0 && (
                    <div className="mb-3">
                      <label className="text-xs text-slate-500 block mb-1">Clinic</label>
                      <select
                        value={newSlotClinic}
                        onChange={e => setNewSlotClinic(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-teal-500"
                      >
                        {clinics.map(c => <option key={c.clinic_id} value={c.clinic_id}>{c.name}</option>)}
                      </select>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <div className="flex-1">
                      <label className="text-xs text-slate-500 block mb-1">Start</label>
                      <input
                        type="time"
                        value={newSlotStart}
                        onChange={e => setNewSlotStart(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-teal-500 [color-scheme:dark]"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs text-slate-500 block mb-1">End</label>
                      <input
                        type="time"
                        value={newSlotEnd}
                        onChange={e => setNewSlotEnd(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-teal-500 [color-scheme:dark]"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleAddSlot}
                    disabled={slotLoading}
                    className="w-full mt-4 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold py-3 rounded-xl hover:shadow-[0_0_20px_rgba(45,212,191,0.3)] transition-all disabled:opacity-50 text-sm"
                  >
                    {slotLoading ? 'Adding...' : '+ Add Availability Slot'}
                  </button>
                  
                  {slotMsg && (
                    <p className={`text-xs mt-2 text-center font-medium ${slotMsg.startsWith('✓') ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {slotMsg}
                    </p>
                  )}
                </div>
              </div>

              {/* Right: Slots for selected date */}
              <div className="bg-slate-900/80 border border-white/5 rounded-2xl p-6">
                <h3 className="text-lg font-bold mb-2 text-slate-200">
                  Slots for {selectedDate.toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' })}
                </h3>
                <p className="text-xs text-slate-500 mb-5">{slotsForDate.length} slot{slotsForDate.length !== 1 ? 's' : ''} scheduled</p>

                {slotsForDate.length === 0 ? (
                  <div className="bg-slate-950/50 border border-dashed border-slate-800 rounded-xl p-8 text-center">
                    <svg className="w-10 h-10 text-slate-700 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-slate-500 text-sm">No slots on this date</p>
                    <p className="text-slate-600 text-xs mt-1">Add one using the form on the left</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {slotsForDate.map(slot => {
                      const start = new Date(slot.start_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
                      const end = new Date(slot.end_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
                      const isBooked = slot.status === 'BOOKED';
                      return (
                        <div
                          key={slot.slot_id}
                          className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                            isBooked 
                              ? 'bg-blue-500/5 border-blue-500/20' 
                              : 'bg-slate-800/40 border-slate-700/50 hover:border-teal-500/20'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                              isBooked ? 'bg-blue-500/10' : 'bg-teal-500/10'
                            }`}>
                              {isBooked ? '📌' : '🟢'}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-200">{start} — {end}</p>
                              <p className="text-xs text-slate-500">{slot.clinic_name}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${
                              isBooked 
                                ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
                                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            }`}>
                              {slot.status}
                            </span>
                            {!isBooked && (
                              <button
                                onClick={() => handleDeleteSlot(slot.slot_id)}
                                className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                                title="Delete slot"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* All upcoming slots summary */}
                <div className="mt-6 pt-6 border-t border-white/5">
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">All Upcoming Slots</p>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                      <span className="text-slate-400">{slots.filter(s => s.status === 'AVAILABLE').length} Available</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                      <span className="text-slate-400">{slots.filter(s => s.status === 'BOOKED').length} Booked</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── EDIT PROFILE MODAL ─── */}
      {showEditModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700/50 rounded-3xl w-full max-w-lg p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowEditModal(false)} className="absolute top-4 right-4 text-slate-500 hover:text-white z-10">✕</button>
            <h2 className="text-2xl font-bold text-white mb-1">Edit Profile</h2>
            <p className="text-sm text-slate-400 mb-6">Update your professional details</p>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">First Name</label>
                  <input
                    type="text"
                    value={editForm.first_name}
                    onChange={e => setEditForm({ ...editForm, first_name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-teal-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Last Name</label>
                  <input
                    type="text"
                    value={editForm.last_name}
                    onChange={e => setEditForm({ ...editForm, last_name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-teal-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Specialization</label>
                <select
                  value={editForm.specialty}
                  onChange={e => setEditForm({ ...editForm, specialty: e.target.value })}
                  className="w-full appearance-none bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-teal-500 transition-colors"
                >
                  <option value="">Select...</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="Dermatology">Dermatology</option>
                  <option value="General">General Practice</option>
                  <option value="Pediatrics">Pediatrics</option>
                  <option value="Orthopedics">Orthopedics</option>
                  <option value="Neurology">Neurology</option>
                  <option value="ENT">ENT</option>
                  <option value="Ophthalmology">Ophthalmology</option>
                  <option value="Psychiatry">Psychiatry</option>
                  <option value="Gynecology">Gynecology</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Primary Clinic</label>
                <select
                  value={editForm.clinic_id}
                  onChange={e => setEditForm({ ...editForm, clinic_id: e.target.value })}
                  className="w-full appearance-none bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-teal-500 transition-colors"
                  required
                >
                  <option value="">Select your clinic...</option>
                  {allClinics.map(c => <option key={c.clinic_id} value={c.clinic_id}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Professional Bio</label>
                <textarea
                  value={editForm.bio}
                  onChange={e => setEditForm({ ...editForm, bio: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-teal-500 h-24 transition-colors"
                  placeholder="Minimum 10 characters..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Consultation Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.consultation_fee}
                    onChange={e => setEditForm({ ...editForm, consultation_fee: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-teal-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Years of Experience</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.years_of_experience}
                    onChange={e => setEditForm({ ...editForm, years_of_experience: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-teal-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Patient Pre-Requirements</label>
                <input
                  type="text"
                  value={editForm.pre_requirements}
                  onChange={e => setEditForm({ ...editForm, pre_requirements: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:border-teal-500 transition-colors"
                  placeholder="E.g. Please fast for 12 hours prior..."
                />
              </div>

              <button
                onClick={handleSaveProfile}
                disabled={editSaving}
                className="w-full mt-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold py-3.5 rounded-xl hover:shadow-[0_0_20px_rgba(45,212,191,0.3)] transition-all disabled:opacity-50"
              >
                {editSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
