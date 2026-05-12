import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Save, Plus, Trash2, Search, X, Receipt, Eye } from "lucide-react";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface Medicine {
  id: string;
  name: string;
  type: string;
  price: number;
  stock: number;
}

interface SelectedMedicine {
  medicine: Medicine;
  dosage: string;
  duration: string;
  quantity: number;
}

export default function DoctorTreatmentNotes() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [patients, setPatients] = useState<any[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [diagnosis, setDiagnosis] = useState("");
  const [treatmentPlan, setTreatmentPlan] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const auth = JSON.parse(localStorage.getItem("doctorAuth") || '{}');
  const doctorId = auth.id;

  const fetchData = async () => {
    try {
      const [statsData, medData] = await Promise.all([
        api.getDoctorStats(doctorId),
        api.getMedicines()
      ]);
      setPatients(statsData.patients || []);
      setMedicines(Array.isArray(medData.data) ? medData.data : (Array.isArray(medData) ? medData : []));
      if (statsData.patients?.length > 0 && !selectedPatient) setSelectedPatient(statsData.patients[0]);
    } catch (err) {
      console.error("Doctor notes fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("doctorAuthToken")) navigate("/doctor/login");
    fetchData();
  }, [navigate]);

  // Smart prescription
  const [medSearch, setMedSearch] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedMeds, setSelectedMeds] = useState<SelectedMedicine[]>([]);
  const [showBill, setShowBill] = useState(false);
  const [showPrescription, setShowPrescription] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const suggestions = medSearch.length > 0
    ? (Array.isArray(medicines) ? medicines : []).filter((m) => m.name.toLowerCase().includes(medSearch.toLowerCase()))
    : [];

  const addMedicine = (med: Medicine) => {
    if (selectedMeds.some((s) => s.medicine.id === med.id)) return;
    setSelectedMeds([...selectedMeds, { medicine: med, dosage: "1-0-1", duration: "5 days", quantity: 10 }]);
    setMedSearch("");
    setShowSuggestions(false);
  };

  const removeMedicine = (id: string) => setSelectedMeds((Array.isArray(selectedMeds) ? selectedMeds : []).filter((s) => s.medicine.id !== id));

  const updateMed = (id: string, field: string, value: string | number) => {
    setSelectedMeds((Array.isArray(selectedMeds) ? selectedMeds : []).map((s) => s.medicine.id === id ? { ...s, [field]: value } : s));
  };

  const totalAmount = (Array.isArray(selectedMeds) ? selectedMeds : []).reduce((sum, s) => sum + s.medicine.price * s.quantity, 0);

  const handleSave = async () => {
    if (!selectedPatient || selectedMeds.length === 0) return;
    try {
      await api.createPrescription({
        patientId: selectedPatient.id,
        doctorId: doctorId,
        diagnosis,
        treatmentPlan,
        medicines: selectedMeds.map(s => ({
          id: s.medicine.id,
          name: s.medicine.name,
          dosage: s.dosage,
          duration: s.duration,
          quantity: s.quantity,
          price: s.medicine.price
        })),
        totalAmount
      });

      // Notify Pharmacist in real-time
      try {
        await api.createNotification({
          title: "New Prescription Created",
          message: `A new prescription has been issued for ${selectedPatient.name} by Dr. ${auth.name || 'Doctor'}. Please prepare the medications.`,
          type: "success",
          targetRole: "pharmacist",
          toUser: "all",
          priority: "urgent"
        });
      } catch (notifyErr) {
        console.error("Failed to notify pharmacist:", notifyErr);
      }

      toast({ title: "Prescription Created", description: `Saved for ${selectedPatient?.name}. Pharmacy notified.` });
      setDiagnosis("");
      setTreatmentPlan("");
      setSelectedMeds([]);
    } catch (err: any) {
      toast({ title: "Save Failed", description: err.message, variant: "destructive" });
    }
  };

  // Close suggestions on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setShowSuggestions(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <DoctorLayout title="Treatment Notes" subtitle="Diagnosis, prescription & billing">
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Patient List */}
        <div className="bg-card rounded-2xl border p-6">
          <h3 className="text-lg font-bold text-foreground mb-4">Select Patient</h3>
          <div className="space-y-2">
            {(Array.isArray(patients) ? patients : []).map((patient) => (
              <button key={patient.id} onClick={() => { setSelectedPatient(patient); setSelectedMeds([]); setDiagnosis(""); setTreatmentPlan(""); }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                  selectedPatient?.id === patient.id ? "bg-primary/10 border-l-4 border-primary" : "hover:bg-muted"
                }`}>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-sm font-medium uppercase">
                  {patient.name?.split(" ").map((n: string) => n[0]).join("")}
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">{patient.name}</p>
                  <p className="text-xs text-muted-foreground">{patient.age} years • {patient.gender}</p>
                </div>
              </button>
            ))}
            {(Array.isArray(patients) ? patients : []).length === 0 && <p className="text-center text-sm text-muted-foreground py-8">No patients available</p>}
          </div>
        </div>

        {/* Notes Form */}
        <div className="lg:col-span-2 space-y-6">
          {selectedPatient ? (
            <>
              {/* Patient Info */}
              <div className="bg-card rounded-2xl border p-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-xl font-bold uppercase">
                    {selectedPatient.name?.split(" ").map((n: string) => n[0]).join("")}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">{selectedPatient.name}</h2>
                    <p className="text-muted-foreground">{selectedPatient.age} years • {selectedPatient.gender} • {selectedPatient.phone}</p>
                    <Badge variant="outline" className={`mt-1 rounded-lg text-xs ${
                      selectedPatient.status === "Active" || !selectedPatient.status ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                    }`}>{selectedPatient.status || "Active"}</Badge>
                  </div>
                </div>
              </div>

              {/* Diagnosis */}
              <div className="bg-card rounded-2xl border p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Diagnosis & Treatment Plan</h3>
                <div className="space-y-4">
                  <div>
                    <Label>Diagnosis</Label>
                    <Textarea value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="Enter diagnosis details..." className="mt-1 rounded-xl" rows={3} />
                  </div>
                  <div>
                    <Label>Treatment Plan</Label>
                    <Textarea value={treatmentPlan} onChange={(e) => setTreatmentPlan(e.target.value)} placeholder="Enter treatment plan..." className="mt-1 rounded-xl" rows={3} />
                  </div>
                </div>
              </div>

              {/* Smart Prescription */}
              <div className="bg-card rounded-2xl border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-foreground">💊 Smart Prescription</h3>
                  {selectedMeds.length > 0 && (
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setShowPrescription(true)} className="rounded-xl">
                        <Eye className="w-4 h-4 mr-1" /> View Prescription
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setShowBill(true)} className="rounded-xl">
                        <Receipt className="w-4 h-4 mr-1" /> Generate Bill
                      </Button>
                    </div>
                  )}
                </div>

                {/* Medicine Search */}
                <div ref={searchRef} className="relative mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={medSearch}
                      onChange={(e) => { setMedSearch(e.target.value); setShowSuggestions(true); }}
                      onFocus={() => medSearch && setShowSuggestions(true)}
                      placeholder="Search medicine (e.g., Paracetamol, Amoxicillin...)"
                      className="pl-10 rounded-xl"
                    />
                  </div>
                  {showSuggestions && suggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-card border rounded-xl shadow-lg z-20 max-h-60 overflow-y-auto">
                      {suggestions.map((med) => {
                        const isSelected = selectedMeds.some((s) => s.medicine.id === med.id);
                        const matchIdx = med.name.toLowerCase().indexOf(medSearch.toLowerCase());
                        return (
                          <button key={med.id} onClick={() => !isSelected && addMedicine(med)}
                            disabled={isSelected}
                            className={`w-full flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors text-left border-b last:border-0 ${
                              isSelected ? "opacity-50 cursor-not-allowed" : ""
                            }`}>
                            <div>
                              <p className="text-sm font-medium text-foreground">
                                {matchIdx >= 0 ? (
                                  <>
                                    {med.name.slice(0, matchIdx)}
                                    <span className="bg-primary/20 text-primary font-semibold">{med.name.slice(matchIdx, matchIdx + medSearch.length)}</span>
                                    {med.name.slice(matchIdx + medSearch.length)}
                                  </>
                                ) : med.name}
                              </p>
                              <p className="text-xs text-muted-foreground">{med.type}</p>
                            </div>
                            <span className="text-sm font-medium text-foreground">₹{med.price}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Selected Medicines */}
                {selectedMeds.length > 0 ? (
                  <div className="space-y-3">
                    {selectedMeds.map((sel) => (
                      <div key={sel.medicine.id} className="p-4 rounded-xl bg-muted/50 border">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="rounded-lg bg-primary/10 text-primary text-xs">{sel.medicine.type}</Badge>
                            <span className="font-medium text-foreground text-sm">{sel.medicine.name}</span>
                          </div>
                          <button onClick={() => removeMedicine(sel.medicine.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <Label className="text-xs">Dosage</Label>
                            <Input value={sel.dosage} onChange={(e) => updateMed(sel.medicine.id, "dosage", e.target.value)} className="mt-1 rounded-lg h-9 text-sm" placeholder="1-0-1" />
                          </div>
                          <div>
                            <Label className="text-xs">Duration</Label>
                            <Input value={sel.duration} onChange={(e) => updateMed(sel.medicine.id, "duration", e.target.value)} className="mt-1 rounded-lg h-9 text-sm" placeholder="5 days" />
                          </div>
                          <div>
                            <Label className="text-xs">Quantity</Label>
                            <Input type="number" value={sel.quantity} onChange={(e) => updateMed(sel.medicine.id, "quantity", Number(e.target.value))} className="mt-1 rounded-lg h-9 text-sm" />
                          </div>
                        </div>
                        <div className="flex justify-end mt-2">
                          <span className="text-sm font-medium text-primary">₹{(sel.medicine.price * sel.quantity).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                    {/* Total */}
                    <div className="flex justify-between items-center p-4 rounded-xl bg-primary/5 border border-primary/20">
                      <div className="flex items-center gap-4">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-primary hover:bg-primary/10 rounded-lg gap-2 font-bold"
                          onClick={() => {
                            setMedSearch("");
                            setShowSuggestions(false);
                            searchRef.current?.querySelector("input")?.focus();
                          }}
                        >
                          <Plus className="w-4 h-4" /> Add Another Medicine
                        </Button>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">Total Amount</p>
                        <span className="text-xl font-bold text-primary">₹{totalAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-sm border-2 border-dashed rounded-xl">
                    Search and add medicines above
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" className="rounded-xl" onClick={() => { setSelectedMeds([]); setDiagnosis(""); setTreatmentPlan(""); }}>
                  Clear All
                </Button>
                <Button onClick={handleSave} className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">
                  <Save className="w-5 h-5 mr-2" /> Save Treatment Notes
                </Button>
              </div>
            </>
          ) : (
            <div className="bg-card rounded-2xl border p-12 text-center">
              <p className="text-muted-foreground">Select a patient to add treatment notes</p>
            </div>
          )}
        </div>
      </div>

      {/* Prescription Modal */}
      <Dialog open={showPrescription} onOpenChange={setShowPrescription}>
        <DialogContent className="rounded-3xl max-w-lg p-0 overflow-hidden border-none shadow-3d">
          <div className="bg-gradient-to-br from-primary to-accent p-6 text-white text-center relative">
            <div className="absolute top-4 right-4">
              <button onClick={() => setShowPrescription(false)} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-md mx-auto mb-4 flex items-center justify-center text-3xl shadow-lg">💊</div>
            <DialogHeader className="space-y-1">
              <DialogTitle className="text-2xl font-bold tracking-tight">Medical Prescription</DialogTitle>
              <DialogDescription className="text-white/80 text-sm font-medium uppercase tracking-widest mt-1">SmileCare Dental Clinic — Patient Rx Details</DialogDescription>
            </DialogHeader>
          </div>
          
          <div className="p-8 space-y-6 bg-card">
            <div className="grid grid-cols-2 gap-6 p-4 rounded-2xl bg-muted/50 border border-border/50">
              <div>
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-wider mb-1">Patient</p>
                <p className="text-sm font-bold text-foreground">{selectedPatient?.name}</p>
                <p className="text-xs text-muted-foreground">{selectedPatient?.age}Y • {selectedPatient?.gender}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-wider mb-1">Doctor</p>
                <p className="text-sm font-bold text-foreground">{auth.name || "Doctor"}</p>
                <p className="text-xs text-muted-foreground">{new Date().toLocaleDateString()}</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase text-primary tracking-[0.2em]">Rx Medications</h3>
              <div className="space-y-3">
                {(Array.isArray(selectedMeds) ? selectedMeds : []).map((sel, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-border/50 bg-white/50 dark:bg-black/10">
                    <div>
                      <p className="text-sm font-bold text-foreground">{sel.medicine.name}</p>
                      <p className="text-xs font-medium text-primary mt-0.5">{sel.dosage} • {sel.duration}</p>
                    </div>
                    <div className="px-3 py-1 rounded-full bg-muted text-[10px] font-bold">
                      Qty: {sel.quantity}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 space-y-1">
              <p className="text-[10px] font-black uppercase text-primary tracking-wider">Clinical Notes</p>
              <p className="text-sm font-medium text-foreground italic">
                {diagnosis ? `Diagnosis: ${diagnosis}` : "Normal checkup and preventive care."}
              </p>
            </div>

            <div className="pt-4 border-t border-dashed flex items-center justify-between">
              <div className="text-[10px] text-muted-foreground leading-tight">
                <p>Digital Prescription ID: RX-{Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                <p>© SmileCare Dental Clinic</p>
              </div>
              <div className="h-12 w-24 border-b-2 border-primary/30 flex items-center justify-center italic text-muted-foreground text-xs opacity-50">
                Doctor Signature
              </div>
            </div>

            <Button onClick={() => setShowPrescription(false)} className="w-full rounded-2xl bg-gradient-to-r from-primary to-accent border-0 h-12">
              Done & Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bill Modal */}
      <Dialog open={showBill} onOpenChange={setShowBill}>
        <DialogContent className="rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle>🧾 Auto-Generated Bill</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">Detailed breakdown of treatments and total amount due.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-muted/50">
              <div><p className="text-xs text-muted-foreground">Patient</p><p className="text-sm font-medium text-foreground">{selectedPatient?.name}</p></div>
              <div><p className="text-xs text-muted-foreground">Doctor</p><p className="text-sm font-medium text-foreground">{auth.name || "Doctor"}</p></div>
              <div><p className="text-xs text-muted-foreground">Date</p><p className="text-sm font-medium text-foreground">{new Date().toLocaleDateString()}</p></div>
              <div><p className="text-xs text-muted-foreground">Diagnosis</p><p className="text-sm font-medium text-foreground">{diagnosis || "—"}</p></div>
            </div>

            <div className="border rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr><th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Medicine</th><th className="text-center px-2 py-2 text-xs font-medium text-muted-foreground">Qty</th><th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground">Amount</th></tr>
                </thead>
                <tbody>
                  {selectedMeds.map((sel) => (
                    <tr key={sel.medicine.id} className="border-t">
                      <td className="px-4 py-2"><p className="font-medium text-foreground">{sel.medicine.name}</p><p className="text-xs text-muted-foreground">{sel.dosage} • {sel.duration}</p></td>
                      <td className="text-center px-2 py-2">{sel.quantity}</td>
                      <td className="text-right px-4 py-2 font-medium">₹{(sel.medicine.price * sel.quantity).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center p-4 rounded-xl bg-primary/5 border border-primary/20">
              <span className="font-bold text-foreground text-lg">Grand Total</span>
              <span className="text-2xl font-bold text-primary">₹{totalAmount.toLocaleString()}</span>
            </div>

            <Button onClick={() => { toast({ title: "Bill Generated", description: `Bill of ₹${totalAmount.toLocaleString()} created for ${selectedPatient?.name}` }); setShowBill(false); }}
              className="w-full rounded-xl bg-gradient-to-r from-primary to-accent border-0">
              Generate & Print Bill
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DoctorLayout>
  );
}
