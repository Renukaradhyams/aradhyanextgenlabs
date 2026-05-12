import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Pill, ShoppingCart, FileText, AlertTriangle, ArrowRight, Activity, TrendingUp, Search, Bell, Settings, ChevronRight, Package, ClipboardList, CheckCircle } from "lucide-react";
import { PharmacistLayout } from "@/components/pharmacist/PharmacistLayout";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { StaggerGrid, StaggerItem } from "@/components/animation/StaggerGrid";
import { AnimatedList } from "@/components/animation/AnimatedList";
import { AnimatedCounter } from "@/components/animation/AnimatedCounter";
import { SkeletonDashboard } from "@/components/ui/SkeletonDashboard";

export default function PharmacistDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const [medsRes, prescRes] = await Promise.all([
        api.getMedicines(),
        api.getAllPrescriptions()
      ]);
      setStats({
        medicines: Array.isArray(medsRes?.data) ? medsRes.data : [],
        prescriptions: Array.isArray(prescRes?.data) ? prescRes.data : [],
      });
    } catch (err) {
      console.error("Pharma Dashboard: failed to fetch stats:", err);
      setStats({ medicines: [], prescriptions: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    if (!localStorage.getItem("pharmacistAuthToken")) navigate("/pharmacist/login");
    fetchStats();
  }, [navigate]);

  const medicines = stats?.medicines || [];
  const prescriptions = stats?.prescriptions || [];

  const lowStock = (Array.isArray(medicines) ? medicines : []).filter((m: any) => m.stock < 100).length;
  const pendingRx = (Array.isArray(prescriptions) ? prescriptions : []).filter((p: any) => p.status === "Pending").length;
  const preparedRx = (Array.isArray(prescriptions) ? prescriptions : []).filter((p: any) => p.status === "Prepared").length;

  const statCards = [
    { title: "Medicines", value: medicines.length, icon: Package, color: "text-blue-500", bg: "bg-blue-500/15" },
    { title: "Pending Rx", value: pendingRx, icon: ClipboardList, color: "text-warning", bg: "bg-warning/15" },
    { title: "Prepared", value: preparedRx, icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-500/15" },
    { title: "Low Stock", value: lowStock, icon: AlertTriangle, color: "text-rose-500", bg: "bg-rose-500/15" },
  ];

  return (
    <PharmacistLayout title="Pharmacy Operations" subtitle="Inventory and prescription fulfillment control">
      <div className="space-y-8">
        {/* Stats Grid */}
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat) => (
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
                  <div className={`p-1.5 rounded-lg text-[10px] font-bold ${stat.title === 'Low Stock' ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    {stat.title === 'Low Stock' ? 'Action Required' : 'Optimized'}
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="text-3xl font-extrabold text-foreground tracking-tight">
                    <AnimatedCounter value={stat.value} />
                  </h3>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                </div>
              </GlassCard>
            </StaggerItem>
          ))}
        </StaggerGrid>

        {/* Main Content */}
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-8">
          {/* Recent Prescriptions */}
          <GlassCard delay={0.4} className="min-h-[460px]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-foreground">Recent Prescriptions</h3>
                <p className="text-sm text-muted-foreground">Digital orders from medical staff</p>
              </div>
              <Link to="/pharmacist/prescriptions">
                <Button variant="outline" size="sm" className="rounded-xl hover:bg-primary/5 border-primary/20 group">
                  Queue Management
                  <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
            </div>

            <div className="space-y-4">
              {(Array.isArray(prescriptions) ? prescriptions : []).length > 0 ? (
                <AnimatedList
                  items={(Array.isArray(prescriptions) ? prescriptions : []).slice(0, 5)}
                  getKey={(rx: any) => rx.id}
                  renderItem={(rx: any) => (
                    <div className="p-4 rounded-2xl border border-border/50 hover:bg-muted/40 transition-all group flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-sm font-black shadow-lg">
                          {rx.patientName.split(" ").map((n: string) => n[0]).join("")}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{rx.patientName}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                            <Activity className="w-3 h-3" /> Dr. {rx.doctorName} • {rx.date}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline" className={`rounded-full text-[9px] font-black uppercase tracking-widest px-3 py-1 ${
                          rx.status === "Pending" ? "bg-warning/10 text-warning border-warning/20" : rx.status === "Prepared" ? "bg-primary/10 text-primary border-primary/20" : "bg-success/10 text-success border-success/20"
                        }`}>{rx.status}</Badge>
                        <div className="flex items-center justify-end gap-2 mt-2">
                           <span className="text-[10px] font-medium text-muted-foreground">{rx.medicines.length} Items</span>
                           <span className="text-xs font-black text-foreground">₹{rx.totalAmount.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  )}
                />
              ) : (
                <div className="text-center py-16 opacity-40">
                  <ClipboardList className="w-12 h-12 mx-auto mb-4" />
                  <p className="text-sm font-bold uppercase tracking-widest">No prescriptions found</p>
                </div>
              )}
            </div>
          </GlassCard>

          {/* Low Stock Alerts */}
          <GlassCard delay={0.5} className="bg-gradient-to-br from-rose-500/5 via-background to-warning/5 border-rose-500/10">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-foreground">Critical Inventory</h3>
                <p className="text-sm text-muted-foreground">Threshold alerts (under 200 units)</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500 animate-pulse">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>

            <div className="space-y-3">
              {(Array.isArray(medicines) ? medicines : []).filter((m: any) => m.stock < 200).length > 0 ? (
                <AnimatedList
                  items={(Array.isArray(medicines) ? medicines : []).filter((m: any) => m.stock < 200).slice(0, 5)}
                  getKey={(med: any) => med.id}
                  renderItem={(med: any) => (
                    <div className="flex items-center justify-between p-4 rounded-2xl border border-rose-500/20 bg-white/40 dark:bg-black/20 hover:bg-white/60 transition-all group h-full">
                      <div className="flex-1 min-w-0 mr-4">
                        <p className="text-sm font-bold text-foreground group-hover:text-rose-500 transition-colors uppercase tracking-tight truncate">{med.name}</p>
                        <p className="text-[11px] text-muted-foreground font-medium truncate">{med.type} • Cabinet {med.id.replace('m', 'C-')}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-widest ${
                          med.stock < 150 ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30" : "bg-warning/20 text-warning"
                        }`}>{med.stock} UNITS</span>
                      </div>
                    </div>
                  )}
                />
              ) : (
                <div className="text-center py-12 opacity-40">
                  <CheckCircle className="w-12 h-12 mx-auto mb-4" />
                  <p className="text-sm font-bold uppercase tracking-widest">Stock is optimized</p>
                </div>
              )}
            </div>

            <Link to="/pharmacist/stock" className="block mt-6">
              <Button className="w-full h-12 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black uppercase tracking-widest shadow-lg shadow-rose-500/20">
                Replenish Inventory
              </Button>
            </Link>
          </GlassCard>
        </div>
      </div>
    </PharmacistLayout>
  );
}
