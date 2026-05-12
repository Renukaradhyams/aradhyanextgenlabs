import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Clock, Play, CheckCircle, XCircle, RefreshCw, ChevronLeft } from "lucide-react";
import { motion } from "framer-motion";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { mockAppointments } from "@/data/mockData";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";
import { useToast } from "@/hooks/use-toast";

import { api } from "@/lib/api";

export default function StaffVisitStatus() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchQueue = async () => {
    try {
      const data = await api.getLiveQueue();
      setAppointments(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      console.error("Staff Queue: failed to fetch:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    if (!localStorage.getItem("staffAuthToken")) navigate("/staff/login");
    fetchQueue();
  }, [navigate]);

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      await api.updateAppointmentStatus(id, newStatus);
      toast({ title: "Status Updated", description: `Appointment → ${newStatus}` });
      fetchQueue();
    } catch (err: any) {
      toast({ title: "Update Failed", description: err.message, variant: "destructive" });
    }
  };

  const waiting = (Array.isArray(appointments) ? appointments : []).filter((a) => ["Waiting", "Scheduled", "scheduled"].includes(a.status));
  const inProgress = (Array.isArray(appointments) ? appointments : []).filter((a) => ["In Progress", "In Treatment"].includes(a.status));
  const completed = (Array.isArray(appointments) ? appointments : []).filter((a) => ["Completed", "completed"].includes(a.status));

  const StatusCard = ({ apt }: { apt: typeof appointments[0] }) => {
    const treatColor = getColorForTreatment(apt.treatmentType);
    const statColor = getStatusColor(apt.status);
    return (
      <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className={`bg-card rounded-2xl border p-4 mb-3 hover:shadow-md transition-all`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-medium">
              {apt.patientName.split(" ").map((n) => n[0]).join("")}
            </div>
            <div>
              <h4 className="font-medium text-foreground">{apt.patientName}</h4>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className={`w-2 h-2 rounded-full ${treatColor.dot}`} />
                <p className={`text-sm ${treatColor.text}`}>{apt.treatmentType}</p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Clock className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{apt.timeSlot}</span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-xs text-muted-foreground">{apt.doctorName}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            {(apt.status === "Waiting" || apt.status === "Scheduled" || apt.status === "scheduled") && (
              <Button size="sm" onClick={() => updateStatus(apt.id, "In Progress")} className="rounded-lg bg-sky-500 hover:bg-sky-600 text-white">
                <Play className="w-4 h-4 mr-1" /> Start
              </Button>
            )}
            {apt.status === "In Progress" && (
              <Button size="sm" onClick={() => updateStatus(apt.id, "Completed")} className="rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white">
                <CheckCircle className="w-4 h-4 mr-1" /> Complete
              </Button>
            )}
            {apt.status !== "Completed" && apt.status !== "completed" && apt.status !== "cancelled" && (
              <Button size="sm" variant="ghost" onClick={() => updateStatus(apt.id, "cancelled")} className="rounded-lg text-destructive hover:bg-destructive/10">
                <XCircle className="w-4 h-4" />
              </Button>
            )}
            {(apt.status === "Completed" || apt.status === "completed") && (
              <Button size="sm" variant="outline" onClick={() => updateStatus(apt.id, "Waiting")} className="rounded-lg">
                <RefreshCw className="w-4 h-4 mr-1" /> Reset
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <StaffLayout title="Live Queue Board" subtitle="Real-time patient flow across the clinic">
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link to="/staff/dashboard">
            <Button variant="ghost" size="sm" className="rounded-xl gap-2 hover:bg-primary/5">
              <ChevronLeft className="w-4 h-4" /> Back to Dashboard
            </Button>
          </Link>
          <Badge className="bg-primary/10 text-primary border-primary/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest hidden xs:block">
            Station Status: ACTIVE
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 ml-auto sm:ml-0">
          <RefreshCw className="w-3 h-3 animate-spin-slow" />
          Last updated: Just now
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {[
          { title: "Waiting Room", items: waiting, dotClass: "bg-amber-500 animate-pulse", countBg: "bg-amber-500/10 text-amber-600", borderColor: "border-amber-500/20" },
          { title: "In Treatment", items: inProgress, dotClass: "bg-sky-500 animate-pulse shadow-[0_0_10px_rgba(14,165,233,0.5)]", countBg: "bg-sky-500/10 text-sky-600", borderColor: "border-sky-500/20" },
          { title: "Completed Today", items: completed, dotClass: "bg-emerald-500", countBg: "bg-emerald-500/10 text-emerald-600", borderColor: "border-emerald-500/20" },
        ].map((col) => (
          <div key={col.title} className={`bg-muted/30 rounded-3xl p-5 border-2 border-dashed ${col.borderColor} min-h-[600px] flex flex-col`}>
            <div className="flex items-center gap-3 mb-6 px-2">
              <div className={`w-2.5 h-2.5 rounded-full ${col.dotClass}`} />
              <h3 className="text-sm font-black uppercase tracking-widest text-foreground">{col.title}</h3>
              <span className={`ml-auto px-2.5 py-0.5 rounded-lg text-[10px] font-black ${col.countBg}`}>{col.items.length}</span>
            </div>
            
            <div className="space-y-4 flex-1">
              {col.items.map((apt) => <StatusCard key={apt.id} apt={apt} />)}
              {col.items.length === 0 && (
                <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30 py-20">
                  <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mb-3">
                    <Clock className="w-6 h-6" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest">No Active Records</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </StaffLayout>
  );
}
