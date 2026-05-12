import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Calendar, ClipboardCheck, Clock, ArrowRight, Activity, Bell, Settings, ChevronRight, Eye } from "lucide-react";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Badge } from "@/components/ui/badge";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useState } from "react";
import { AnimatedList } from "@/components/animation/AnimatedList";
import { AnimatedCounter } from "@/components/animation/AnimatedCounter";
import { SkeletonDashboard } from "@/components/ui/SkeletonDashboard";
import { MedicalAlertSentinel } from "@/components/ui/MedicalAlertSentinel";

import { StaggerGrid, StaggerItem } from "@/components/animation/StaggerGrid";

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const auth = JSON.parse(localStorage.getItem("doctorAuth") || '{}');
  const doctorId = auth.id;

  const fetchStats = async () => {
    if (!doctorId) return;
    try {
      const resp = await api.getDoctorStats(doctorId);
      setData(resp);
    } catch (err) {
      console.error("Doctor Dashboard: failed to fetch stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("doctorAuthToken")) navigate("/doctor/login");
    fetchStats();
  }, [navigate]);

  const doctor = auth;
  const myPatients = Array.isArray(data?.patients) ? data.patients : [];
  const todayAppts = Array.isArray(data?.appointments) ? data.appointments : [];
  const weeklyAppts = Array.isArray(data?.upcomingAppointments) ? data.upcomingAppointments : [];
  
  const [view, setView] = useState<"today" | "weekly">("today");
  const activeAppts = view === "today" ? todayAppts : [...todayAppts, ...weeklyAppts];
  const activeCases = data?.stats?.activeCases || 0;

  const stats = [
    { title: "My Patients", value: data?.stats?.totalPatients || 0, icon: Users, color: "text-blue-500", bg: "bg-blue-500/15" },
    { title: "Today's Appts", value: todayAppts.length, icon: Calendar, color: "text-emerald-500", bg: "bg-emerald-500/15" },
    { title: "Active Cases", value: activeCases, icon: ClipboardCheck, color: "text-violet-500", bg: "bg-violet-500/15" },
    { title: "Avg. Visit", value: "30 min", icon: Clock, color: "text-rose-500", bg: "bg-rose-500/15" },
  ];

  if (loading || !data) {
    return (
      <DoctorLayout title="Loading Dashboard...">
        <SkeletonDashboard />
      </DoctorLayout>
    );
  }

  return (
    <DoctorLayout title={`Welcome back, ${doctor.name}`} subtitle={`${doctor.specialization} — Gouravi Dental Clinic`}>
      <div className="space-y-8">
        {/* Stats Grid */}
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <StaggerItem key={stat.title}>
              <GlassCard className="hover-lift">
                <div className="flex items-center justify-between mb-4">
                  <motion.div 
                    className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}
                    whileHover={{ rotate: 8, scale: 1.15 }}
                    transition={{ type: "spring", stiffness: 400, damping: 15 }}
                  >
                    <stat.icon className="w-5 h-5" />
                  </motion.div>
                  <div className="p-1.5 rounded-lg bg-success/10 text-success text-[10px] font-bold">
                    +12.5%
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="text-3xl font-extrabold text-foreground tracking-tight">
                    {typeof stat.value === "number" ? <AnimatedCounter value={stat.value} /> : stat.value}
                  </h3>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                </div>
              </GlassCard>
            </StaggerItem>
          ))}
        </StaggerGrid>

        {/* Main Content */}
        <div className="grid lg:grid-cols-[1fr_1.5fr] gap-8">
          {/* Upcoming Schedule */}
          <GlassCard delay={0.4}>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-foreground">
                  {view === "today" ? "Today's Schedule" : "Upcoming (7 Days)"}
                </h3>
                <p className="text-sm text-muted-foreground">{(Array.isArray(activeAppts) ? activeAppts : []).length} appointments scheduled</p>
              </div>
              <div className="flex bg-muted rounded-xl p-1">
                <button 
                  onClick={() => setView("today")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${view === "today" ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                >
                  Day
                </button>
                <button 
                  onClick={() => setView("weekly")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${view === "weekly" ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                >
                  Week
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {(Array.isArray(activeAppts) ? activeAppts : []).length > 0 ? (
                <AnimatedList
                  items={(Array.isArray(activeAppts) ? activeAppts : []).slice(0, 4)}
                  getKey={(apt: any) => apt.id}
                  renderItem={(apt: any) => {
                    const treatColor = getColorForTreatment(apt.treatmentType);
                    const statColor = getStatusColor(apt.status);
                    return (
                      <div className={`p-4 rounded-2xl border ${treatColor.border} ${treatColor.bg} hover:shadow-md transition-all cursor-pointer group`}>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-black text-primary px-2.5 py-1 bg-white/60 dark:bg-black/20 rounded-lg shadow-sm">
                            {apt.timeSlot} {view === "weekly" && <span className="ml-2 font-medium opacity-60">| {apt.date}</span>}
                          </span>
                          <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest flex items-center gap-1.5 ${statColor.bg} ${statColor.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${statColor.dot}`} />
                            {apt.status}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[9px] font-black text-primary px-1.5 py-0.5 bg-primary/5 rounded border border-primary/10 tracking-widest uppercase">
                                {apt.id}
                              </span>
                              <p className="text-sm font-bold text-foreground">{apt.patientName}</p>
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <div className={`w-2 h-2 rounded-full ${treatColor.dot}`} />
                              <p className={`text-[10px] font-bold tracking-tight ${treatColor.text} opacity-80 uppercase`}>{apt.treatmentType}</p>
                            </div>
                            <MedicalAlertSentinel isSentinel={apt.isSentinel} compact />
                            <div className="mt-2 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                               <Button 
                                 size="sm" 
                                 variant="ghost" 
                                 className="h-6 text-[8px] font-black uppercase tracking-[0.1em] gap-1 rounded-md p-1"
                                 onClick={(e) => {
                                   e.stopPropagation();
                                   navigate(`/doctor/patients/${apt.patientId || apt.id}`);
                                 }}
                               >
                                  <Eye className="w-3 h-3" /> Journey Overview
                               </Button>
                            </div>
                          </div>
                          <motion.div 
                            className="w-8 h-8 rounded-full bg-white/50 flex items-center justify-center text-primary opacity-0 group-hover:opacity-100 transition-opacity"
                            whileHover={{ scale: 1.1 }}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </motion.div>
                        </div>
                      </div>
                    );
                  }}
                />
              ) : (
                <div className="text-center py-16">
                  <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">No appointments {view === "today" ? "today" : "this week"}</p>
                </div>
              )}
            </div>
          </GlassCard>

          {/* Patient Directory Mini */}
          <GlassCard delay={0.5} className="min-h-[500px]">
             <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-foreground">My Patient Portfolio</h3>
                <p className="text-sm text-muted-foreground">Manage and track your assigned patients</p>
              </div>
              <Link to="/doctor/patients">
                <Button variant="outline" size="sm" className="rounded-xl hover:bg-primary/5 border-primary/20 group">
                  View All Patients
                  <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
            </div>

            <div>
              {myPatients.length > 0 ? (
                <AnimatedList
                  items={myPatients.slice(0, 6)}
                  getKey={(patient: any) => patient.id}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4 space-y-0"
                  renderItem={(patient: any) => (
                    <Link 
                      to={`/doctor/patient/${patient.id}/timeline`}
                      className="p-4 rounded-3xl border border-border/50 hover:border-primary/30 hover:bg-primary/5 hover:shadow-soft transition-all cursor-pointer group flex items-center gap-4 h-full"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-sm font-black shadow-lg group-hover:scale-105 transition-transform shrink-0">
                        {patient.name?.split(" ").map((n: string) => n[0]).join("") || "?"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-foreground truncate">{patient.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{patient.age}Y • {patient.gender}</p>
                        <div className="flex items-center gap-2 mt-2">
                           <Badge variant="secondary" className={`rounded-full text-[9px] px-2 py-0 border-0 flex w-fit items-center gap-1 uppercase font-black tracking-wider ${
                             patient.status === "Active" ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20" : "bg-muted text-muted-foreground"
                           }`}>{patient.status}</Badge>
                           <span className="text-[8px] font-black uppercase text-primary opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">View Timeline</span>
                        </div>
                      </div>
                    </Link>
                  )}
                />
              ) : (
                <div className="text-center py-12 text-muted-foreground">No assigned patients</div>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </DoctorLayout>
  );
}
