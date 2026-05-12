import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Calendar, Clock, FileText, Activity, Shield, 
  ChevronLeft, ArrowRight, User, Phone, MapPin, 
  Droplets, AlertCircle, TrendingUp,
  Pill, Eye, X
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/ui/GlassCard";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { MedicalAlertSentinel } from "@/components/ui/MedicalAlertSentinel";

export default function PatientTimeline() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [data, setData] = useState<any>(null);
  const [patient, setPatient] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [viewRx, setViewRx] = useState<any | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!patientId) return;
      try {
        setIsLoading(true);
        const [patientInfo, history] = await Promise.all([
          api.getPatientById(patientId),
          api.getFullPatientHistory(patientId)
        ]);
        setPatient(patientInfo);
        setData(history);
      } catch (err) {
        toast({ title: "Error", description: "Failed to load patient history", variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [patientId, toast]);

  if (isLoading) {
    return (
      <DoctorLayout title="Loading Timeline...">
        <div className="flex items-center justify-center py-24">
           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      </DoctorLayout>
    );
  }

  // Combine appointments and medical history into one sorted timeline
  const timelineEvents = [
    ...(data?.appointments || []).map((a: any) => ({ ...a, type: 'appointment', sortDate: new Date(a.date) })),
    ...(data?.medicalHistory || []).map((m: any) => ({ ...m, type: 'medical', sortDate: new Date(m.date) })),
    ...(data?.prescriptions || []).map((p: any) => ({ ...p, type: 'prescription', sortDate: new Date(p.date) }))
  ].sort((a, b) => b.sortDate.getTime() - a.sortDate.getTime());

  return (
    <DoctorLayout title="Patient Clinical Journey" subtitle={`${patient?.name} — ${patientId}`}>
      <div className="space-y-8">
        <div className="grid lg:grid-cols-4 gap-8">
           {/* Patient Quick Profile */}
           <div className="space-y-6">
              <GlassCard className="p-0 overflow-hidden">
                 <div className="bg-gradient-to-br from-primary to-accent p-6 text-white text-center relative overflow-hidden">
                    <div className="relative z-10">
                       <div className="w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-md mx-auto mb-4 flex items-center justify-center text-3xl font-black shadow-lg">
                          {patient?.name?.split(" ").map((n: any) => n[0]).join("")}
                       </div>
                       <h3 className="text-xl font-black">{patient?.name}</h3>
                       <MedicalAlertSentinel isSentinel={patient?.isSentinel} compact />
                       <p className="text-xs font-bold opacity-80 uppercase tracking-widest">{patient?.gender} • {patient?.age} Years</p>
                    </div>
                    <div className="absolute top-0 right-0 p-4 opacity-20"><TrendingUp className="w-16 h-16" /></div>
                 </div>
                 <div className="p-6 space-y-4">
                    <div className="flex items-center gap-3">
                       <div className="p-2 rounded-xl bg-muted"><Phone className="w-4 h-4 text-primary" /></div>
                       <div className="text-[11px] font-black uppercase tracking-tight text-foreground truncate">{patient?.phone}</div>
                    </div>
                    <div className="flex items-center gap-3">
                       <div className="p-2 rounded-xl bg-muted"><Droplets className="w-4 h-4 text-rose-500" /></div>
                       <div className="text-[11px] font-black uppercase tracking-tight text-foreground">{patient?.bloodGroup} Type</div>
                    </div>
                    <div className="flex items-center gap-3">
                       <div className="p-2 rounded-xl bg-muted"><MapPin className="w-4 h-4 text-emerald-500" /></div>
                       <div className="text-[11px] font-medium text-muted-foreground truncate">{patient?.address}</div>
                    </div>
                 </div>
              </GlassCard>

              <GlassCard className="p-5 border-transparent bg-primary/5">
                 <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-4">Clinical Quick Stats</h4>
                 <div className="space-y-3">
                    <div className="flex justify-between items-center bg-white/40 dark:bg-black/20 p-2.5 rounded-xl border border-white">
                       <span className="text-[10px] font-black text-muted-foreground">Visits</span>
                       <span className="text-sm font-black text-foreground">{data?.appointments?.length}</span>
                    </div>
                    <div className="flex justify-between items-center bg-white/40 dark:bg-black/20 p-2.5 rounded-xl border border-white">
                       <span className="text-[10px] font-black text-muted-foreground">Records</span>
                       <span className="text-sm font-black text-foreground">{data?.medicalHistory?.length}</span>
                    </div>
                 </div>
              </GlassCard>

              <Button onClick={() => navigate(-1)} variant="ghost" className="w-full rounded-2xl gap-2 font-bold text-muted-foreground text-xs uppercase tracking-widest h-12">
                 <ChevronLeft className="w-4 h-4" /> Back to List
              </Button>
           </div>

           {/* Timeline Feed */}
           <div className="lg:col-span-3 space-y-6">
              <div className="flex items-center justify-between mb-2">
                 <h2 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-3">
                    <Activity className="w-6 h-6 text-primary" /> Multi-Phase Timeline
                 </h2>
                 <Badge className="bg-emerald-500/10 text-emerald-500 border-0 font-black px-4 py-1.5 rounded-full uppercase tracking-tighter text-[10px]">
                    Comprehensive Synchronized Data
                 </Badge>
              </div>

              {timelineEvents.length === 0 ? (
                <GlassCard className="py-24 text-center border-dashed">
                   <AlertCircle className="w-12 h-12 text-muted-foreground opacity-20 mx-auto mb-4" />
                   <p className="text-sm font-black text-muted-foreground uppercase tracking-widest">No clinical history found</p>
                </GlassCard>
              ) : (
                <div className="relative pl-8 space-y-8 before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-primary before:via-accent before:to-muted">
                   {timelineEvents.map((event, i) => (
                     <motion.div 
                        key={i} 
                        initial={{ opacity: 0, x: -20 }} 
                        animate={{ opacity: 1, x: 0 }} 
                        transition={{ delay: i * 0.05 }}
                        className="relative"
                     >
                        <div className={`absolute -left-8 top-1.5 w-7 h-7 rounded-full border-4 border-background flex items-center justify-center shadow-lg transition-transform hover:scale-125 z-10 ${
                          event.type === 'appointment' ? 'bg-primary text-white' : 
                          event.type === 'prescription' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                        }`}>
                           {event.type === 'appointment' ? <Clock className="w-3 h-3" /> : 
                            event.type === 'prescription' ? <Pill className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                        </div>
                        <GlassCard className="p-6 hover-lift border-primary/5 hover:border-primary/20">
                           <div className="flex flex-col md:flex-row justify-between mb-4 gap-4">
                              <div className="flex items-center gap-3">
                                 <Badge className={`rounded-xl border-0 font-black uppercase tracking-widest text-[9px] px-3 py-1 ${
                                   event.type === 'appointment' ? 'bg-primary/10 text-primary' : 
                                   event.type === 'prescription' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                                 }`}>
                                    {event.type === 'appointment' ? 'Visit' : 
                                     event.type === 'prescription' ? 'Prescription' : 'Record'}
                                 </Badge>
                                 <h4 className="text-lg font-black text-foreground tracking-tight leading-none">
                                    {event.type === 'appointment' ? event.treatmentType : 
                                     event.type === 'prescription' ? 'Medicine Prescription' : event.condition}
                                 </h4>
                              </div>
                              <span className="text-[10px] font-black text-muted-foreground bg-muted p-2 rounded-xl flex items-center gap-1.5">
                                 <Calendar className="w-3 h-3" /> {event.date} {event.timeSlot && `• ${event.timeSlot}`}
                              </span>
                           </div>
                           
                           <div className="bg-muted/30 rounded-2xl p-4 border border-border/40">
                              <p className="text-sm font-medium text-foreground/80 leading-relaxed italic">
                                 &ldquo;{event.type === 'prescription' ? `Issued medicines for ${event.doctorName || 'patient'}` : (event.notes || 'No clinical remarks documented for this event.')}&rdquo;
                              </p>
                              {event.type === 'prescription' && (
                                <Button size="sm" variant="outline" className="mt-3 rounded-xl border-emerald-500/20 text-emerald-600 bg-emerald-500/5 hover:bg-emerald-500/10 h-8 gap-2"
                                  onClick={() => setViewRx(event)}>
                                  <Eye className="w-3.5 h-3.5" /> View Prescription
                                </Button>
                              )}
                              {event.doctorName && (
                                <div className="mt-4 flex items-center gap-2 pt-4 border-t border-border/40">
                                   <div className="w-6 h-6 rounded-lg bg-primary/20 flex items-center justify-center font-black text-[9px] text-primary">DR</div>
                                   <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Attending: Dr. {event.doctorName}</span>
                                </div>
                              )}
                           </div>
                        </GlassCard>
                     </motion.div>
                   ))}
                </div>
              )}
           </div>
        </div>
      </div>
      <Dialog open={!!viewRx} onOpenChange={() => setViewRx(null)}>
        <DialogContent className="rounded-3xl max-w-lg p-0 overflow-hidden border-none shadow-3d">
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-white text-center relative">
            <div className="absolute top-4 right-4">
              <button onClick={() => setViewRx(null)} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="w-16 h-16 rounded-3xl bg-white/20 backdrop-blur-md mx-auto mb-3 flex items-center justify-center text-2xl shadow-lg">💊</div>
            <h2 className="text-xl font-bold tracking-tight">Prescription Details</h2>
            <p className="text-white/80 text-[10px] font-black uppercase tracking-widest mt-1">Gouravi Dental Care</p>
          </div>
          
          <div className="p-6 space-y-6 bg-card">
            <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-muted/50 border border-border/50">
              <div>
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-wider mb-0.5">Patient</p>
                <p className="text-sm font-bold text-foreground">{patient?.name}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-wider mb-0.5">Doctor</p>
                <p className="text-sm font-bold text-foreground">{viewRx?.doctorName || 'Doctor'}</p>
                <p className="text-[10px] text-muted-foreground font-medium">{viewRx?.date}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-[10px] font-black uppercase text-emerald-600 tracking-[0.2em] px-1">Rx Medications</h3>
              <div className="space-y-2">
                {viewRx?.medicines && (typeof viewRx.medicines === 'string' ? JSON.parse(viewRx.medicines) : viewRx.medicines).map((med: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3.5 rounded-2xl border border-border/40 bg-white/40 dark:bg-black/10">
                    <div>
                      <p className="text-xs font-bold text-foreground">{med.name}</p>
                      <p className="text-[10px] font-semibold text-emerald-600 mt-0.5 uppercase tracking-tighter">{med.dosage} • {med.duration}</p>
                    </div>
                    <div className="px-2.5 py-1 rounded-lg bg-muted text-[10px] font-black">
                      QTY: {med.quantity}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {viewRx?.totalAmount > 0 && (
              <div className="flex justify-between items-center p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20">
                <span className="text-xs font-black text-foreground uppercase tracking-wider">Total Amount</span>
                <span className="text-lg font-black text-emerald-600 tracking-tighter">₹{parseFloat(viewRx.totalAmount).toLocaleString()}</span>
              </div>
            )}

            <div className="pt-4 border-t border-dashed flex items-center justify-between">
              <div className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-tighter leading-tight">
                <p>Digital RX ID: {viewRx?.id}</p>
                <p>System Verified • SmileCare</p>
              </div>
              <div className="h-10 w-24 border-b-2 border-emerald-500/20 flex items-center justify-center italic text-muted-foreground text-[9px] font-black opacity-30 uppercase">
                Signed
              </div>
            </div>

            <Button onClick={() => setViewRx(null)} className="w-full rounded-2xl bg-emerald-600 text-white border-0 h-11 font-black uppercase tracking-widest text-xs">
              Close Record
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DoctorLayout>
  );
}
