import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Save, RotateCcw, Activity, Search, AlertCircle, ChevronLeft } from "lucide-react";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { GlassCard } from "@/components/ui/GlassCard";
import { Badge } from "@/components/ui/badge";

const initialToothData: ToothInfo[] = Array.from({ length: 32 }, (_, i) => {
  const quadrant = Math.floor(i / 8) + 1;
  const num = (i % 8) + 1;
  return { id: `${quadrant}${num}`, name: `Tooth ${quadrant}${num}`, status: "normal" };
});

interface ToothInfo {
  id: string;
  name: string;
  status: string;
  notes?: string;
  treatment?: string;
}

export default function DoctorDentalChart() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [teeth, setTeeth] = useState<ToothInfo[]>(initialToothData);
  const [selectedTooth, setSelectedTooth] = useState<ToothInfo | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [treatment, setTreatment] = useState("");
  const [notes, setNotes] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [patient, setPatient] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem("doctorAuthToken")) {
      navigate("/doctor/login");
      return;
    }

    const fetchData = async () => {
      if (!patientId) return;
      try {
        setIsLoading(true);
        // Fetch patient info and dental chart
        const [patientData, chartData] = await Promise.all([
          api.getPatientById(patientId),
          api.getDentalChart(patientId)
        ]);
        
        setPatient(patientData);
        
        // Merge chart data with initial tooth structure
        if (chartData && chartData.length > 0) {
          const mergedTeeth = initialToothData.map(t => {
            const dbTooth = chartData.find((dbT: any) => dbT.toothId === t.id);
            return dbTooth ? { ...t, status: dbTooth.status, notes: dbTooth.notes, treatment: dbTooth.treatment } : t;
          });
          setTeeth(mergedTeeth);
        }
      } catch (err) {
        console.error("Failed to fetch dental data:", err);
        toast({ title: "Error", description: "Could not load patient data", variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [patientId, navigate, toast]);

  const handleToothClick = (tooth: ToothInfo) => {
    setSelectedTooth(tooth);
    setNewStatus(tooth.status || "normal");
    setTreatment(tooth.treatment || "");
    setNotes(tooth.notes || "");
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!selectedTooth || !patientId) return;
    
    setIsSaving(true);
    try {
      await api.updateDentalChart(patientId, {
        toothId: selectedTooth.id,
        status: newStatus,
        treatment: treatment,
        notes: notes
      });
      
      setTeeth(prev => prev.map(t => t.id === selectedTooth.id ? { ...t, status: newStatus, treatment, notes } : t));
      toast({ title: "Clinical Update Saved", description: `Tooth ${selectedTooth.id} status is now ${newStatus.toUpperCase()}` });
      setShowModal(false);
    } catch (err) {
      toast({ title: "Save Failed", description: "Could not sync with server", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const getToothColor = (status: string) => {
    switch (status) {
      case "treated": return "fill-emerald-400 stroke-emerald-600 dark:fill-emerald-500/80";
      case "pending": return "fill-amber-400 stroke-amber-600 dark:fill-amber-500/80";
      default: return "fill-muted stroke-muted-foreground/30 dark:fill-white/5";
    }
  };

  const upperRight = (Array.isArray(teeth) ? teeth : []).filter((t) => t.id.startsWith("1"));
  const upperLeft = (Array.isArray(teeth) ? teeth : []).filter((t) => t.id.startsWith("2"));
  const lowerLeft = (Array.isArray(teeth) ? teeth : []).filter((t) => t.id.startsWith("3"));
  const lowerRight = (Array.isArray(teeth) ? teeth : []).filter((t) => t.id.startsWith("4"));

  const ToothSVG = ({ tooth, isUpper }: { tooth: ToothInfo; isUpper: boolean }) => {
    const isSelected = selectedTooth?.id === tooth.id;
    return (
      <motion.button
        onClick={() => handleToothClick(tooth)}
        whileHover={{ scale: 1.2, zIndex: 10 }}
        whileTap={{ scale: 0.9 }}
        className={`group relative transition-all ${isSelected ? 'ring-2 ring-primary ring-offset-4 ring-offset-background rounded-full' : ''}`}
      >
        <svg width="34" height="44" viewBox="0 0 40 50" className={`transition-all duration-500 ${getToothColor(tooth.status)} drop-shadow-sm hover:drop-shadow-glow`}>
          {isUpper ? (
            <path d="M20 2 C15 2 10 5 8 12 C6 19 6 28 10 35 C14 42 18 46 20 48 C22 46 26 42 30 35 C34 28 34 19 32 12 C30 5 25 2 20 2 Z" strokeWidth="2.5" />
          ) : (
            <path d="M20 48 C15 48 10 45 8 38 C6 31 6 22 10 15 C14 8 18 4 20 2 C22 4 26 8 30 15 C34 22 34 31 32 38 C30 45 25 48 20 48 Z" strokeWidth="2.5" />
          )}
        </svg>
        <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] font-black group-hover:text-primary transition-colors text-muted-foreground opacity-60 tracking-tighter">{tooth.id}</span>
      </motion.button>
    );
  };

  if (isLoading) {
    return (
      <DoctorLayout title="Loading Chart...">
        <div className="flex items-center justify-center py-24">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse" />
            <div className="absolute inset-0 rounded-full border-4 border-t-primary animate-spin" />
          </div>
        </div>
      </DoctorLayout>
    );
  }

  return (
    <DoctorLayout title={`Tooth Chart — ${patient?.name || 'Patient'}`} subtitle={`Patient ID: ${patientId} • Interactive clinical mapping`}>
      <div className="space-y-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Dashboard Panel */}
          <div className="space-y-6">
            <GlassCard delay={0.1} className="p-6">
               <h3 className="text-lg font-black text-foreground mb-4 uppercase tracking-tight flex items-center gap-2">
                 <Activity className="w-5 h-5 text-primary" /> Visual Legend
               </h3>
               <div className="space-y-4">
                  {[
                    { label: "Healthy / Normal", color: "bg-muted border-muted-foreground/30", count: (Array.isArray(teeth) ? teeth : []).filter((t: any) => t.status === 'normal' || !t.status).length },
                    { label: "Completed Treatment", color: "bg-emerald-400 border-emerald-600", count: (Array.isArray(teeth) ? teeth : []).filter((t: any) => t.status === 'treated').length },
                    { label: "Action Required", color: "bg-amber-400 border-amber-600", count: (Array.isArray(teeth) ? teeth : []).filter((t: any) => t.status === 'pending').length },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 ${item.color} shadow-sm group-hover:scale-110 transition-transform`} />
                        <span className="text-xs font-bold text-muted-foreground group-hover:text-foreground transition-colors">{item.label}</span>
                      </div>
                      <span className="text-xs font-black text-primary bg-primary/10 px-2 py-0.5 rounded-lg">{item.count}</span>
                    </div>
                  ))}
               </div>
            </GlassCard>

            <GlassCard delay={0.2} className="bg-primary/5 border-primary/20">
               <h4 className="text-xs font-black uppercase tracking-widest text-primary mb-3">Clinical Action</h4>
               <p className="text-xs text-muted-foreground font-medium leading-relaxed mb-4">Click on any tooth to view history or record new treatment findings.</p>
               <Button onClick={() => navigate(-1)} variant="outline" className="w-full h-10 rounded-xl border-primary/20 text-xs font-bold gap-2">
                  <ChevronLeft className="w-4 h-4" /> Back to Dashboard
               </Button>
            </GlassCard>
          </div>

          {/* Interactive Chart */}
          <GlassCard delay={0.3} className="lg:col-span-3 min-h-[600px] flex flex-col items-center justify-center bg-gradient-to-br from-white/40 via-background to-primary/5">
             <div className="relative w-translate-y-8">
                {/* Visual labels */}
                <div className="absolute -left-12 top-0 bottom-0 flex flex-col justify-between py-12 pointer-events-none">
                   <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 -rotate-90">Upper Maxilla</p>
                   <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 -rotate-90">Mandible</p>
                </div>

                <div className="space-y-16">
                  {/* Upper Jaw */}
                  <div className="space-y-6">
                    <div className="flex gap-4 justify-center items-end">
                      <div className="flex gap-2.5 items-end">{upperRight.map((t) => <ToothSVG key={t.id} tooth={t} isUpper={true} />)}</div>
                      <div className="h-16 w-px bg-gradient-to-b from-transparent via-border to-transparent mx-2" />
                      <div className="flex gap-2.5 items-end">{upperLeft.map((t) => <ToothSVG key={t.id} tooth={t} isUpper={true} />)}</div>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="relative py-4">
                     <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-dashed border-border" /></div>
                     <div className="relative flex justify-center"><span className="bg-background px-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Occlusal Plane</span></div>
                  </div>

                  {/* Lower Jaw */}
                  <div className="space-y-6">
                    <div className="flex gap-4 justify-center items-start">
                      <div className="flex gap-2.5 items-start">{lowerRight.map((t) => <ToothSVG key={t.id} tooth={t} isUpper={false} />)}</div>
                      <div className="h-16 w-px bg-gradient-to-b from-transparent via-border to-transparent mx-2" />
                      <div className="flex gap-2.5 items-start">{lowerLeft.map((t) => <ToothSVG key={t.id} tooth={t} isUpper={false} />)}</div>
                    </div>
                  </div>
                </div>
             </div>
          </GlassCard>
        </div>
      </div>

      <AnimatePresence>
        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogContent className="rounded-3xl border-primary/20 shadow-2xl glass-card-strong max-w-md">
            <DialogHeader className="mb-6">
               <Badge className="w-fit mb-2 bg-primary/20 text-primary border-0 font-black">TOOTH {selectedTooth?.id}</Badge>
               <DialogTitle className="text-2xl font-black text-foreground tracking-tight">{selectedTooth?.name}</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Current State</Label>
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full border border-border/60 rounded-xl px-3 py-2.5 text-sm bg-background/50 font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all">
                    <option value="normal">Healthy / Normal</option>
                    <option value="treated">Treated</option>
                    <option value="pending">Treatment Needed</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Last Procedure</Label>
                  <select value={treatment} onChange={(e) => setTreatment(e.target.value)}
                    className="w-full border border-border/60 rounded-xl px-3 py-2.5 text-sm bg-background/50 font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all">
                    <option value="">None / Routine</option>
                    <option value="filling">Composite Filling</option>
                    <option value="extraction">Tooth Extraction</option>
                    <option value="root_canal">Endodontic (RCT)</option>
                    <option value="crown">Prosthetic Crown</option>
                    <option value="cleaning">Debridement</option>
                  </select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Clinical Observations</Label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Enter detailed findings..." className="rounded-2xl border-border/60 bg-background/50 font-medium placeholder:font-normal" rows={4} />
              </div>
            </div>

            <DialogFooter className="mt-8 gap-3 sm:gap-0">
              <Button variant="ghost" onClick={() => setShowModal(false)} className="rounded-xl font-bold">Cancel</Button>
              <Button disabled={isSaving} onClick={handleSave} className="bg-primary text-primary-foreground font-black uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl transition-all h-11 flex-1">
                {isSaving ? "Saving Clinical Site..." : <><Save className="w-4 h-4 mr-2" /> Sync Dental Chart</>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </AnimatePresence>
    </DoctorLayout>
  );
}
