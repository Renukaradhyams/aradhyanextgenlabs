import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  User, Phone, Mail, MapPin, Calendar, Clock, 
  ChevronLeft, Edit2, Save, X, Activity, FileText, 
  History, AlertCircle, Plus, MessageSquare, Send, CheckCircle2, Stethoscope
} from "lucide-react";
import { MedicalAlertSentinel } from "@/components/ui/MedicalAlertSentinel";
import { motion, AnimatePresence } from "framer-motion";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const initialToothData = Array.from({ length: 32 }, (_, i) => {
  const quadrant = Math.floor(i / 8) + 1;
  const num = (i % 8) + 1;
  return { id: `${quadrant}${num}`, name: `Tooth ${quadrant}${num}`, status: "normal" };
});

export default function StaffPatientDetail() {
  const { id: patientId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [patient, setPatient] = useState<any>(null);
  const [history, setHistory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  
  // Dental Chart State
  const [teeth, setTeeth] = useState<any[]>(initialToothData);
  const [selectedTooth, setSelectedTooth] = useState<any>(null);
  const [showToothModal, setShowToothModal] = useState(false);
  const [toothStatus, setToothStatus] = useState("normal");
  const [toothTreatment, setToothTreatment] = useState("");
  const [toothNotes, setToothNotes] = useState("");
  const [isSavingTooth, setIsSavingTooth] = useState(false);
  
  // Medical History State
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState<any>(null);
  const [historyForm, setHistoryForm] = useState({ condition: "", notes: "", date: "" });
  const [isSavingHistory, setIsSavingHistory] = useState(false);

  const fetchData = async () => {
    if (!patientId) return;
    try {
      setLoading(true);
      const [pData, hData, cData] = await Promise.all([
        api.getPatientById(patientId),
        api.getFullPatientHistory(patientId),
        api.getDentalChart(patientId)
      ]);
      
      const flatPatient = pData.data || pData;
      setPatient(flatPatient);
      setEditForm(flatPatient);
      setHistory(hData);
      
      if (cData && Array.isArray(cData)) {
        const mergedTeeth = initialToothData.map(t => {
          const dbTooth = cData.find((dbT: any) => dbT.toothId === t.id);
          return dbTooth ? { ...t, status: dbTooth.status, notes: dbTooth.notes, treatment: dbTooth.treatment } : t;
        });
        setTeeth(mergedTeeth);
      }
    } catch (err) {
      console.error("Staff: failed to fetch patient details:", err);
      toast({ title: "Error", description: "Failed to load patient records", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("staffAuthToken")) navigate("/staff/login");
    fetchData();
  }, [patientId]);

  const handleUpdatePatient = async () => {
    if (!patientId) return;
    try {
      setLoading(true);
      await api.updatePatient(patientId, editForm);
      setPatient(editForm);
      setIsEditing(false);
      toast({ title: "Updated", description: "Patient information updated successfully" });
    } catch (err) {
      toast({ title: "Error", description: "Failed to update patient", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleToothClick = (tooth: any) => {
    setSelectedTooth(tooth);
    setToothStatus(tooth.status || "normal");
    setToothTreatment(tooth.treatment || "");
    setToothNotes(tooth.notes || "");
    setShowToothModal(true);
  };

  const handleSaveTooth = async () => {
    if (!selectedTooth || !patientId) return;
    setIsSavingTooth(true);
    try {
      await api.updateDentalChart(patientId, {
        toothId: selectedTooth.id,
        status: toothStatus,
        treatment: toothTreatment,
        notes: toothNotes
      });
      
      setTeeth(prev => prev.map(t => t.id === selectedTooth.id ? { ...t, status: toothStatus, treatment: toothTreatment, notes: toothNotes } : t));
      toast({ title: "Chart Updated", description: `Tooth ${selectedTooth.id} updated` });
      setShowToothModal(false);
    } catch (err) {
      toast({ title: "Error", description: "Failed to update chart", variant: "destructive" });
    } finally {
      setIsSavingTooth(false);
    }
  };

  const getToothColor = (status: string) => {
    switch (status) {
      case "treated": return "fill-emerald-400 stroke-emerald-600";
      case "pending": return "fill-amber-400 stroke-amber-600";
      default: return "fill-muted stroke-muted-foreground/30";
    }
  };

  const handleOpenHistoryModal = (item: any = null) => {
    if (item) {
      setSelectedHistory(item);
      setHistoryForm({ 
        condition: item.condition_name || item.condition, 
        notes: item.notes || "", 
        date: item.date 
      });
    } else {
      setSelectedHistory(null);
      setHistoryForm({ condition: "", notes: "", date: new Date().toISOString().split('T')[0] });
    }
    setShowHistoryModal(true);
  };

  const handleSaveHistory = async () => {
    if (!patientId) return;
    setIsSavingHistory(true);
    try {
      if (selectedHistory) {
        await api.updateMedicalHistory(selectedHistory.id, historyForm);
        toast({ title: "Updated", description: "Medical record updated" });
      } else {
        await api.addMedicalHistory(patientId, historyForm);
        toast({ title: "Added", description: "New medical record added" });
      }
      setShowHistoryModal(false);
      fetchData(); // Refresh history
    } catch (err) {
      toast({ title: "Error", description: "Failed to save record", variant: "destructive" });
    } finally {
      setIsSavingHistory(false);
    }
  };

  const handleDeleteHistory = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      await api.deleteMedicalHistory(id);
      toast({ title: "Deleted", description: "Medical record removed" });
      fetchData();
    } catch (err) {
      toast({ title: "Error", description: "Failed to delete record", variant: "destructive" });
    }
  };

  const ToothSVG = ({ tooth, isUpper }: { tooth: any; isUpper: boolean }) => (
    <motion.button
      onClick={() => handleToothClick(tooth)}
      whileHover={{ scale: 1.2, zIndex: 10 }}
      whileTap={{ scale: 0.9 }}
      className="group relative"
    >
      <svg width="28" height="36" viewBox="0 0 40 50" className={cn("transition-all", getToothColor(tooth.status))}>
        {isUpper ? (
          <path d="M20 2 C15 2 10 5 8 12 C6 19 6 28 10 35 C14 42 18 46 20 48 C22 46 26 42 30 35 C34 28 34 19 32 12 C30 5 25 2 20 2 Z" strokeWidth="2.5" />
        ) : (
          <path d="M20 48 C15 48 10 45 8 38 C6 31 6 22 10 15 C14 8 18 4 20 2 C22 4 26 8 30 15 C34 22 34 31 32 38 C30 45 25 48 20 48 Z" strokeWidth="2.5" />
        )}
      </svg>
      <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[8px] font-bold text-muted-foreground">{tooth.id}</span>
    </motion.button>
  );

  if (loading && !patient) {
    return (
      <StaffLayout title="Loading...">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </StaffLayout>
    );
  }

  return (
    <StaffLayout title="Patient Details" subtitle={`Managing records for ${patient?.name}`}>
      <div className="flex flex-col gap-6">
        {/* Top Header Card */}
        <div className="bg-card rounded-2xl border p-6 flex flex-col md:flex-row gap-6 items-start">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-3xl font-bold uppercase shrink-0">
            {patient?.name?.split(" ").map((n: string) => n[0]).join("")}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between gap-4 mb-2">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-foreground">{patient?.name}</h1>
                <MedicalAlertSentinel isSentinel={patient?.isSentinel} compact />
              </div>
              <div className="flex gap-2">
                {!isEditing ? (
                  <Button variant="outline" size="sm" onClick={() => setIsEditing(true)} className="rounded-xl gap-2">
                    <Edit2 className="h-4 w-4" /> Edit Profile
                  </Button>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)} className="rounded-xl">
                      <X className="h-4 w-4 mr-2" /> Cancel
                    </Button>
                    <Button size="sm" onClick={handleUpdatePatient} className="rounded-xl bg-success hover:bg-success/90">
                      <Save className="h-4 w-4 mr-2" /> Save Changes
                    </Button>
                  </>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Patient ID</p>
                <p className="text-sm font-medium font-mono">{patient?.id}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Status</p>
                <Badge variant={patient?.status === "Active" ? "default" : "secondary"} className="rounded-lg">
                  {patient?.status || "Active"}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Registered On</p>
                <p className="text-sm font-medium">{patient?.registeredDate || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Assigned Doctor</p>
                <p className="text-sm font-medium">{patient?.doctorName || "Unassigned"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content Tabs */}
        <Tabs defaultValue="info" className="space-y-6">
          <TabsList className="bg-muted p-1 rounded-xl w-fit">
            <TabsTrigger value="info" className="rounded-lg gap-2"><User className="h-4 w-4" /> Information</TabsTrigger>
            <TabsTrigger value="history" className="rounded-lg gap-2"><History className="h-4 w-4" /> History</TabsTrigger>
            <TabsTrigger value="chart" className="rounded-lg gap-2"><Activity className="h-4 w-4" /> Dental Chart</TabsTrigger>
            <TabsTrigger value="comms" className="rounded-lg gap-2"><MessageSquare className="h-4 w-4" /> Communications</TabsTrigger>
          </TabsList>

          <TabsContent value="info">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-card rounded-2xl border p-6 space-y-4">
                <h3 className="text-lg font-bold flex items-center gap-2"><User className="h-5 w-5 text-primary" /> Personal Information</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">Full Name</label>
                      <Input 
                        disabled={!isEditing} 
                        value={editForm.name || ""} 
                        onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                        className="rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">Age</label>
                      <Input 
                        disabled={!isEditing} 
                        type="number" 
                        value={editForm.age || ""} 
                        onChange={(e) => setEditForm({...editForm, age: e.target.value})}
                        className="rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">Gender</label>
                      <select 
                        disabled={!isEditing}
                        value={editForm.gender || ""}
                        onChange={(e) => setEditForm({...editForm, gender: e.target.value})}
                        className="w-full rounded-xl border border-input bg-background px-3 h-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">Blood Group</label>
                      <Input 
                        disabled={!isEditing} 
                        value={editForm.bloodGroup || ""} 
                        onChange={(e) => setEditForm({...editForm, bloodGroup: e.target.value})}
                        className="rounded-xl"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-2xl border p-6 space-y-4">
                <h3 className="text-lg font-bold flex items-center gap-2"><Phone className="h-5 w-5 text-primary" /> Contact Details</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Phone Number</label>
                    <Input 
                      disabled={!isEditing} 
                      value={editForm.phone || ""} 
                      onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Email Address</label>
                    <Input 
                      disabled={!isEditing} 
                      type="email" 
                      value={editForm.email || ""} 
                      onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Address</label>
                    <Textarea 
                      disabled={!isEditing} 
                      value={editForm.address || ""} 
                      onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                      className="rounded-xl resize-none"
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-2xl border p-6 space-y-4">
                <div className="flex items-center justify-between">
                   <h3 className="text-lg font-bold flex items-center gap-2"><AlertCircle className="h-5 w-5 text-destructive" /> Clinical Safety</h3>
                   <div className="flex items-center gap-2 bg-destructive/5 px-3 py-1.5 rounded-xl border border-destructive/10">
                      <span className="text-[10px] font-bold text-destructive uppercase tracking-tighter">Sentinel Alert</span>
                      <input 
                        type="checkbox" 
                        checked={!!editForm.isSentinel}
                        disabled={!isEditing}
                        onChange={(e) => setEditForm({...editForm, isSentinel: e.target.checked ? 1 : 0})}
                        className="w-4 h-4 accent-destructive"
                      />
                   </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Activating the <strong>Sentinel Alert</strong> will place a high-priority red pulsing warning on every dashboard view for this patient. Use this for critical allergies or heart conditions.
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history">
            <div className="space-y-6">
              {/* Medical Profile Section */}
              <div className="bg-card rounded-2xl border overflow-hidden">
                <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
                  <h3 className="font-bold flex items-center gap-2 text-sm"><AlertCircle className="h-4 w-4 text-primary" /> Medical Profile / Conditions</h3>
                  <Button variant="ghost" size="sm" onClick={() => handleOpenHistoryModal()} className="h-7 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-primary/20 text-primary">
                    <Plus className="h-3 w-3 mr-1" /> Add Record
                  </Button>
                </div>
                <div className="p-0">
                  {history?.medicalHistory?.length > 0 ? (
                    <div className="divide-y">
                      {history.medicalHistory.map((item: any, idx: number) => (
                        <div key={idx} className="p-4 flex items-center justify-between hover:bg-muted/5 transition-colors">
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-foreground">{item.condition_name || item.condition}</p>
                            <p className="text-xs text-muted-foreground">{item.notes || "No additional notes"}</p>
                          </div>
                          <div className="flex items-center gap-4">
                            <p className="text-[10px] font-mono text-muted-foreground">{item.date}</p>
                            <div className="flex items-center gap-1">
                              <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/5"
                                onClick={() => handleOpenHistoryModal(item)}>
                                <Edit2 className="h-3.5 w-3.5" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/5"
                                onClick={() => handleDeleteHistory(item.id)}>
                                <X className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-muted-foreground text-sm">No medical conditions recorded</div>
                  )}
                </div>
              </div>

              <div className="bg-card rounded-2xl border overflow-hidden">
                <div className="p-4 border-b bg-muted/30">
                  <h3 className="font-bold flex items-center gap-2 text-sm"><Calendar className="h-4 w-4 text-primary" /> Appointment History</h3>
                </div>
                <div className="p-0">
                  {history?.appointments?.length > 0 ? (
                    <div className="divide-y">
                      {history.appointments.map((apt: any) => (
                        <div key={apt.id} className="p-4 flex items-center justify-between hover:bg-muted/10 transition-colors">
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-foreground">{apt.treatmentType}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-3">
                              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {apt.date}</span>
                              <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {apt.timeSlot}</span>
                              <span className="flex items-center gap-1"><Stethoscope className="h-3 w-3" /> {apt.doctorName}</span>
                            </p>
                          </div>
                          <Badge variant="outline" className="rounded-lg">{apt.status}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-muted-foreground text-sm">No appointment history found</div>
                  )}
                </div>
              </div>

              <div className="bg-card rounded-2xl border overflow-hidden">
                <div className="p-4 border-b bg-muted/30">
                  <h3 className="font-bold flex items-center gap-2 text-sm"><FileText className="h-4 w-4 text-primary" /> Prescription Records</h3>
                </div>
                <div className="p-0">
                  {history?.prescriptions?.length > 0 ? (
                    <div className="divide-y">
                      {history.prescriptions.map((pr: any) => (
                        <div key={pr.id} className="p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-mono text-muted-foreground uppercase">{pr.id}</p>
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                              <span className="font-bold">Dr. {pr.doctorName}</span> • <span>{pr.date}</span>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                             {(() => {
                               const meds = typeof pr.medicines === 'string' ? JSON.parse(pr.medicines || "[]") : (pr.medicines || []);
                               return meds.map((m: any, idx: number) => (
                                 <div key={idx} className="bg-muted/50 p-2 rounded-lg text-xs">
                                   <span className="font-bold">{m.name}</span> • {m.dosage} • {m.duration}
                                 </div>
                               ));
                             })()}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-muted-foreground text-sm">No prescriptions found</div>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="chart">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-card rounded-2xl border p-6 space-y-4">
                  <h3 className="font-bold text-sm uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary" /> Visual Legend
                  </h3>
                  <div className="flex items-center justify-between py-2">
                    <div className="text-center"><p className="text-[10px] text-muted-foreground uppercase mb-1 font-bold">Healthy</p>
                      <span className="text-xs font-bold">{(Array.isArray(teeth) ? teeth : []).filter(t => t.status === "normal").length}</span></div>
                    <div className="w-px h-8 bg-border/40" />
                    <div className="text-center"><p className="text-[10px] text-muted-foreground uppercase mb-1 font-bold">Treated</p>
                      <span className="text-xs font-bold">{(Array.isArray(teeth) ? teeth : []).filter(t => t.status === "treated").length}</span></div>
                    <div className="w-px h-8 bg-border/40" />
                    <div className="text-center"><p className="text-[10px] text-muted-foreground uppercase mb-1 font-bold">Pending</p>
                      <span className="text-xs font-bold">{(Array.isArray(teeth) ? teeth : []).filter(t => t.status === "pending").length}</span></div>
                  </div>
                </div>

                <div className="bg-primary/5 rounded-2xl border border-primary/20 p-6">
                  <h4 className="text-xs font-black uppercase text-primary mb-2">Staff Manual Entry</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Click on a tooth in the chart to record findings, treatments, or status updates assigned by the doctor.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-2 bg-card rounded-2xl border p-8 flex flex-col items-center justify-center">
                <div className="space-y-12">
                  <div className="flex gap-4 justify-center items-end">
                    <div className="flex gap-1.5 items-end">{(Array.isArray(teeth) ? teeth : []).filter(t => t.id.startsWith("1")).map(t => <ToothSVG key={t.id} tooth={t} isUpper />)}</div>
                    <div className="w-px h-12 bg-border mx-1" />
                    <div className="flex gap-1.5 items-end">{(Array.isArray(teeth) ? teeth : []).filter(t => t.id.startsWith("2")).map(t => <ToothSVG key={t.id} tooth={t} isUpper />)}</div>
                  </div>
                  <div className="w-full h-px border-t border-dashed border-border relative">
                    <span className="absolute left-1/2 -top-2.5 -translate-x-1/2 bg-card px-3 text-[9px] font-black uppercase text-muted-foreground tracking-widest">Occlusal Plan</span>
                  </div>
                  <div className="flex gap-4 justify-center items-start">
                    <div className="flex gap-1.5 items-start">{(Array.isArray(teeth) ? teeth : []).filter(t => t.id.startsWith("4")).map(t => <ToothSVG key={t.id} tooth={t} isUpper={false} />)}</div>
                    <div className="w-px h-12 bg-border mx-1" />
                    <div className="flex gap-1.5 items-start">{(Array.isArray(teeth) ? teeth : []).filter(t => t.id.startsWith("3")).map(t => <ToothSVG key={t.id} tooth={t} isUpper={false} />)}</div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="comms">
             <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-card rounded-2xl border p-6 space-y-6">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-green-500/10 text-green-600 flex items-center justify-center">
                         <MessageSquare className="w-5 h-5" />
                      </div>
                      <div>
                         <h3 className="text-lg font-bold">WhatsApp Integration</h3>
                         <p className="text-xs text-muted-foreground uppercase tracking-widest font-medium">One-Click Communications</p>
                      </div>
                   </div>

                   <div className="space-y-3">
                      {[
                        { 
                          title: "Appointment Reminder", 
                          msg: `Hi ${patient?.name}, this is a reminder for your appointment at Gouravi Dental Clinic scheduled for tomorrow. See you then!`,
                          icon: Send
                        },
                        { 
                          title: "Post-Treatment Care", 
                          msg: `Hi ${patient?.name}, thank you for visiting us. Hope you're feeling good. Remember to follow the procedure-specific care instructions provided.`,
                          icon: CheckCircle2
                        },
                        { 
                          title: "Feedback Request", 
                          msg: `Hi ${patient?.name}, we'd love to hear about your experience today. Please let us know if you have any feedback or discomfort!`,
                          icon: Activity
                        }
                      ].map((tmpl, i) => (
                        <div key={i} className="p-4 rounded-xl border bg-muted/30 hover:bg-muted/50 transition-colors group">
                           <div className="flex items-start justify-between mb-2">
                              <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                                 <tmpl.icon className="w-3 h-3" /> {tmpl.title}
                              </p>
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="h-7 text-[10px] gap-1 rounded-lg border-green-500/30 text-green-600 hover:bg-green-500 hover:text-white"
                                onClick={() => {
                                  window.open(`https://wa.me/${patient?.phone?.replace(/\s+/g, '')}?text=${encodeURIComponent(tmpl.msg)}`, '_blank');
                                }}
                              >
                                Send via WA
                              </Button>
                           </div>
                           <p className="text-xs text-muted-foreground line-clamp-2 italic">"{tmpl.msg}"</p>
                        </div>
                      ))}
                   </div>
                </div>

                <div className="bg-primary/5 rounded-2xl border border-primary/20 p-8 flex flex-col items-center justify-center text-center space-y-4">
                   <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <Mail className="w-8 h-8" />
                   </div>
                   <div className="space-y-1">
                      <h4 className="font-bold">Email Reminder Logs</h4>
                      <p className="text-xs text-muted-foreground">Automated 1-hour reminders are sent to {patient?.email || "N/A"}</p>
                   </div>
                   <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-widest px-3">Status: Monitoring Appts</Badge>
                </div>
             </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={showToothModal} onOpenChange={setShowToothModal}>
        <DialogContent className="rounded-3xl border-primary/20 shadow-2xl max-w-md">
          <DialogHeader>
            <Badge className="w-fit mb-2 bg-primary/20 text-primary border-0">TOOTH {selectedTooth?.id}</Badge>
            <DialogTitle className="text-xl font-bold">{selectedTooth?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Status</label>
                <select 
                  value={toothStatus} 
                  onChange={(e) => setToothStatus(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background/50 px-3 h-10 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                >
                  <option value="normal">Healthy / Normal</option>
                  <option value="treated">Treated</option>
                  <option value="pending">Treatment Needed</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Procedure</label>
                <select 
                  value={toothTreatment} 
                  onChange={(e) => setToothTreatment(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background/50 px-3 h-10 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                >
                  <option value="">None / Routine</option>
                  <option value="filling">Composite Filling</option>
                  <option value="extraction">Tooth Extraction</option>
                  <option value="root_canal">Root Canal (RCT)</option>
                  <option value="crown">Dental Crown</option>
                  <option value="cleaning">Polishing/Cleaning</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Manual Entry Notes</label>
              <Textarea 
                value={toothNotes} 
                onChange={(e) => setToothNotes(e.target.value)}
                placeholder="Enter doctor's findings or procedure notes..."
                className="rounded-xl bg-background/50 resize-none"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setShowToothModal(false)} className="rounded-xl font-bold">Cancel</Button>
            <Button disabled={isSavingTooth} onClick={handleSaveTooth} className="rounded-xl flex-1 bg-primary text-primary-foreground font-bold uppercase tracking-widest">
              {isSavingTooth ? "Saving..." : "Update Chart"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showHistoryModal} onOpenChange={setShowHistoryModal}>
        <DialogContent className="rounded-3xl border-primary/20 shadow-2xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {selectedHistory ? "Edit Medical Record" : "Add Medical Record"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Medical Condition</label>
              <Input 
                value={historyForm.condition} 
                onChange={(e) => setHistoryForm({...historyForm, condition: e.target.value})}
                placeholder="e.g. Hypertension, Diabetes, Penicillin Allergy"
                className="rounded-xl bg-background/50 h-11"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Date Reported</label>
              <Input 
                type="date"
                value={historyForm.date} 
                onChange={(e) => setHistoryForm({...historyForm, date: e.target.value})}
                className="rounded-xl bg-background/50 h-11"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Clinical Notes</label>
              <Textarea 
                value={historyForm.notes} 
                onChange={(e) => setHistoryForm({...historyForm, notes: e.target.value})}
                placeholder="Details of the condition or related observations..."
                className="rounded-xl bg-background/50 resize-none"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setShowHistoryModal(false)} className="rounded-xl font-bold">Cancel</Button>
            <Button disabled={isSavingHistory} onClick={handleSaveHistory} className="rounded-xl flex-1 bg-primary text-primary-foreground font-bold uppercase tracking-widest">
              {isSavingHistory ? "Saving..." : (selectedHistory ? "Update Record" : "Add Record")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </StaffLayout>
  );
}
