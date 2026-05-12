import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Building2, Users, Calendar, Stethoscope, LogOut, ArrowRight, TrendingUp, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { getAllClinics } from "@/data/clinics";
import { toast } from "sonner";

export default function SuperAdminDashboard() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const clinicsConfig = getAllClinics();

  useEffect(() => {
    const token = localStorage.getItem("superAdminToken");
    if (!token) { navigate("/super-admin/login"); return; }
    api.getSuperAdminAnalytics()
      .then((res: any) => setAnalytics(res?.data || null))
      .catch(() => setAnalytics(null))
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("superAdminToken");
    localStorage.removeItem("superAdminUser");
    toast.success("Logged out");
    navigate("/super-admin/login");
  };

  const superAdmin = JSON.parse(localStorage.getItem("superAdminUser") || "{}");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-xl shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-md">
                <span className="text-white font-black text-sm">A</span>
              </div>
            </Link>
            <div>
              <p className="text-sm font-black text-slate-900 tracking-tight">Super Admin Console</p>
              <p className="text-[10px] text-slate-500 font-medium">Aradhya NextGen Labs</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-sm text-slate-600 font-medium hidden sm:block">Welcome, {superAdmin.name || "Super Admin"}</p>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-500 hover:text-slate-900 hover:bg-slate-100 text-xs font-semibold rounded-lg">
              <LogOut className="h-4 w-4 mr-1" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Platform stats */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Platform Overview</h1>
          <p className="text-slate-500 text-sm font-medium">Real-time analytics across all clinic branches</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="h-8 w-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
          </div>
        ) : (
          <>
            {/* Platform-level stat cards */}
            {analytics?.platform && (
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
                {[
                  { icon: Building2, label: "Total Clinics", val: analytics.platform.totalClinics },
                  { icon: Users, label: "Total Patients", val: analytics.platform.totalPatients?.toLocaleString() },
                  { icon: Calendar, label: "Total Appointments", val: analytics.platform.totalAppointments?.toLocaleString() },
                  { icon: TrendingUp, label: "Today's Appointments", val: analytics.platform.todayAppointments },
                  { icon: Stethoscope, label: "Total Doctors", val: analytics.platform.totalDoctors },
                ].map((s) => (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                    <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center mb-3">
                      <s.icon className="h-5 w-5 text-blue-600" />
                    </div>
                    <p className="text-2xl font-black text-slate-900">{s.val ?? "—"}</p>
                    <p className="text-xs text-slate-500 font-semibold mt-1 uppercase tracking-wider">{s.label}</p>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Per-clinic breakdown */}
            <h2 className="text-xl font-black text-slate-900 mb-4 tracking-tight">Clinic Breakdown</h2>
            <div className="grid md:grid-cols-2 gap-6 mb-10">
              {(analytics?.clinics || clinicsConfig).map((c: any, i: number) => {
                const config = clinicsConfig.find((cl) => cl.clinicId === (c.clinicId || c.clinicId));
                return (
                  <motion.div key={c.clinicId} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                    className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-sm"
                          style={{ background: `linear-gradient(135deg, ${config?.colors.primaryHex || '#2563eb'}, ${config?.colors.accentHex || '#4f46e5'})` }}>
                          {c.shortName?.[0] || c.clinicId?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-base">{c.clinicName || config?.name}</h3>
                          <p className="text-slate-500 font-medium text-xs">{config?.city || "Davanagere"}</p>
                        </div>
                      </div>
                      <Link to={`/clinics/${c.clinicId}`} className="text-blue-600 hover:text-blue-800 transition-colors bg-blue-50 p-2 rounded-lg">
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                    <div className="grid grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {[
                        { label: "Patients", val: c.patients ?? config?.stats.patients },
                        { label: "Appts", val: c.appointments ?? "—" },
                        { label: "Today", val: c.todayAppointments ?? "0" },
                        { label: "Doctors", val: c.doctors ?? config?.doctors.length },
                      ].map((s) => (
                        <div key={s.label} className="text-center p-2 rounded-lg bg-white shadow-sm border border-slate-100">
                          <p className="text-lg font-black text-slate-900">{s.val}</p>
                          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{s.label}</p>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 mt-5">
                      <Link to={`/clinics/${c.clinicId}/admin/dashboard`} className="flex-1">
                        <Button size="sm" variant="outline" className="w-full rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 font-bold py-5 shadow-sm">Admin Dashboard</Button>
                      </Link>
                      <Link to={`/clinics/${c.clinicId}/appointment`} className="flex-1">
                        <Button size="sm" className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold py-5 shadow-md border-0">Book Appointment</Button>
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Add new clinic CTA */}
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center hover:bg-slate-100 transition-colors cursor-pointer">
              <div className="h-12 w-12 rounded-full bg-white flex items-center justify-center border border-slate-200 mx-auto mb-4 shadow-sm">
                <Plus className="h-6 w-6 text-slate-400" />
              </div>
              <h3 className="text-slate-700 font-bold mb-2">Add New Clinic</h3>
              <p className="text-slate-500 text-sm mb-4 font-medium max-w-sm mx-auto">Expand the Aradhya NextGen Labs network by onboarding a new dental clinic branch.</p>
              <Button variant="outline" size="sm" className="rounded-xl border-slate-200 text-slate-600 hover:text-slate-900 bg-white shadow-sm font-bold">
                <Plus className="h-4 w-4 mr-2" /> Add Clinic (Coming Soon)
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
