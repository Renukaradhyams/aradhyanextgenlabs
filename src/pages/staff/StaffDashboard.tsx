import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { UserPlus, Calendar, Clock, CheckCircle, ArrowRight, Users, Activity, Bell, Settings, ChevronRight, Search } from "lucide-react";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { mockPatients } from "@/data/mockData";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { AnimatedList } from "@/components/animation/AnimatedList";
import { AnimatedCounter } from "@/components/animation/AnimatedCounter";
import { SkeletonDashboard } from "@/components/ui/SkeletonDashboard";
import { StaggerGrid, StaggerItem } from "@/components/animation/StaggerGrid";
import { MessageModal } from "@/components/staff/MessageModal";
import { MessageSquare } from "lucide-react";

export default function StaffDashboard() {
  const navigate = useNavigate();
  const [statsData, setStatsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"today" | "weekly">("today");

  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);

  const fetchStats = async () => {
    try {
      const data = await api.getStaffStats();
      setStatsData(data);
    } catch (err) {
      console.error("Staff: failed to fetch stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    if (!localStorage.getItem("staffAuthToken")) navigate("/staff/login");
    fetchStats();
  }, [navigate]);

  const todayAppts = Array.isArray(statsData?.todayAppointments) ? statsData.todayAppointments : [];
  const weeklyAppts = Array.isArray(statsData?.upcomingAppointments) ? statsData.upcomingAppointments : [];
  const activeAppts = view === "today" ? todayAppts : [...todayAppts, ...weeklyAppts];
  
  const waitingCount = statsData?.stats?.waiting || 0;
  const inProgressCount = statsData?.stats?.inProgress || 0;
  const completedCount = statsData?.stats?.completed || 0;

  const quickActions = [
    { label: "New Patient", description: "Registration", href: "/staff/add-patient", icon: UserPlus, color: "text-primary", bg: "bg-primary/10" },
    { label: "Book Slot", description: "Scheduling", href: "/staff/appointments", icon: Calendar, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Live Queue", description: "Real-time", href: "/staff/status", icon: Activity, color: "text-violet-500", bg: "bg-violet-500/10" },
    { label: "Broadcast", description: "Alert Teams", onClick: () => setIsMessageModalOpen(true), icon: MessageSquare, color: "text-rose-500", bg: "bg-rose-500/10" },
  ];

  const stats = [
    { title: "Today's Schedule", value: todayAppts.length, icon: Calendar, color: "text-blue-500", bg: "bg-blue-500/15" },
    { title: "Waiting Room", value: waitingCount, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/15" },
    { title: "In Treatment", value: inProgressCount, icon: Activity, color: "text-violet-500", bg: "bg-violet-500/15" },
    { title: "Fulfillment", value: completedCount, icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-500/15" },
  ];

  return (
    <StaffLayout title="Clinic Operations" subtitle="Reception desk and patient management flow">
      <div className="space-y-8">
        {/* Quick Actions Grid */}
        <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action) => (
            <StaggerItem key={action.label}>
              {action.href ? (
                <Link to={action.href}>
                  <GlassCard className="hover-lift border-primary/5 hover:border-primary/20 p-5 group">
                    <motion.div 
                      className={`w-12 h-12 rounded-2xl ${action.bg} ${action.color} flex items-center justify-center mb-4 shadow-sm`}
                      whileHover={{ rotate: 8, scale: 1.15 }}
                      transition={{ type: "spring", stiffness: 400, damping: 15 }}
                    >
                      <action.icon className="w-6 h-6" />
                    </motion.div>
                    <h4 className="text-base font-black text-foreground mb-1 uppercase tracking-tight">{action.label}</h4>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 mb-2">{action.description}</p>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0">
                      OPEN MODULE <ChevronRight className="w-3 h-3" />
                    </div>
                  </GlassCard>
                </Link>
              ) : (
                <div onClick={action.onClick} className="cursor-pointer">
                  <GlassCard className="hover-lift border-primary/5 hover:border-primary/20 p-5 group">
                    <motion.div 
                      className={`w-12 h-12 rounded-2xl ${action.bg} ${action.color} flex items-center justify-center mb-4 shadow-sm`}
                      whileHover={{ rotate: 8, scale: 1.15 }}
                      transition={{ type: "spring", stiffness: 400, damping: 15 }}
                    >
                      <action.icon className="w-6 h-6" />
                    </motion.div>
                    <h4 className="text-base font-black text-foreground mb-1 uppercase tracking-tight">{action.label}</h4>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 mb-2">{action.description}</p>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0">
                      OPEN COMPOSER <ChevronRight className="w-3 h-3" />
                    </div>
                  </GlassCard>
                </div>
              )}
            </StaggerItem>
          ))}
        </StaggerGrid>
        
        {/* Today's Schedule Overview */}
        <div className="grid lg:grid-cols-[2fr_1fr] gap-8">
          <GlassCard delay={0.2} className="min-h-[460px]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-foreground">
                  {view === "today" ? "Today's Appointments" : "Upcoming (7 Days)"}
                </h3>
                <p className="text-sm text-muted-foreground">{activeAppts.length} patients scheduled</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex bg-muted rounded-xl p-1">
                  <button 
                    onClick={() => setView("today")}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${view === "today" ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    Daily
                  </button>
                  <button 
                    onClick={() => setView("weekly")}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${view === "weekly" ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    Weekly
                  </button>
                </div>
                <Link to="/staff/appointments">
                  <Button variant="outline" size="sm" className="rounded-xl border-primary/20 hover:bg-primary/5 group">
                    Full Calendar
                    <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="space-y-4">
              <div className="hidden md:grid grid-cols-4 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50 border-b border-border/40">
                <div>Patient</div>
                <div>Treatment</div>
                <div>Time/Date</div>
                <div className="text-right">Status</div>
              </div>
              
              {activeAppts.length > 0 ? (
                <AnimatedList
                  items={activeAppts}
                  getKey={(apt: any) => apt.id}
                  renderItem={(apt: any) => {
                    const treatColor = getColorForTreatment(apt.treatmentType);
                    const statColor = getStatusColor(apt.status);
                    return (
                      <div className="grid grid-cols-2 md:grid-cols-4 items-center p-4 rounded-2xl transition-all border border-transparent hover:border-border/50 hover:bg-muted/40 group cursor-pointer">
                        <div className="flex items-center gap-3">
                          <motion.div 
                            className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary text-xs font-bold"
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            transition={{ type: "spring", stiffness: 400, damping: 15 }}
                          >
                            {apt.patientName[0]}
                          </motion.div>
                          <p className="text-sm font-bold text-foreground">{apt.patientName}</p>
                        </div>
                        <div className="hidden md:block">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-lg ${treatColor.bg} ${treatColor.text}`}>
                            {apt.treatmentType}
                          </span>
                        </div>
                        <div className="hidden md:flex flex-col gap-0.5 text-xs text-muted-foreground font-medium">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            {apt.timeSlot}
                          </div>
                          {view === "weekly" && (
                            <div className="flex items-center gap-1.5 opacity-70">
                              <Calendar className="w-3.5 h-3.5" />
                              {apt.date}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${statColor.bg} ${statColor.text} ${statColor.border}`}>
                            {apt.status}
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />
              ) : (
                <div className="text-center py-20 opacity-40">
                  <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm font-bold uppercase tracking-widest">No appointments today</p>
                </div>
              )}
            </div>
          </GlassCard>

          {/* Quick Stats & Analytics Sidebar */}
          <div className="space-y-6">
            <GlassCard delay={0.4} className="bg-gradient-to-br from-primary/5 to-accent/5 overflow-hidden relative">
               <div className="relative z-10">
                 <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-6 opacity-60">Fulfillment Progress</h4>
                 <div className="space-y-6">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span>Waiting Room</span>
                        <span>{todayAppts.length > 0 ? Math.round((waitingCount/todayAppts.length)*100) : 0}%</span>
                      </div>
                       <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                         <motion.div initial={{ width: 0 }} animate={{ width: `${todayAppts.length > 0 ? (waitingCount/todayAppts.length)*100 : 0}%` }} transition={{ delay: 0.5, type: "spring", stiffness: 100, damping: 20 }} className="h-full bg-warning rounded-full" />
                       </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span>In Treatment</span>
                        <span>{todayAppts.length > 0 ? Math.round((inProgressCount/todayAppts.length)*100) : 0}%</span>
                      </div>
                       <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                         <motion.div initial={{ width: 0 }} animate={{ width: `${todayAppts.length > 0 ? (inProgressCount/todayAppts.length)*100 : 0}%` }} transition={{ delay: 0.6, type: "spring", stiffness: 100, damping: 20 }} className="h-full bg-secondary rounded-full" />
                       </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span>Completed Today</span>
                        <span>{todayAppts.length > 0 ? Math.round((completedCount/todayAppts.length)*100) : 0}%</span>
                      </div>
                       <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                         <motion.div initial={{ width: 0 }} animate={{ width: `${todayAppts.length > 0 ? (completedCount/todayAppts.length)*100 : 0}%` }} transition={{ delay: 0.7, type: "spring", stiffness: 100, damping: 20 }} className="h-full bg-success rounded-full" />
                       </div>
                    </div>
                 </div>

                 <div className="flex flex-col gap-3 mt-8">
                   <Link to="/staff/status">
                     <Button className="w-full rounded-xl bg-foreground text-background hover:bg-foreground/90 font-bold text-xs uppercase tracking-widest h-12">
                       Open Monitor Desk
                       <ArrowRight className="ml-2 h-4 w-4" />
                     </Button>
                   </Link>
                   <Link to="/staff/live-tv" target="_blank">
                     <Button variant="outline" className="w-full rounded-xl border-primary/20 hover:bg-primary/5 font-bold text-xs uppercase tracking-widest h-12">
                       Launch Waiting Room TV
                     </Button>
                   </Link>
                 </div>
               </div>
               <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
            </GlassCard>

            <GlassCard delay={0.5} className="p-6 border-dashed border-2 border-border/60 flex flex-col items-center justify-center text-center">
               <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                 <Settings className="w-6 h-6 text-muted-foreground" />
               </div>
               <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Queue Settings</p>
               <p className="text-[10px] text-muted-foreground opacity-60 px-4">Adjust display timer and patient notification alerts.</p>
            </GlassCard>
          </div>
        </div>
      </div>

      <MessageModal 
        isOpen={isMessageModalOpen} 
        onClose={() => setIsMessageModalOpen(false)} 
      />
    </StaffLayout>
  );
}
