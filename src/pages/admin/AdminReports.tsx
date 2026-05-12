import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Calendar, DollarSign, TrendingUp, Download, Activity } from "lucide-react";
import { motion } from "framer-motion";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { mockPatients, mockAppointments, mockDoctors } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

type Tab = "analytics" | "patients" | "appointments" | "billing";

const monthlyData = [
  { month: "Oct", patients: 28, appointments: 45, revenue: 85000 },
  { month: "Nov", patients: 35, appointments: 52, revenue: 102000 },
  { month: "Dec", patients: 42, appointments: 60, revenue: 118000 },
  { month: "Jan", patients: 38, appointments: 55, revenue: 95000 },
  { month: "Feb", patients: 48, appointments: 68, revenue: 135000 },
  { month: "Mar", patients: 55, appointments: 78, revenue: 156000 },
];

const treatmentData = [
  { name: "Root Canal", value: 25, color: "hsl(270, 60%, 55%)" },
  { name: "Cleaning", value: 35, color: "hsl(152, 60%, 45%)" },
  { name: "Consultation", value: 20, color: "hsl(210, 80%, 55%)" },
  { name: "Implant", value: 10, color: "hsl(30, 80%, 55%)" },
  { name: "Braces", value: 10, color: "hsl(174, 60%, 45%)" },
];

export default function AdminReports() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("analytics");
  const [patients, setPatients] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    if (!localStorage.getItem("adminAuthToken")) {
      navigate("/admin/login");
      return;
    }

    const fetchData = async () => {
      try {
        const [pts, apts, docs] = await Promise.all([
          api.getPatients(),
          api.getAdminAppointments(),
          api.getAdminDoctors()
        ]);
        setPatients(pts);
        setAppointments(apts);
        setDoctors(docs);
      } catch (err) {
        console.error("Failed to fetch report data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const totalRevenue = Array.isArray(patients) ? patients.reduce((sum, p) => sum + (Array.isArray(p.billingHistory) ? p.billingHistory.reduce((s: any, b: any) => s + (b.amount || 0), 0) : 0), 0) : 0;
  const paidAmount = Array.isArray(patients) ? patients.reduce((sum, p) => sum + (Array.isArray(p.billingHistory) ? p.billingHistory.filter((b: any) => b.status === "Paid").reduce((s: any, b: any) => s + (b.amount || 0), 0) : 0), 0) : 0;
  const pendingAmount = totalRevenue - paidAmount;

  const handleExport = () => {
    let csv = "";
    if (tab === "patients") {
      csv = "ID,Name,Age,Phone,Email,Doctor,Status,Registered Date\n" +
        (Array.isArray(patients) ? patients : []).map((p) => {
          const doc = (Array.isArray(doctors) ? doctors : []).find((d) => d.id === p.assignedDoctor);
          return `${p.id},${p.name},${p.age || "N/A"},${p.phone || "N/A"},${p.email || "N/A"},${doc?.name || "N/A"},${p.status},${p.registeredDate}`;
        }).join("\n");
    } else if (tab === "appointments") {
      csv = "ID,Patient,Doctor,Date,Time,Type,Status\n" +
        (Array.isArray(appointments) ? appointments : []).map((a) => `${a.id},${a.patientName},${a.doctorName},${a.date},${a.timeSlot},${a.treatmentType},${a.status}`).join("\n");
    } else if (tab === "billing") {
      csv = "Patient,Description,Date,Amount,Status\n" +
        (Array.isArray(patients) ? patients : []).flatMap((p) => (Array.isArray(p.billingHistory) ? p.billingHistory : []).map((b: any) => `${p.name},${b.description},${b.date},${b.amount},${b.status}`)).join("\n");
    }
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${tab}-report.csv`; a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: `${tab} report downloaded as CSV.` });
  };

  const tabs = [
    { id: "analytics" as Tab, label: "Analytics", icon: Activity },
    { id: "patients" as Tab, label: "Patient Report", icon: Users },
    { id: "appointments" as Tab, label: "Appointment Report", icon: Calendar },
    { id: "billing" as Tab, label: "Billing Summary", icon: DollarSign },
  ];

  return (
    <AdminLayout title="Reports & Analytics" subtitle="Hospital analytics, charts, and summaries">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: "Total Patients", value: (Array.isArray(patients) ? patients : []).length, icon: Users, color: "bg-primary/10 text-primary" },
          { label: "Total Appointments", value: (Array.isArray(appointments) ? appointments : []).length, icon: Calendar, color: "bg-success/10 text-success" },
          { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}`, icon: DollarSign, color: "bg-warning/10 text-warning" },
          { label: "Pending Amount", value: `₹${pendingAmount.toLocaleString()}`, icon: TrendingUp, color: "bg-destructive/10 text-destructive" },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card rounded-2xl border p-5">
            <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center mb-4`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex gap-2">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all ${
                tab === t.id ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}>
              <t.icon className="w-4 h-4" />{t.label}
            </button>
          ))}
        </div>
        {tab !== "analytics" && (
          <Button variant="outline" className="rounded-xl" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" /> Export CSV
          </Button>
        )}
      </div>

      {/* Analytics Tab */}
      {tab === "analytics" && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Patient Growth - Line Chart */}
            <div className="bg-card rounded-2xl border p-6">
              <h3 className="text-base font-bold text-foreground mb-4">📈 Patient Growth</h3>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                  <Line type="monotone" dataKey="patients" stroke="hsl(174, 60%, 40%)" strokeWidth={3} dot={{ fill: "hsl(174, 60%, 40%)", r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Appointments - Bar Chart */}
            <div className="bg-card rounded-2xl border p-6">
              <h3 className="text-base font-bold text-foreground mb-4">📊 Appointments by Month</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                  <Bar dataKey="appointments" fill="hsl(199, 89%, 48%)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Treatment Types - Pie Chart */}
            <div className="bg-card rounded-2xl border p-6">
              <h3 className="text-base font-bold text-foreground mb-4">🥧 Treatment Distribution</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={treatmentData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={3} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {treatmentData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Revenue - Area Chart */}
            <div className="bg-card rounded-2xl border p-6">
              <h3 className="text-base font-bold text-foreground mb-4">💰 Revenue Trend</h3>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} formatter={(value: number) => [`₹${value.toLocaleString()}`, "Revenue"]} />
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(152, 60%, 45%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(152, 60%, 45%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="revenue" stroke="hsl(152, 60%, 45%)" strokeWidth={3} fill="url(#revenueGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Patient Report */}
      {tab === "patients" && (
        <div className="bg-card rounded-2xl border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead><TableHead>Age</TableHead><TableHead>Doctor</TableHead>
                  <TableHead>Status</TableHead><TableHead>Treatments</TableHead><TableHead>Total Billed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(Array.isArray(patients) ? patients : []).map((p) => {
                  const doc = (Array.isArray(doctors) ? doctors : []).find((d) => d.id === p.assignedDoctor);
                  return (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>{p.age || "N/A"}</TableCell>
                      <TableCell>{doc?.name || "N/A"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`rounded-lg text-xs ${
                          p.status === "Active" ? "bg-success/10 text-success" : p.status === "Pending" ? "bg-warning/10 text-warning" : "bg-muted text-muted-foreground"
                        }`}>{p.status}</Badge>
                      </TableCell>
                      <TableCell>{(p.treatments || []).length}</TableCell>
                      <TableCell className="font-medium">₹{( (Array.isArray(p.billingHistory) ? p.billingHistory : []).reduce((s: any, b: any) => s + (b.amount || 0), 0) || 0).toLocaleString()}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Appointment Report */}
      {tab === "appointments" && (
        <div className="bg-card rounded-2xl border overflow-hidden">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 border-b">
            {["Scheduled", "Waiting", "In Progress", "Completed"].map((status) => (
              <div key={status} className="p-4 rounded-xl bg-muted/50 text-center">
                <p className="text-2xl font-bold text-foreground">{(Array.isArray(appointments) ? appointments : []).filter((a) => a.status === status || a.status === status?.toLowerCase()).length}</p>
                <p className="text-sm text-muted-foreground">{status}</p>
              </div>
            ))}
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead><TableHead>Doctor</TableHead><TableHead>Date</TableHead>
                  <TableHead>Time</TableHead><TableHead>Type</TableHead><TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(Array.isArray(appointments) ? appointments : []).map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{a.patientName}</TableCell>
                    <TableCell>{a.doctorName}</TableCell>
                    <TableCell>{a.date}</TableCell>
                    <TableCell>{a.timeSlot}</TableCell>
                    <TableCell>{a.treatmentType}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`rounded-lg text-xs ${
                        (a.status === "Completed" || a.status === "completed") ? "bg-success/10 text-success"
                        : a.status === "In Progress" ? "bg-primary/10 text-primary"
                        : "bg-warning/10 text-warning"
                      }`}>{a.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Billing Summary */}
      {tab === "billing" && (
        <div className="bg-card rounded-2xl border overflow-hidden">
          <div className="grid grid-cols-3 gap-4 p-6 border-b">
            <div className="p-4 rounded-xl bg-success/10 text-center"><p className="text-2xl font-bold text-success">₹{paidAmount.toLocaleString()}</p><p className="text-sm text-muted-foreground">Paid</p></div>
            <div className="p-4 rounded-xl bg-warning/10 text-center"><p className="text-2xl font-bold text-warning">₹{pendingAmount.toLocaleString()}</p><p className="text-sm text-muted-foreground">Pending</p></div>
            <div className="p-4 rounded-xl bg-primary/10 text-center"><p className="text-2xl font-bold text-primary">₹{totalRevenue.toLocaleString()}</p><p className="text-sm text-muted-foreground">Total</p></div>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead><TableHead>Description</TableHead><TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead><TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(Array.isArray(patients) ? patients : []).flatMap((p) => (Array.isArray(p.billingHistory) ? p.billingHistory : []).map((b: any) => ({ ...b, patientName: p.name }))).map((b: any, idx) => (
                  <TableRow key={b.id || idx}>
                    <TableCell className="font-medium">{b.patientName}</TableCell>
                    <TableCell>{b.description}</TableCell>
                    <TableCell>{b.date}</TableCell>
                    <TableCell className="font-medium">₹{b.amount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`rounded-lg text-xs ${
                        b.status === "Paid" ? "bg-success/10 text-success" : b.status === "Pending" ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"
                      }`}>{b.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
