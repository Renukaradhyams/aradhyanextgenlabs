import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users, Calendar, DollarSign, TrendingUp, ArrowUpRight, ArrowDownRight,
  Activity, Clock, ChevronRight, Bell, Search, Settings, Eye, Stethoscope
} from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { mockDoctors } from "@/data/mockData";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";
import { api } from "@/lib/api";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { SkeletonDashboard, SkeletonStatCards, SkeletonTable } from "@/components/ui/SkeletonDashboard";
import { StaggerGrid, StaggerItem } from "@/components/animation/StaggerGrid";
import { AnimatedList } from "@/components/animation/AnimatedList";
import { AnimatedCounter } from "@/components/animation/AnimatedCounter";
import { InventoryAlerts } from "@/components/dashboard/InventoryAlerts";
import { AppointmentTrends } from "@/components/dashboard/AppointmentTrends";
import { MedicalAlertSentinel } from "@/components/ui/MedicalAlertSentinel";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [statsData, setStatsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem("adminAuthToken")) {
      navigate("/admin/login");
      return;
    }

    const fetchStats = async () => {
      try {
        const data = await api.getDashboardStats();
        setStatsData(data);
      } catch (err) {
        console.error("Failed to fetch dashboard stats:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, [navigate]);

  const [view, setView] = useState<"today" | "weekly">("today");

  if (isLoading || !statsData) {
    return (
      <AdminLayout title="Clinic Dashboard">
        <SkeletonDashboard />
      </AdminLayout>
    );
  }

  const { totalAppointments, todayAppointments, upcomingAppointments, totalPatients, recentPatients, cancelledAppointments } = statsData;
  const activeAppts = view === "today" ? (todayAppointments || []) : [...(todayAppointments || []), ...(upcomingAppointments || [])];

  const stats = [
    { title: "Total Appointment", value: totalAppointments || 0, change: "+12%", trend: "up", icon: Calendar, color: "text-blue-500", bg: "bg-blue-500/15" },
    { title: "Today's Schedule", value: Array.isArray(todayAppointments) ? todayAppointments.length : 0, change: "+5%", trend: "up", icon: Clock, color: "text-emerald-500", bg: "bg-emerald-500/15" },
    { title: "Active Patients", value: totalPatients || 0, change: "+8%", trend: "up", icon: Users, color: "text-violet-500", bg: "bg-violet-500/15" },
    { title: "Cancelled Cases", value: cancelledAppointments || 0, change: "-3%", trend: "down", icon: Activity, color: "text-rose-500", bg: "bg-rose-500/15" },
  ];

  return (
    <AdminLayout title="System Overview" subtitle="Real-time clinic analytics and operations">
      <div className="space-y-5">
        {/* Stats Grid - Hero Section */}
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Total Appointment", value: 6, change: "+12%", trend: "up", icon: Calendar, color: "text-blue-500", bg: "bg-blue-50" },
            { title: "Today's Schedule", value: 2, change: "+5%", trend: "up", icon: Clock, color: "text-emerald-500", bg: "bg-emerald-50" },
            { title: "Active Patients", value: 21, change: "+8%", trend: "up", icon: Users, color: "text-violet-500", bg: "bg-violet-50" },
            { title: "Cancelled Cases", value: 2, change: "-3%", trend: "down", icon: Activity, color: "text-rose-500", bg: "bg-rose-50" },
          ].map((stat) => (
            <StaggerItem key={stat.title}>
              <GlassCard className="hover-lift border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="flex items-center justify-between mb-3">
                  <motion.div 
                    className={`p-2.5 rounded-xl ${stat.bg} ${stat.color} shadow-inner`}
                    whileHover={{ rotate: 8, scale: 1.1 }}
                  >
                    <stat.icon className="w-5 h-5" />
                  </motion.div>
                  <div className={`flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${stat.trend === 'up' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                    {stat.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {stat.change}
                  </div>
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-2xl font-black text-foreground tracking-tight">
                    <AnimatedCounter value={stat.value} />
                  </h3>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/70">{stat.title}</p>
                </div>
              </GlassCard>
            </StaggerItem>
          ))}
        </StaggerGrid>

        {/* Bento Grid - Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Main Analytics Hub */}
          <div className="lg:col-span-8 space-y-5">
            <AppointmentTrends />
            
            {/* Recent Registrations Bento Tile */}
            <GlassCard delay={0.3} className="min-h-[400px] border-slate-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-black text-foreground tracking-tight">Recent Registrations</h3>
                  <p className="text-xs text-muted-foreground font-medium">Latest patients joined the clinic</p>
                </div>
                <Link to="/admin/patients">
                  <Button variant="ghost" size="sm" className="rounded-xl hover:bg-primary/5 text-primary text-xs font-bold group">
                    View All
                    <ChevronRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-0.5" />
                  </Button>
                </Link>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Array.isArray(recentPatients) && recentPatients.length > 0 ? (
                  recentPatients.slice(0, 4).map((patient: any) => (
                    <div 
                      key={patient.id}
                      onClick={() => navigate(`/admin/patients/${patient.id}`)}
                      className="flex items-center gap-3 p-3 rounded-2xl transition-all cursor-pointer group border border-slate-50 hover:border-primary/20 hover:bg-primary/[0.02] shadow-sm hover:shadow-md"
                    >
                      <motion.div 
                        className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center text-primary text-xs font-black shadow-inner"
                        whileHover={{ scale: 1.05 }}
                      >
                        {patient.name?.split(" ").map((n: string) => n[0]).join("") || "?"}
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-foreground truncate group-hover:text-primary transition-colors">{patient.name}</p>
                        <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5 font-medium">
                           <Calendar className="w-2.5 h-2.5 opacity-60" /> {patient.lastVisit || patient.registeredDate}
                        </p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-tighter ${
                        patient.status === "Active" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-slate-50 text-slate-400 border border-slate-100"
                      }`}>{patient.status}</span>
                    </div>
                  ))
                ) : (
                  <div className="md:col-span-2 text-center py-10 text-muted-foreground opacity-60 text-xs font-medium italic">No recent registrations</div>
                )}
              </div>
            </GlassCard>
          </div>

          {/* Side Bento Column */}
          <div className="lg:col-span-4 space-y-5">
            <InventoryAlerts />

            {/* Today's Schedule Mini Bento Tile */}
            <GlassCard delay={0.4} className="border-slate-100 shadow-sm bg-gradient-to-b from-white to-slate-50/50">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-black text-foreground tracking-tight">Today</h3>
                  <p className="text-xs text-muted-foreground font-medium">{activeAppts.length} appointments</p>
                </div>
                <div className="flex bg-slate-100/80 rounded-xl p-1 shadow-inner">
                  <button 
                    onClick={() => setView("today")}
                    className={`px-3 py-1 rounded-lg text-[10px] font-black tracking-wider transition-all ${view === "today" ? "bg-white text-primary shadow-sm" : "text-muted-foreground"}`}
                  >
                    DAY
                  </button>
                  <button 
                    onClick={() => setView("weekly")}
                    className={`px-3 py-1 rounded-lg text-[10px] font-black tracking-wider transition-all ${view === "weekly" ? "bg-white text-primary shadow-sm" : "text-muted-foreground"}`}
                  >
                    WEEK
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {(Array.isArray(activeAppts) ? activeAppts : []).length > 0 ? (
                  (Array.isArray(activeAppts) ? activeAppts : []).slice(0, 3).map((apt: any) => {
                    const treatColor = getColorForTreatment(apt.treatmentType);
                    const statColor = getStatusColor(apt.status);
                    return (
                      <div key={apt.id} className={`p-3.5 rounded-2xl border ${treatColor.border} ${treatColor.bg} group/item hover:shadow-lg transition-all duration-300 cursor-pointer relative overflow-hidden bg-white/40`}>
                        <div className="absolute top-0 right-0 w-16 h-16 bg-white/20 rounded-full -translate-y-8 translate-x-8 blur-2xl group-hover/item:bg-white/40 transition-colors" />
                        <div className="flex items-center justify-between mb-2.5 relative z-10">
                          <span className="text-[10px] font-black text-primary px-2 py-0.5 bg-white/80 rounded-lg shadow-sm border border-primary/5">
                            {apt.id} • {apt.timeSlot}
                          </span>
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest flex items-center gap-1.5 ${statColor.bg} ${statColor.text} border ${statColor.border || 'border-transparent'}`}>
                            <span className={`w-1 h-1 rounded-full ${statColor.dot}`} />
                            {apt.status}
                          </span>
                        </div>
                        <p className="text-sm font-black text-foreground mb-0.5 relative z-10">{apt.patientName}</p>
                        <div className="flex items-center gap-2 relative z-10">
                           <div className={`w-2 h-2 rounded-full ${treatColor.dot} shadow-sm`} />
                           <p className={`text-[10px] font-bold tracking-tight ${treatColor.text} opacity-80 uppercase`}>{apt.treatmentType}</p>
                        </div>
                        <div className="mt-3 pt-3 border-t border-primary/10 flex items-center justify-between opacity-0 group-hover/item:opacity-100 transition-opacity">
                           <Button 
                             size="sm" 
                             variant="ghost" 
                             className="h-7 text-[9px] font-black uppercase tracking-widest gap-1 rounded-lg text-primary hover:bg-primary/5"
                             onClick={(e) => {
                               e.stopPropagation();
                               navigate(`/admin/patients/${apt.patientId || apt.id}`);
                             }}
                           >
                              <Eye className="w-3 h-3" /> View Overview
                           </Button>
                           <span className="text-[9px] font-bold text-muted-foreground opacity-60 uppercase">{apt.patientPhone}</span>
                        </div>
                        <MedicalAlertSentinel isSentinel={apt.isSentinel} compact />
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-10 text-muted-foreground opacity-50 text-xs font-medium italic">No appointments</div>
                )}

                {activeAppts.length > 3 && (
                  <Link to="/admin/appointments" className="block text-center pt-2">
                    <span className="text-[10px] font-black text-primary/60 hover:text-primary transition-colors cursor-pointer uppercase tracking-widest">
                      + View {activeAppts.length - 3} more
                    </span>
                  </Link>
                )}
              </div>
            </GlassCard>
            
            {/* Quick Action Bento Tile */}
            <div className="grid grid-cols-2 gap-4">
               <motion.button 
                 whileHover={{ scale: 1.02 }}
                 whileTap={{ scale: 0.98 }}
                 onClick={() => navigate('/admin/doctors')}
                 className="p-4 rounded-[2rem] bg-indigo-50 border border-indigo-100 flex flex-col items-center justify-center gap-2 group hover:bg-indigo-100 transition-colors"
               >
                  <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-indigo-600 shadow-sm group-hover:shadow-md transition-shadow">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black text-indigo-700 uppercase tracking-widest">Doctors</span>
               </motion.button>
               <motion.button 
                 whileHover={{ scale: 1.02 }}
                 whileTap={{ scale: 0.98 }}
                 onClick={() => navigate('/admin/settings')}
                 className="p-4 rounded-[2rem] bg-slate-50 border border-slate-200 flex flex-col items-center justify-center gap-2 group hover:bg-slate-100 transition-colors"
               >
                  <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-slate-600 shadow-sm group-hover:shadow-md transition-shadow">
                    <Settings className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Settings</span>
               </motion.button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
