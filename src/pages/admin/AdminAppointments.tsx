import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";
import { Edit, Trash2, Clock, CheckCircle, XCircle, CalendarDays, LayoutList } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import InteractiveCalendar from "@/components/calendar/InteractiveCalendar";
import { api, Appointment } from "@/lib/api";

export default function AdminAppointments() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "calendar">("calendar");

  useEffect(() => {
    if (!localStorage.getItem("adminAuthToken")) {
      navigate("/admin/login");
      return;
    }

    const fetchAppointments = async () => {
      try {
        const data = await api.getAdminAppointments();
        setAppointments(data);
      } catch (err) {
        console.error("Failed to fetch appointments:", err);
        toast({ title: "Error", description: "Failed to load appointments", variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    };
    fetchAppointments();
  }, [navigate, toast]);

  const filtered = (Array.isArray(appointments) && filterStatus)
    ? (appointments as any[]).filter((a) => a.status?.toLowerCase() === filterStatus.toLowerCase())
    : (Array.isArray(appointments) ? appointments : []);

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      await api.updateAppointmentStatus(id, newStatus);
      setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status: newStatus } : a));
      toast({ title: "Status Updated", description: `Appointment status changed to ${newStatus}` });
    } catch (err) {
      toast({ title: "Update Failed", description: "Failed to update appointment status", variant: "destructive" });
    }
  };

  const statusCounts = {
    all: Array.isArray(appointments) ? appointments.length : 0,
    scheduled: Array.isArray(appointments) ? appointments.filter((a) => a.status === "Scheduled" || a.status === "scheduled").length : 0,
    waiting: Array.isArray(appointments) ? appointments.filter((a) => a.status === "Waiting").length : 0,
    inProgress: Array.isArray(appointments) ? appointments.filter((a) => a.status === "In Progress").length : 0,
    completed: Array.isArray(appointments) ? appointments.filter((a) => a.status === "Completed" || a.status === "completed").length : 0,
    cancelled: Array.isArray(appointments) ? appointments.filter((a) => a.status === "cancelled").length : 0,
  };

  return (
    <AdminLayout title="Appointments" subtitle="View and manage all scheduled appointments">
      {/* View toggle */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center bg-muted rounded-xl p-0.5">
          <button onClick={() => setViewMode("calendar")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === "calendar" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            <CalendarDays className="w-4 h-4" /> Calendar
          </button>
          <button onClick={() => setViewMode("table")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === "table" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            <LayoutList className="w-4 h-4" /> Table
          </button>
        </div>
      </div>

      {viewMode === "calendar" ? (
        <InteractiveCalendar canBook canUpdateStatus canDragDrop defaultView="day" />
      ) : (
        <>
          {/* Status filter tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            {[
              { key: "", label: "All", count: statusCounts.all },
              { key: "Scheduled", label: "Scheduled", count: statusCounts.scheduled },
              { key: "Waiting", label: "Waiting", count: statusCounts.waiting },
              { key: "In Progress", label: "In Progress", count: statusCounts.inProgress },
              { key: "Completed", label: "Completed", count: statusCounts.completed },
              { key: "cancelled", label: "Cancelled", count: statusCounts.cancelled },
            ].map((tab) => {
              const isActive = filterStatus === tab.key;
              const sc = tab.key ? getStatusColor(tab.key) : null;
              return (
                <button key={tab.key} onClick={() => setFilterStatus(tab.key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive ? "bg-primary text-primary-foreground shadow-sm" : "bg-card border text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}>
                  {sc && <div className={`w-2 h-2 rounded-full ${isActive ? "bg-primary-foreground" : sc.dot}`} />}
                  {tab.label}
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${isActive ? "bg-primary-foreground/20" : "bg-muted"}`}>{tab.count}</span>
                </button>
              );
            })}
          </div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl border overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-xs font-semibold uppercase text-muted-foreground">ID</TableHead>
                    <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Patient</TableHead>
                    <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Doctor</TableHead>
                    <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Date</TableHead>
                    <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Time</TableHead>
                    <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Treatment</TableHead>
                    <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Status</TableHead>
                    <TableHead className="text-xs font-semibold uppercase text-muted-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((apt, index) => {
                    const treatColor = getColorForTreatment(apt.treatmentType);
                    const statColor = getStatusColor(apt.status);
                    return (
                      <motion.tr key={apt.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.03 }}
                        className="hover:bg-muted/30 transition-colors border-b">
                        <TableCell className="font-mono text-[10px] text-muted-foreground">{apt.id}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-primary-foreground text-[10px] font-bold">
                              {apt.patientName.split(" ").map((n) => n[0]).join("")}
                            </div>
                            <span className="font-medium text-sm">{apt.patientName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{apt.doctorName}</TableCell>
                        <TableCell className="text-sm">{apt.date}</TableCell>
                        <TableCell className="text-sm font-medium">{apt.timeSlot}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <div className={`w-2 h-2 rounded-full ${treatColor.dot}`} />
                            <span className={`text-xs font-medium ${treatColor.text}`}>{apt.treatmentType}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`${statColor.bg} ${statColor.text} rounded-full text-[10px] px-2.5 py-0.5 font-medium border-0`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${statColor.dot} mr-1`} />
                            {apt.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {(apt.status === "Scheduled" || apt.status === "scheduled" || apt.status === "Waiting") && (
                              <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg hover:bg-sky-50 hover:text-sky-600"
                                onClick={() => updateStatus(apt.id, "In Progress")} title="Start Treatment">
                                <Clock className="h-3.5 w-3.5" />
                              </Button>
                            )}
                            {apt.status === "In Progress" && (
                              <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg hover:bg-emerald-50 hover:text-emerald-600"
                                onClick={() => updateStatus(apt.id, "Completed")} title="Mark Complete">
                                <CheckCircle className="h-3.5 w-3.5" />
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg hover:bg-primary/10 hover:text-primary">
                              <Edit className="h-3.5 w-3.5" />
                            </Button>
                            {apt.status !== "cancelled" && (
                              <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg hover:bg-destructive/10 hover:text-destructive"
                                onClick={() => updateStatus(apt.id, "cancelled")} title="Cancel">
                                <XCircle className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </motion.tr>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-muted-foreground text-sm">No appointments found</div>
            )}
          </motion.div>
        </>
      )}
    </AdminLayout>
  );
}
