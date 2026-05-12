import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CalendarDays, Clock, User, LogOut, FileText, History, X, 
  Calendar, CheckCircle, XCircle, RefreshCw, 
  Activity, Shield, HeartPulse, ChevronRight, LayoutDashboard, Search, Stethoscope
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SEOHead } from "@/components/SEOHead";
import { useToast } from "@/hooks/use-toast";
import { GlassCard } from "@/components/ui/GlassCard";
import { api } from "@/lib/api";

const statusColors: Record<string, string> = {
  Scheduled: "bg-primary/10 text-primary border-primary/20",
  Confirmed: "bg-primary/10 text-primary border-primary/20",
  Completed: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  Rescheduled: "bg-warning/10 text-warning border-warning/20",
};

export default function PatientDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"upcoming" | "history" | "medical">("upcoming");
  const [appointments, setAppointments] = useState<any[]>([]);
  const [medicalHistory, setMedicalHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [auth, setAuth] = useState<any>(null);

  useEffect(() => {
    const storedAuth = localStorage.getItem("patientAuth");
    if (!storedAuth) {
      navigate("/patient/login");
      return;
    }
    const parsedAuth = JSON.parse(storedAuth);
    setAuth(parsedAuth);

    const fetchData = async () => {
      try {
        setIsLoading(true);
        // Assuming the auth object has the patient ID
        const patientId = parsedAuth.id || "p1"; 
        const [appts, history] = await Promise.all([
          api.getAppointments(), // Ideally filter by patientId on backend
          api.getPatientMedicalHistory(patientId)
        ]);
        
        // Filter locally for demo if backend doesn't filter
        const myAppts = (Array.isArray(appts) ? appts : []).filter((a: any) => a.patientId === patientId || a.patientPhone === parsedAuth.phone);
        setAppointments(myAppts);
        setMedicalHistory(history);
      } catch (err) {
        console.error("Dashboard data fetch failed:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("patientAuth");
    navigate("/patient/login");
  };

  const upcoming = (Array.isArray(appointments) ? appointments : []).filter((a) => a.status === "Scheduled" || a.status === "Confirmed");
  const history = (Array.isArray(appointments) ? appointments : []).filter((a) => a.status === "Completed" || a.status === "cancelled");

  const stats = [
    { label: "Upcoming", value: upcoming.length, icon: CalendarDays, color: "text-primary", bg: "bg-primary/15" },
    { label: "Completed", value: (Array.isArray(history) ? history : []).filter(a => a.status === 'Completed').length, icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-500/15" },
    { label: "Health Records", value: (Array.isArray(medicalHistory) ? medicalHistory : []).length, icon: HeartPulse, color: "text-rose-500", bg: "bg-rose-500/15" },
    { label: "Total Visits", value: appointments.length, icon: Activity, color: "text-violet-500", bg: "bg-violet-500/15" },
  ];

  return (
    <div className="min-h-screen bg-background selection:bg-primary/20">
      <SEOHead title="Patient Dashboard | SmileCare" description="Access your dental records and manage appointments" />

      {/* Modern Header */}
      <header className="sticky top-0 z-50 bg-background/60 backdrop-blur-xl border-b border-border/50">
        <div className="container-custom flex h-20 items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-black shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">S</div>
            <div>
               <span className="font-black text-xl tracking-tight text-foreground block leading-none">SmileCare</span>
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary opacity-80">Patient Portal</span>
            </div>
          </Link>
          
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-3 px-4 py-2 rounded-2xl bg-muted/50 border border-border/50">
               <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                  <User className="h-4 w-4" />
               </div>
               <div className="text-left">
                  <p className="text-xs font-black text-foreground leading-none">{auth?.name}</p>
                  <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mt-0.5">Verified Patient</p>
               </div>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} className="rounded-2xl hover:bg-destructive/10 hover:text-destructive transition-colors border border-transparent hover:border-destructive/20">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container-custom py-12">
        {/* Welcome Hero */}
        <div className="mb-12 relative">
           <div className="absolute -left-20 -top-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl opacity-50" />
           <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="relative z-10">
              <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 font-black uppercase tracking-widest px-4 py-1 rounded-full">Dashboard Overview</Badge>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-tight">
                Welcome Back, <span className="text-primary italic">{auth?.name?.split(" ")[0]}</span>
              </h1>
              <p className="text-muted-foreground mt-3 text-lg font-medium max-w-2xl">
                Your oral health journey is our priority. Monitor your treatments and upcoming visits in real-time.
              </p>
           </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, i) => (
            <GlassCard key={stat.label} delay={i * 0.1} className="hover-lift">
              <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4 shadow-sm`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <p className="text-3xl font-black text-foreground tracking-tighter">{isLoading ? "..." : stat.value}</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-1">{stat.label}</p>
            </GlassCard>
          ))}
        </div>

        {/* Dynamic Navigation */}
        <div className="flex flex-col xl:flex-row gap-10">
           {/* Sidebar Component */}
           <div className="xl:w-80 flex-shrink-0 space-y-6">
              <GlassCard className="p-3 border-transparent bg-muted/30">
                 <div className="space-y-1">
                    {[
                      { id: "upcoming", label: "Upcoming visits", icon: CalendarDays },
                      { id: "medical", label: "Medical records", icon: Shield },
                      { id: "history", label: "Visit history", icon: History },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all font-black text-[11px] uppercase tracking-widest ${
                          activeTab === tab.id 
                          ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                          : "hover:bg-background/50 text-muted-foreground"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                           <tab.icon className="h-4 w-4" />
                           {tab.label}
                        </div>
                        <ChevronRight className={`h-4 w-4 transition-transform ${activeTab === tab.id ? "rotate-90" : ""}`} />
                      </button>
                    ))}
                 </div>
              </GlassCard>

              <Link to="/appointment" className="block">
                <Button className="w-full h-16 rounded-2xl bg-gradient-to-r from-primary to-accent border-0 font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:shadow-2xl hover:scale-[1.02] active:scale-95 transition-all">
                  <Calendar className="h-5 w-5 mr-3" /> Book Appointment
                </Button>
              </Link>
           </div>

           {/* Content Area */}
           <div className="flex-1">
              <AnimatePresence mode="wait">
                 <motion.div
                   key={activeTab}
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   exit={{ opacity: 0, y: -10 }}
                   className="space-y-6"
                 >
                    {activeTab === 'medical' ? (
                      <div className="space-y-4">
                         <div className="flex items-center justify-between mb-2">
                            <h2 className="text-xl font-black text-foreground uppercase tracking-tight">Clinical Records</h2>
                            <Badge variant="outline" className="rounded-full px-3">{medicalHistory.length} Entries</Badge>
                         </div>
                         {medicalHistory.length === 0 ? (
                           <GlassCard className="py-20 text-center">
                              <HeartPulse className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-20" />
                              <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">No clinical alerts recorded</p>
                           </GlassCard>
                         ) : (
                           medicalHistory.map((record, i) => (
                             <GlassCard key={i} delay={i * 0.05} className="p-6 border-l-4 border-l-rose-500">
                                <div className="flex justify-between items-start mb-2">
                                   <h4 className="font-black text-foreground uppercase tracking-tight">{record.condition}</h4>
                                   <span className="text-[10px] font-black text-muted-foreground">{record.date}</span>
                                </div>
                                <p className="text-sm text-muted-foreground font-medium">{record.notes}</p>
                             </GlassCard>
                           ))
                         )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="text-xl font-black text-foreground uppercase tracking-tight">
                               {activeTab === 'upcoming' ? 'Queue Status' : 'Past Consultations'}
                            </h2>
                            <Badge variant="outline" className="rounded-full px-3">
                               {activeTab === 'upcoming' ? upcoming.length : history.length} Items
                            </Badge>
                         </div>

                        {(activeTab === 'upcoming' ? upcoming : history).length === 0 ? (
                          <GlassCard className="py-20 text-center">
                             <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-20" />
                             <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">No data available</p>
                          </GlassCard>
                        ) : (
                          (activeTab === 'upcoming' ? upcoming : history).map((apt, i) => (
                            <GlassCard key={apt.id} delay={i * 0.05} className="group hover-lift">
                               <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                  <div className="flex items-start gap-5">
                                     <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                                        <Stethoscope className="h-7 w-7" />
                                     </div>
                                     <div>
                                        <div className="flex items-center gap-3 mb-1">
                                           <h3 className="text-lg font-black text-foreground tracking-tight uppercase">{apt.treatmentType}</h3>
                                           <Badge className={`${statusColors[apt.status] || 'bg-muted'} rounded-full text-[9px] font-black uppercase tracking-widest px-3 py-0.5 border-0`}>
                                              {apt.status}
                                           </Badge>
                                        </div>
                                        <p className="text-sm font-bold text-muted-foreground">Dr. {apt.doctorName}</p>
                                        <div className="flex items-center gap-4 mt-3 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                                           <span className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-primary" /> {apt.date}</span>
                                           <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-primary" /> {apt.timeSlot}</span>
                                        </div>
                                     </div>
                                  </div>
                                  <div className="flex items-center gap-3">
                                     {apt.status === "Scheduled" && (
                                       <Button variant="ghost" className="h-12 w-12 rounded-2xl text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/20 transition-all">
                                          <XCircle className="h-5 w-5" />
                                       </Button>
                                     )}
                                     <Button variant="outline" className="h-12 px-6 rounded-2xl font-black text-[10px] uppercase tracking-widest border-border/50 hover:bg-muted/50">
                                        View Details
                                     </Button>
                                  </div>
                               </div>
                            </GlassCard>
                          ))
                        )}
                      </div>
                    )}
                 </motion.div>
              </AnimatePresence>
           </div>
        </div>
      </main>
    </div>
  );
}
