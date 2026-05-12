import { useState, useEffect } from "react";
import { Clock, Users, Activity, CheckCircle, ExternalLink, Maximize2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { getColorForTreatment } from "@/config/treatmentColors";

export default function LiveQueueTV() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  const fetchQueue = async () => {
    try {
      const data = await api.getLiveQueue();
      setAppointments(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      console.error("TV Queue: failed to fetch:", err);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 15000); // 15s refresh
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => {
      clearInterval(interval);
      clearInterval(timer);
    };
  }, []);

  const inProgress = (Array.isArray(appointments) ? appointments : []).filter((a) => ["In Progress", "In Treatment"].includes(a.status));
  const waiting = (Array.isArray(appointments) ? appointments : []).filter((a) => ["Waiting", "Scheduled", "scheduled"].includes(a.status)).slice(0, 5);

  return (
    <div className="min-h-screen bg-[#050510] text-white p-8 font-sans overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/30 rounded-full blur-[120px]" />
      </div>

      <header className="flex justify-between items-center mb-12 relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20">
            <span className="text-3xl">🦷</span>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
              SmileCare <span className="text-primary tracking-widest uppercase text-xs px-3 py-1 bg-primary/20 rounded-full border border-primary/30">Live Queue</span>
            </h1>
            <p className="text-muted-foreground text-sm font-medium tracking-wide">Patient Flow Monitor Board</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-4xl font-black tabular-nums tracking-tighter">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <p className="text-primary text-xs font-bold tracking-[0.2em] uppercase mt-1">
            {currentTime.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </header>

      <main className="grid grid-cols-12 gap-10 relative z-10">
        {/* Active Treatments Section */}
        <section className="col-span-12 lg:col-span-7">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_rgba(16,185,129,1)]" />
            <h2 className="text-sm font-black uppercase tracking-[0.3em] text-white/60">Current Treatments</h2>
          </div>
          
          <div className="grid gap-6">
            <AnimatePresence mode="popLayout">
              {inProgress.length > 0 ? (
                inProgress.map((apt, i) => (
                  <motion.div
                    key={apt.id}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 100, damping: 20 }}
                    className="group bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-[32px] p-8 flex items-center justify-between relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-primary shadow-[0_0_20px_rgba(59,130,246,0.6)]" />
                    <div className="flex items-center gap-8">
                      <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary via-blue-600 to-indigo-700 flex items-center justify-center text-3xl font-black text-white shadow-2xl">
                        {apt.patientName ? apt.patientName.split(" ").map((n: string) => n[0]).join("") : "?"}
                      </div>
                      <div>
                        <div className="text-4xl font-black mb-2 tracking-tight group-hover:text-primary transition-colors">{apt.patientName}</div>
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-2 text-primary font-bold tracking-widest text-sm uppercase px-4 py-1.5 bg-primary/10 rounded-full border border-primary/20">
                            {apt.treatmentType}
                          </span>
                          <span className="text-white/40 font-medium flex items-center gap-2">
                             <Activity className="w-4 h-4" /> Dr. {apt.doctorName}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right pr-4">
                      <div className="p-4 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 flex flex-col items-center justify-center min-w-[120px]">
                         <span className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-60">Status</span>
                         <span className="text-lg font-black uppercase tracking-widest flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            ACTIVE
                         </span>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="h-[200px] flex items-center justify-center border-2 border-dashed border-white/5 rounded-[32px] opacity-20">
                  <p className="font-black uppercase tracking-widest">Doctors are currently ready</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Up Next / Queue Section */}
        <section className="col-span-12 lg:col-span-5">
           <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-2 rounded-full bg-primary/60" />
            <h2 className="text-sm font-black uppercase tracking-[0.3em] text-white/60">Coming Up Next</h2>
          </div>

          <div className="bg-white/[0.02] backdrop-blur-md border border-white/5 rounded-[40px] p-6 lg:p-10 min-h-[500px]">
            <div className="space-y-6">
               <AnimatePresence mode="popLayout">
                 {waiting.length > 0 ? (
                   waiting.map((apt, i) => (
                    <motion.div
                      key={apt.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-center gap-6 p-5 rounded-3xl hover:bg-white/5 transition-all border border-transparent hover:border-white/5"
                    >
                      <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-xl font-bold border border-white/10 group-hover:border-primary/50 transition-colors">
                        {apt.patientName ? apt.patientName[0] : "?"}
                      </div>
                      <div className="flex-1">
                        <div className="text-2xl font-bold tracking-tight mb-1">{apt.patientName}</div>
                        <div className="flex items-center gap-3 text-sm text-white/40 font-medium">
                          <span>{apt.timeSlot}</span>
                          <span className="w-1 h-1 rounded-full bg-white/20" />
                          <span>{apt.treatmentType}</span>
                        </div>
                      </div>
                      <div className="text-right">
                         <div className="text-xs font-black uppercase tracking-tighter text-blue-400 opacity-60">Wait Est.</div>
                         <div className="text-lg font-black tracking-tighter">~{15 + (i * 10)} min</div>
                      </div>
                    </motion.div>
                   ))
                 ) : (
                   <div className="flex flex-col items-center justify-center py-20 opacity-20 text-center">
                     <Users className="w-16 h-16 mb-4" />
                     <p className="font-black uppercase tracking-widest text-sm">Waiting room empty</p>
                   </div>
                 )}
               </AnimatePresence>
            </div>

             {waiting.length > 0 && (
               <div className="mt-12 pt-8 border-t border-white/5">
                 <div className="flex items-center justify-between text-white/30 text-[10px] font-black uppercase tracking-[0.2em]">
                    <span>Total Waiting: {appointments.length - inProgress.length}</span>
                    <span className="flex items-center gap-2">Next available doctor in 8 min</span>
                 </div>
               </div>
             )}
          </div>
        </section>
      </main>

      <footer className="absolute bottom-8 left-8 right-8 flex justify-between items-center text-[10px] font-black uppercase tracking-[0.4em] text-white/20 relative z-10">
        <div className="flex items-center gap-8">
           <span className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-primary" /> Multi-station Sync Active</span>
           <span className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-primary" /> Auto-Refresh ON</span>
        </div>
        <div className="flex items-center gap-1.5 opacity-60">
           <Maximize2 className="w-3 h-3" /> Press F11 for Fullscreen Mode
        </div>
      </footer>
    </div>
  );
}
