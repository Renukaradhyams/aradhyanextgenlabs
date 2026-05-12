import { useState, useRef, useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight, Plus, Clock, Lock, X, GripVertical, Play, CheckCircle, XCircle, CalendarDays, LayoutList } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { treatmentTypes, type Appointment } from "@/data/mockData";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

interface BookedSlot {
  id: string;
  date: string;
  time: string;
  patientName: string;
  treatmentType: string;
  doctorName: string;
  doctorId: string;
  status: string;
}

interface InteractiveCalendarProps {
  /** Filter appointments to a specific doctor */
  doctorId?: string;
  /** Whether user can book new appointments */
  canBook?: boolean;
  /** Whether user can update statuses */
  canUpdateStatus?: boolean;
  /** Whether drag-and-drop is enabled */
  canDragDrop?: boolean;
  /** View mode: 'week' or 'day' */
  defaultView?: "week" | "day";
}

const TIME_SLOTS = [
  "04:30 PM - 05:00 PM",
  "05:00 PM - 05:30 PM",
  "05:30 PM - 06:00 PM",
  "06:00 PM - 06:30 PM",
  "06:30 PM - 07:00 PM",
  "07:00 PM - 07:30 PM",
  "07:30 PM - 08:00 PM",
  "08:00 PM - 08:30 PM",
  "08:30 PM - 09:00 PM",
];

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const COLOR_LEGEND = [
  { label: "Consultation", color: "bg-blue-500" },
  { label: "Root Canal", color: "bg-purple-500" },
  { label: "Cleaning", color: "bg-emerald-500" },
  { label: "Implant", color: "bg-orange-500" },
  { label: "Braces", color: "bg-teal-500" },
];

export default function InteractiveCalendar({
  doctorId,
  canBook = true,
  canUpdateStatus = true,
  canDragDrop = true,
  defaultView = "week",
}: InteractiveCalendarProps) {
  const { toast } = useToast();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"week" | "day">(defaultView);
  const [selectedSlot, setSelectedSlot] = useState<{ date: string; time: string } | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(doctorId || "");
  const [selectedPatient, setSelectedPatient] = useState("");
  const [appointmentType, setAppointmentType] = useState("");
  const [bookedSlots, setBookedSlots] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dragItem, setDragItem] = useState<{ id: string; source: string; type: "mock" | "booked" } | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctorsList, setDoctorsList] = useState<any[]>([]);
  const slotCounter = useRef(0);

  const fetchInitialData = useCallback(async () => {
    try {
      const p = await api.getPatients();
      const d = await api.getDoctors();
      setPatients(p);
      setDoctorsList(d);
    } catch (err) {
      console.error("Calendar: failed to fetch patients/doctors:", err);
    }
  }, []);

  const fetchAppointments = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.getAdminAppointments(); 
      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Calendar fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInitialData();
    fetchAppointments();
  }, [fetchInitialData, fetchAppointments]);

  const formatDate = (d: Date) => d.toISOString().split("T")[0];
  const isToday = (d: Date) => formatDate(d) === formatDate(new Date());

  const getViewDates = (): Date[] => {
    if (view === "day") return [new Date(currentDate)];
    const dates: Date[] = [];
    const start = new Date(currentDate);
    start.setDate(currentDate.getDate() - currentDate.getDay());
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dates.push(d);
    }
    return dates;
  };

  const viewDates = getViewDates();

  const getAptsForSlot = (date: Date, timeSlot: string) => {
    const dateStr = formatDate(date);
    const fromMock = (Array.isArray(appointments) ? appointments : []).filter(
      (a) => a.date === dateStr && (a.timeSlot === timeSlot || a.time === timeSlot) && a.status !== "cancelled" && (!doctorId || a.doctorId === doctorId)
    );
    const fromBooked = (Array.isArray(bookedSlots) ? bookedSlots : []).filter(
      (b) => b.date === dateStr && b.time === timeSlot && (!doctorId || b.doctorId === doctorId)
    );
    return { mock: fromMock, booked: fromBooked, isBooked: fromMock.length > 0 || fromBooked.length > 0 };
  };

  const handleSlotClick = (date: Date, time: string) => {
    if (!canBook) return;
    const { isBooked } = getAptsForSlot(date, time);
    if (isBooked) {
      toast({ title: "🔒 Slot Unavailable", description: "This time slot is already booked.", variant: "destructive" });
      return;
    }
    setSelectedSlot({ date: formatDate(date), time });
    setShowModal(true);
  };

  const handleBook = async () => {
    if (!selectedPatient || !selectedDoctor || !appointmentType || !selectedSlot) return;
    const patient = (Array.isArray(patients) ? patients : []).find((p) => String(p.id) === String(selectedPatient));
    const doctor = doctorsList.find((d) => d.id === selectedDoctor);
    
    try {
      await api.bookAppointment({
        patientId: selectedPatient,
        patientName: patient?.name,
        patientPhone: patient?.phone,
        patientEmail: patient?.email,
        doctorId: selectedDoctor,
        doctorName: doctor?.name,
        date: selectedSlot.date,
        time: selectedSlot.time.split(" - ")[0],
        timeSlot: selectedSlot.time,
        treatmentType: appointmentType,
        status: "Scheduled"
      });
      
      toast({ title: "✅ Appointment Booked", description: `${patient?.name} with ${doctor?.name} at ${selectedSlot.time}` });
      fetchAppointments();
      setShowModal(false);
      setSelectedSlot(null);
      setSelectedPatient("");
      setAppointmentType("");
    } catch (err: any) {
      toast({ title: "Booking Failed", description: err.message, variant: "destructive" });
    }
  };

  const updateAptStatus = async (id: string, newStatus: string) => {
    try {
      await api.updateAppointmentStatus(id, newStatus);
      toast({ title: "Status Updated", description: `Appointment marked as ${newStatus}` });
      fetchAppointments();
    } catch (err: any) {
      toast({ title: "Update Failed", description: err.message, variant: "destructive" });
    }
  };

  // Drag and drop
  const handleDragStart = useCallback((id: string, sourceKey: string, type: "mock" | "booked") => {
    if (!canDragDrop) return;
    setDragItem({ id, source: sourceKey, type });
  }, [canDragDrop]);

  const handleDragOver = useCallback((e: React.DragEvent, slotKey: string) => {
    e.preventDefault();
    setDragOver(slotKey);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent, targetDate: string, targetTime: string) => {
    e.preventDefault();
    setDragOver(null);
    if (!dragItem) return;
    const targetKey = `${targetDate}-${targetTime}`;
    if (dragItem.source === targetKey) return;

    const targetApts = (Array.isArray(appointments) ? appointments : []).filter((a) => a.date === targetDate && a.timeSlot === targetTime && a.status !== "Cancelled");
    if (targetApts.length > 0) {
      toast({ title: "🔒 Cannot Reschedule", description: "Target slot is already booked.", variant: "destructive" });
      setDragItem(null);
      return;
    }

    try {
      await api.rescheduleAppointment(dragItem.id, targetDate, targetTime);
      toast({ title: "📅 Rescheduled", description: `Appointment moved to ${targetTime} on ${targetDate}` });
      fetchAppointments();
    } catch (err: any) {
      toast({ title: "Reschedule Failed", description: err.message, variant: "destructive" });
    }
    setDragItem(null);
  }, [dragItem, appointments, fetchAppointments, toast]);

  const handleDragEnd = useCallback(() => {
    setDragItem(null);
    setDragOver(null);
  }, []);

  const navigate = (dir: number) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + (view === "day" ? dir : dir * 7));
    setCurrentDate(d);
  };

  const gridCols = view === "day" ? "grid-cols-2" : "grid-cols-8";

  const renderAppointmentBlock = (
    apt: { id: string; patientName: string; treatmentType: string; status: string; doctorName?: string },
    slotKey: string,
    type: "mock" | "booked"
  ) => {
    const color = getColorForTreatment(apt.treatmentType);
    const status = getStatusColor(apt.status);
    const isDraggable = canDragDrop;

    return (
      <div
        key={apt.id}
        draggable={isDraggable}
        onDragStart={() => handleDragStart(apt.id, slotKey, type)}
        onDragEnd={handleDragEnd}
        className={`p-1.5 rounded-md ${color.bg} ${color.border} border mb-0.5 relative group transition-all hover:shadow-sm ${isDraggable ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        {isDraggable && (
          <div className="absolute -left-0.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-60 transition-opacity">
            <GripVertical className="w-3 h-3 text-muted-foreground" />
          </div>
        )}
        <div className="flex items-center gap-1 mb-0.5">
          <div className={`w-1.5 h-1.5 rounded-full ${color.dot} flex-shrink-0`} />
          <p className={`font-semibold text-[10px] ${color.text} truncate leading-tight`}>{apt.patientName}</p>
        </div>
        <p className="text-[9px] text-muted-foreground truncate leading-tight">{apt.treatmentType}</p>
        {apt.doctorName && view === "day" && (
          <p className="text-[9px] text-muted-foreground truncate leading-tight">{apt.doctorName}</p>
        )}
        <div className="flex items-center gap-0.5 mt-0.5">
          <div className={`inline-flex items-center gap-0.5 px-1 py-0 rounded text-[8px] font-medium ${status.bg} ${status.text}`}>
            <div className={`w-1 h-1 rounded-full ${status.dot}`} />
            {apt.status}
          </div>
          {canUpdateStatus && (
            <>
              {(apt.status === "Scheduled" || apt.status === "scheduled" || apt.status === "Waiting") && (
                <button
                  onClick={(e) => { e.stopPropagation(); updateAptStatus(apt.id, "In Progress"); }}
                  className="p-0.5 rounded hover:bg-sky-100 text-sky-600" title="Start"
                >
                  <Play className="w-2.5 h-2.5" />
                </button>
              )}
              {apt.status === "In Progress" && (
                <button
                  onClick={(e) => { e.stopPropagation(); updateAptStatus(apt.id, "Completed"); }}
                  className="p-0.5 rounded hover:bg-emerald-100 text-emerald-600" title="Complete"
                >
                  <CheckCircle className="w-2.5 h-2.5" />
                </button>
              )}
              {apt.status !== "Completed" && apt.status !== "completed" && apt.status !== "cancelled" && (
                <button
                  onClick={(e) => { e.stopPropagation(); updateAptStatus(apt.id, "Cancelled"); }}
                  className="p-0.5 rounded hover:bg-red-100 text-red-600" title="Cancel"
                >
                  <XCircle className="w-2.5 h-2.5" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Header bar */}
      <div className="bg-card rounded-2xl border p-4 mb-4 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9" onClick={() => navigate(-1)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <h3 className="text-sm font-bold text-foreground">
              {view === "day"
                ? viewDates[0].toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
                : `${viewDates[0].toLocaleDateString("en-US", { month: "long", day: "numeric" })} – ${viewDates[6].toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`}
            </h3>
            <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9" onClick={() => navigate(1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {/* View toggle */}
            <div className="flex items-center bg-muted rounded-xl p-0.5">
              <button onClick={() => setView("day")} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${view === "day" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                <LayoutList className="w-3.5 h-3.5" /> Day
              </button>
              <button onClick={() => setView("week")} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${view === "week" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                <CalendarDays className="w-3.5 h-3.5" /> Week
              </button>
            </div>
            {/* Color legend */}
            <div className="flex items-center gap-2 flex-wrap">
              {COLOR_LEGEND.map((item) => (
                <div key={item.label} className="flex items-center gap-1.5">
                  <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                  <span className="text-[10px] text-muted-foreground">{item.label}</span>
                </div>
              ))}
            </div>
            {canBook && (
              <Button
                onClick={() => { setSelectedSlot(null); setShowModal(true); }}
                className="rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground border-0 h-9 text-sm shadow-sm"
              >
                <Plus className="w-4 h-4 mr-1" /> New Appointment
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Drag hint */}
      {canDragDrop && (
        <div className="flex items-center gap-2 mb-3 px-1">
          <GripVertical className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-[11px] text-muted-foreground">Drag appointments to reschedule • Click empty slots to book</span>
        </div>
      )}

      {/* Calendar Grid */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border p-4 overflow-x-auto shadow-sm">
        <div className={view === "day" ? "min-w-[400px]" : "min-w-[800px]"}>
          {/* Header row */}
          <div className={`grid ${gridCols} gap-1.5 mb-3`}>
            <div className="text-[11px] font-medium text-muted-foreground py-2 text-center">Time</div>
            {viewDates.map((date, i) => (
              <div key={i} className={`text-center py-2 rounded-xl transition-colors ${isToday(date) ? "bg-primary/10" : ""}`}>
                <p className="text-[10px] text-muted-foreground uppercase">{WEEK_DAYS[date.getDay()]}</p>
                <p className={`text-sm font-bold ${isToday(date) ? "text-primary" : "text-foreground"}`}>{date.getDate()}</p>
              </div>
            ))}
          </div>

          {/* Time slots */}
          <div className="space-y-1">
            {TIME_SLOTS.map((time) => (
              <div key={time} className={`grid ${gridCols} gap-1.5`}>
                <div className="flex items-center justify-center text-[11px] text-muted-foreground font-medium">{time}</div>
                {viewDates.map((date, i) => {
                  const { mock, booked, isBooked } = getAptsForSlot(date, time);
                  const dateStr = formatDate(date);
                  const slotKey = `${dateStr}-${time}`;
                  const isDragTarget = dragOver === slotKey;

                  return (
                    <div
                      key={i}
                      onClick={() => handleSlotClick(date, time)}
                      onDragOver={(e) => handleDragOver(e, slotKey)}
                      onDragLeave={() => setDragOver(null)}
                      onDrop={(e) => handleDrop(e, dateStr, time)}
                      className={`min-h-[56px] p-1.5 rounded-lg border transition-all text-[10px] ${
                        isDragTarget && !isBooked
                          ? "border-primary border-dashed bg-primary/10 scale-[1.02]"
                          : isBooked
                          ? "border-transparent bg-muted/30"
                          : "border-border/50 hover:border-primary/40 hover:bg-primary/5 cursor-pointer"
                      }`}
                    >
                      {mock.map((apt) => renderAppointmentBlock({ ...apt, doctorName: apt.doctorName }, slotKey, "mock"))}
                      {booked.map((b) => renderAppointmentBlock({ ...b }, slotKey, "booked"))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Booking Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/20 backdrop-blur-md z-50" onClick={() => setShowModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="bg-card rounded-2xl shadow-xl border w-full max-w-md p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-foreground">Book Appointment</h2>
                  <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-4">
                  {selectedSlot && (
                    <div className="p-3 rounded-xl bg-primary/5 border border-primary/15 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Clock className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{selectedSlot.time}</p>
                        <p className="text-xs text-muted-foreground">{selectedSlot.date}</p>
                      </div>
                    </div>
                  )}
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Select Patient</Label>
                    <select value={selectedPatient} onChange={(e) => setSelectedPatient(e.target.value)}
                      className="w-full rounded-xl bg-muted/50 border border-border px-3 h-10 mt-1.5 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                      <option value="">Choose a patient...</option>
                      {(Array.isArray(patients) ? patients : []).map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Select Doctor</Label>
                    <select value={selectedDoctor} onChange={(e) => setSelectedDoctor(e.target.value)} disabled={!!doctorId}
                      className="w-full rounded-xl bg-muted/50 border border-border px-3 h-10 mt-1.5 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60">
                      <option value="">Choose a doctor...</option>
                      {(Array.isArray(doctorsList) ? doctorsList : []).map((d: any) => <option key={d.id} value={d.id}>{d.name} — {d.specialization}</option>)}
                    </select>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Appointment Type</Label>
                    <select value={appointmentType} onChange={(e) => setAppointmentType(e.target.value)}
                      className="w-full rounded-xl bg-muted/50 border border-border px-3 h-10 mt-1.5 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                      <option value="">Select type...</option>
                      {treatmentTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                    {appointmentType && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${getColorForTreatment(appointmentType).dot}`} />
                        <span className={`text-xs font-medium ${getColorForTreatment(appointmentType).text}`}>{appointmentType}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1 rounded-xl h-10">Cancel</Button>
                  <Button onClick={handleBook} disabled={!selectedPatient || !selectedDoctor || !appointmentType}
                    className="flex-1 rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground border-0 h-10 shadow-sm">
                    Book Appointment
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
