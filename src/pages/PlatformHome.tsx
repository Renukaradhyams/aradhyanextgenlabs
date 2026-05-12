import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowRight, MapPin, Phone, Star, Users, Calendar, Stethoscope, Sparkles, Building2, Search, ChevronDown, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllClinics } from "@/data/clinics";
import { api } from "@/lib/api";

const TREATMENTS = ["General Dentistry", "Root Canal", "Dental Implants", "Braces & Aligners", "Cosmetic Dentistry", "Teeth Whitening", "Pediatric Dentistry"];

export default function PlatformHome() {
  const clinics = getAllClinics();
  const [searchDate, setSearchDate] = useState("");
  const [searchTime, setSearchTime] = useState("");
  const [searchTreatment, setSearchTreatment] = useState("");
  const [searchResults, setSearchResults] = useState<any>(null);
  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchDate) return;
    setSearching(true);
    try {
      const res = await api.getSmartSlots({ date: searchDate, timePreference: searchTime, treatment: searchTreatment });
      setSearchResults(res);
    } catch {
      setSearchResults({ results: [] });
    } finally {
      setSearching(false);
    }
  };

  const totalStats = clinics.reduce((acc, c) => ({
    patients: acc.patients + parseInt(c.stats.patients.replace(/\D/g, "")),
    specialists: acc.specialists + parseInt(c.stats.specialists.replace(/\D/g, "")),
  }), { patients: 0, specialists: 0 });

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100">
      {/* ── NAV ─────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-md group-hover:shadow-lg transition-all">
              <span className="text-white font-black text-lg">A</span>
            </div>
            <div>
              <p className="font-black text-slate-900 text-sm leading-none tracking-tight">Aradhya NextGen Labs</p>
              <p className="text-[10px] text-slate-500 font-medium">Multi-Clinic Dental Platform</p>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/super-admin/login">
              <Button variant="ghost" size="sm" className="text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg">
                Super Admin
              </Button>
            </Link>
            <a href="#clinics">
              <Button size="sm" className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium shadow-md transition-all">
                View Clinics
              </Button>
            </a>
          </div>
        </div>
      </nav>

      {/* ── HERO ────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-white">
        {/* Background grids and shapes */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-60" />
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[800px] h-[600px] bg-blue-50 rounded-full blur-[100px] opacity-80" />
        <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] bg-indigo-50 rounded-full blur-[100px] opacity-80" />

        <div className="relative max-w-7xl mx-auto px-6 py-24 lg:py-32 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold uppercase tracking-widest mb-8 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" /> India's Premier Dental Network
            </span>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-slate-900 leading-[1.1] mb-6 tracking-tight">
              One Platform.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                World-Class Clinics.
              </span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 max-w-xl mb-10 leading-relaxed font-medium">
              Aradhya NextGen Labs connects {clinics.length} premium dental clinics under one unified digital ecosystem. Experience seamless booking, unified records, and expert care.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <a href="#smart-finder">
                <Button size="lg" className="w-full sm:w-auto rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 border-0 text-white px-8 py-6 text-base font-bold shadow-xl shadow-blue-600/20 transition-all hover:-translate-y-1">
                  <Search className="mr-2 h-5 w-5" /> Find Available Slots
                </Button>
              </a>
              <a href="#clinics">
                <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-2xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50 px-8 py-6 text-base font-bold shadow-sm transition-all">
                  Browse Clinics <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </a>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap items-center gap-6 sm:gap-10 pt-8 border-t border-slate-100">
              {[
                { val: `${clinics.length}`, label: "Locations", icon: Building2 },
                { val: `${totalStats.specialists}+`, label: "Specialists", icon: Stethoscope },
                { val: `${totalStats.patients}+`, label: "Happy Patients", icon: Users },
                { val: "4.9/5", label: "Patient Rating", icon: Star },
              ].map((s) => (
                <div key={s.label} className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-slate-900">
                    <s.icon className="h-5 w-5 text-blue-600" />
                    <span className="text-2xl font-black">{s.val}</span>
                  </div>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{s.label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right side abstract illustration/cards */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="relative hidden lg:block h-[600px]">
            {clinics.map((c, i) => (
              <motion.div key={c.clinicId} 
                animate={{ y: [0, -15, 0] }} 
                transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.5 }}
                className={`absolute p-6 rounded-3xl bg-white shadow-2xl shadow-slate-200/50 border border-slate-100 w-[320px] ${i === 0 ? 'top-10 right-0 z-20' : 'bottom-20 left-0 z-10'}`}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-14 w-14 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-md" style={{ background: `linear-gradient(135deg, ${c.colors.primaryHex}, ${c.colors.accentHex})` }}>
                    {c.logoLetter}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{c.shortName}</h3>
                    <p className="text-xs text-slate-500 font-medium">{c.city}</p>
                  </div>
                </div>
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Next Available Slot</span>
                    <span className="font-semibold text-green-600">Today, 2:30 PM</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Specialists</span>
                    <span className="font-semibold text-slate-900">{c.doctors.length} Doctors</span>
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {c.doctors.slice(0, 3).map(d => <img key={d.id} src={d.image} className="w-8 h-8 rounded-full border-2 border-white object-cover" alt="" />)}
                  </div>
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">Open Now</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── SMART APPOINTMENT FINDER ─────────────────────────── */}
      <section id="smart-finder" className="py-24 bg-slate-50 relative border-y border-slate-200">
        <div className="max-w-5xl mx-auto px-6 relative z-10">
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-widest mb-4 shadow-sm">
              Smart Booking Engine
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4 tracking-tight">
              Find Available Slots <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Instantly</span>
            </h2>
            <p className="text-slate-600 font-medium max-w-xl mx-auto text-lg">Our AI checks availability across all clinics and suggests the nearest open slots based on your preferences.</p>
          </div>

          {/* Search form */}
          <div className="rounded-3xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
              <div>
                <label className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-2 block">Preferred Date *</label>
                <input type="date" value={searchDate} onChange={(e) => setSearchDate(e.target.value)} min={new Date().toISOString().split('T')[0]}
                  className="w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-medium text-sm shadow-inner" />
              </div>
              <div>
                <label className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-2 block">Preferred Time</label>
                <input type="time" value={searchTime} onChange={(e) => setSearchTime(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-medium text-sm shadow-inner" />
              </div>
              <div>
                <label className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-2 block">Treatment Type</label>
                <select value={searchTreatment} onChange={(e) => setSearchTreatment(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all font-medium text-sm shadow-inner">
                  <option value="">Any Treatment</option>
                  {TREATMENTS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="flex items-end">
                <Button onClick={handleSearch} disabled={searching || !searchDate}
                  className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-md transition-all disabled:opacity-50">
                  {searching ? "Searching..." : <><Search className="mr-2 h-4 w-4" />Search Slots</>}
                </Button>
              </div>
            </div>

            {/* Results */}
            {searchResults && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="border-t border-slate-100 pt-6 mt-6">
                {searchResults.results?.length === 0 ? (
                  <div className="text-center py-8 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-slate-500 font-medium">No available slots found for this date. Try selecting a different date.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-4">
                      {searchResults.totalAvailable} slots available across {searchResults.results?.length} doctor(s)
                    </p>
                    {searchResults.results?.map((r: any, idx: number) => (
                      <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-wider">{r.clinicShortName}</span>
                            <span className="text-slate-900 font-bold">{r.doctorName}</span>
                          </div>
                          <p className="text-slate-500 text-sm font-medium mb-3">{r.specialization} • {r.clinicAddress}</p>
                          <div className="flex flex-wrap gap-2">
                            {r.availableSlots?.map((slot: string) => (
                              <span key={slot} className="px-3 py-1 rounded-lg bg-green-50 border border-green-200 text-green-700 text-xs font-bold">{slot}</span>
                            ))}
                          </div>
                        </div>
                        <Link to={`/clinics/${r.clinicId}/appointment`} className="flex-shrink-0 w-full sm:w-auto mt-4 sm:mt-0">
                          <Button className="w-full sm:w-auto rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md">
                            Book Now <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* ── CLINIC CARDS ────────────────────────────────────── */}
      <section id="clinics" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-widest mb-4">Our Clinics</span>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4 tracking-tight">Choose Your Location</h2>
            <p className="text-slate-600 font-medium max-w-xl mx-auto text-lg">Premium dental clinics sharing the same high standards of care and expertise.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            {clinics.map((clinic, i) => (
              <motion.div key={clinic.clinicId} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="group relative rounded-[2rem] overflow-hidden border border-slate-200 bg-white shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-slate-300/50 transition-all duration-300 flex flex-col">
                
                {/* Header Area */}
                <div className="relative h-32 px-8 pt-8 flex items-start justify-between" style={{ background: `linear-gradient(to right, ${clinic.colors.primaryHex}15, ${clinic.colors.accentHex}10)` }}>
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-2xl flex items-center justify-center text-white font-black text-3xl shadow-lg" style={{ background: `linear-gradient(135deg, ${clinic.colors.primaryHex}, ${clinic.colors.accentHex})` }}>
                      {clinic.logoLetter}
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 tracking-tight">{clinic.shortName}</h3>
                      <p className="text-slate-500 font-semibold text-sm">{clinic.specialty}</p>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="px-8 pb-8 flex-1 flex flex-col">
                  <p className="text-slate-600 text-sm mb-6 leading-relaxed font-medium">{clinic.description}</p>

                  <div className="space-y-4 mb-8 text-sm font-medium text-slate-600 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 mt-0.5 flex-shrink-0 text-blue-600" />
                      <span className="leading-snug">{clinic.address}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-5 w-5 flex-shrink-0 text-blue-600" />
                      <span>{clinic.phone}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 flex-shrink-0 text-blue-600" />
                      <span>{clinic.workingDays} • {clinic.workingHours}</span>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-col sm:flex-row gap-3">
                    <Link to={`/clinics/${clinic.clinicId}`} className="flex-1">
                      <Button className="w-full rounded-xl py-6 font-bold shadow-md hover:shadow-lg transition-all" style={{ background: `linear-gradient(135deg, ${clinic.colors.primaryHex}, ${clinic.colors.accentHex})`, border: 0, color: 'white' }}>
                        Visit Clinic Portal <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                    <Link to={`/clinics/${clinic.clinicId}/appointment`} className="flex-1 sm:flex-none">
                      <Button variant="outline" className="w-full rounded-xl py-6 font-bold border-slate-200 text-slate-700 hover:bg-slate-50">Book</Button>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT PLATFORM ──────────────────────────────────── */}
      <section className="py-24 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="inline-block px-4 py-1.5 rounded-full bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-widest mb-4 shadow-sm">About The Network</span>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">The Future of <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Dental Care</span></h2>
              <p className="text-slate-600 text-lg font-medium leading-relaxed mb-8">Aradhya NextGen Labs is a modern dental network unifying premium clinics under one intelligent digital infrastructure. Each clinic retains independence with expert doctors, while benefiting from shared, state-of-the-art technology.</p>
              
              <div className="space-y-4">
                {[
                  "Secure, isolated patient records per clinic", 
                  "AI-powered cross-clinic appointment booking", 
                  "Centralized analytics for platform administrators", 
                  "Built to strict NABH quality standards"
                ].map((item) => (
                  <div key={item} className="flex items-center gap-4 p-4 rounded-xl bg-white border border-slate-100 shadow-sm">
                    <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    </div>
                    <span className="text-slate-700 font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:gap-6">
              {[
                { icon: Building2, title: "Multi-Clinic", desc: "Unified platform" },
                { icon: Stethoscope, title: "Expert Teams", desc: "Dedicated doctors" },
                { icon: Calendar, title: "Smart Booking", desc: "Real-time slots" },
                { icon: Star, title: "Premium Quality", desc: "Top-tier standards" },
              ].map((item) => (
                <div key={item.title} className="p-6 md:p-8 rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-200/50 hover:-translate-y-1 transition-transform">
                  <div className="h-14 w-14 rounded-2xl bg-blue-50 flex items-center justify-center mb-6">
                    <item.icon className="h-7 w-7 text-blue-600" />
                  </div>
                  <h3 className="font-black text-slate-900 text-xl mb-2">{item.title}</h3>
                  <p className="text-slate-500 font-medium">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────── */}
      <footer className="bg-white border-t border-slate-200 py-12 text-slate-600 text-sm font-medium">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-slate-900 flex items-center justify-center shadow-md">
              <span className="text-white font-black text-lg">A</span>
            </div>
            <span className="font-bold text-slate-900 text-base">Aradhya NextGen Labs</span>
          </div>
          <p>© {new Date().getFullYear()} Aradhya NextGen Labs. All rights reserved.</p>
          <div className="flex flex-wrap justify-center items-center gap-6 font-semibold">
            <Link to="/super-admin/login" className="text-slate-500 hover:text-slate-900 transition-colors">Super Admin</Link>
            {clinics.map((c) => (
              <Link key={c.clinicId} to={`/clinics/${c.clinicId}`} className="text-blue-600 hover:text-blue-800 transition-colors">{c.shortName} Portal</Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
