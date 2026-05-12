import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Phone, MapPin, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const steps = [
  { id: 1, label: "Personal Info", icon: User },
  { id: 2, label: "Contact Details", icon: Phone },
  { id: 3, label: "Address & Doctor", icon: MapPin },
];

export default function StaffAddPatient() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchDoctors = async () => {
    try {
      const data = await api.getDoctors();
      setDoctors(data);
    } catch (err) {
      console.error("Staff: failed to fetch doctors:", err);
    }
  };

  useEffect(() => { 
    if (!localStorage.getItem("staffAuthToken")) navigate("/staff/login");
    fetchDoctors();
  }, [navigate]);
  const [form, setForm] = useState({
    firstName: "", lastName: "", age: "", gender: "",
    email: "", phone: "", emergencyContact: "",
    address: "", city: "", bloodGroup: "", assignedDoctor: "",
    isSentinel: false,
  });

  const update = (field: string, value: any) => setForm({ ...form, [field]: value });

  const canNext = () => {
    if (currentStep === 1) return form.firstName && form.lastName && form.age;
    if (currentStep === 2) return form.phone;
    return true;
  };

  const handleSubmit = async () => {
    if (!form.firstName || !form.phone) {
      toast({ title: "Error", description: "First name and phone are required.", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    try {
      // We don't have a direct 'registerPatient' in api.ts yet, but we can use addPatient if it exists or use a generic one.
      // Wait, I should add registerPatient to api.ts if it's missing.
      // Actually, I'll use the public book appointment logic or admin add patient.
      // Let's add 'registerPatient' to api.ts.
      await api.registerPatient({
        name: `${form.firstName} ${form.lastName}`.trim(),
        email: form.email,
        phone: form.phone,
        age: form.age,
        gender: form.gender,
        address: `${form.address}, ${form.city}`,
        bloodGroup: form.bloodGroup,
        assignedDoctorId: form.assignedDoctor,
        isSentinel: form.isSentinel
      });

      toast({ title: "✅ Patient Registered", description: `${form.firstName} ${form.lastName} has been registered successfully.` });
      setForm({ firstName: "", lastName: "", age: "", gender: "", email: "", phone: "", emergencyContact: "", address: "", city: "", bloodGroup: "", assignedDoctor: "", isSentinel: false });
      setCurrentStep(1);
      navigate("/staff/patients");
    } catch (err: any) {
      toast({ title: "Registration Failed", description: err.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <StaffLayout title="Register New Patient" subtitle="Complete all steps to register a new patient">
      {/* Progress Stepper */}
      <div className="flex items-center justify-center mb-8 gap-0">
        {steps.map((step, i) => (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center">
              <motion.div
                animate={{ scale: currentStep === step.id ? 1.1 : 1 }}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                  currentStep > step.id
                    ? "bg-success text-success-foreground shadow-md"
                    : currentStep === step.id
                    ? "bg-primary text-primary-foreground shadow-md ring-4 ring-primary/20"
                    : "bg-muted text-muted-foreground"
                }`}>
                {currentStep > step.id ? <Check className="w-5 h-5" /> : <step.icon className="w-5 h-5" />}
              </motion.div>
              <p className={`text-[11px] mt-2 text-center font-medium ${
                currentStep >= step.id ? "text-primary" : "text-muted-foreground"
              }`}>{step.label}</p>
            </div>
            {i < steps.length - 1 && (
              <div className={`w-16 sm:w-24 h-0.5 mx-3 mt-[-20px] rounded-full transition-colors duration-300 ${
                currentStep > step.id ? "bg-primary" : "bg-border"
              }`} />
            )}
          </div>
        ))}
      </div>

      <div className="max-w-2xl mx-auto">
        <motion.div layout className="bg-card rounded-2xl border p-6 sm:p-8 shadow-sm">
          <AnimatePresence mode="wait">
            {/* Step 1 */}
            {currentStep === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="space-y-5">
                <h3 className="text-lg font-bold text-foreground">Personal Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">First Name *</Label>
                    <Input value={form.firstName} onChange={(e) => update("firstName", e.target.value)}
                      placeholder="John" className="mt-1.5 rounded-xl bg-muted/40 border h-11" required />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Last Name *</Label>
                    <Input value={form.lastName} onChange={(e) => update("lastName", e.target.value)}
                      placeholder="Doe" className="mt-1.5 rounded-xl bg-muted/40 border h-11" />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Age *</Label>
                    <Input value={form.age} onChange={(e) => update("age", e.target.value)}
                      placeholder="25" type="number" className="mt-1.5 rounded-xl bg-muted/40 border h-11" />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Gender</Label>
                    <select value={form.gender} onChange={(e) => update("gender", e.target.value)}
                      className="w-full rounded-xl bg-muted/40 border border-border px-3 h-11 mt-1.5 text-foreground text-sm">
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2 */}
            {currentStep === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="space-y-5">
                <h3 className="text-lg font-bold text-foreground">Contact Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Phone Number *</Label>
                    <Input value={form.phone} onChange={(e) => update("phone", e.target.value)}
                      placeholder="+91 98765 00000" className="mt-1.5 rounded-xl bg-muted/40 border h-11" required />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email</Label>
                    <Input value={form.email} onChange={(e) => update("email", e.target.value)}
                      placeholder="patient@email.com" type="email" className="mt-1.5 rounded-xl bg-muted/40 border h-11" />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Emergency Contact</Label>
                    <Input value={form.emergencyContact} onChange={(e) => update("emergencyContact", e.target.value)}
                      placeholder="+91 98765 11111" className="mt-1.5 rounded-xl bg-muted/40 border h-11" />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3 */}
            {currentStep === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="space-y-5">
                <h3 className="text-lg font-bold text-foreground">Address & Doctor Assignment</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Address</Label>
                    <Input value={form.address} onChange={(e) => update("address", e.target.value)}
                      placeholder="Full address" className="mt-1.5 rounded-xl bg-muted/40 border h-11" />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">City</Label>
                    <Input value={form.city} onChange={(e) => update("city", e.target.value)}
                      placeholder="Davanagere" className="mt-1.5 rounded-xl bg-muted/40 border h-11" />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Blood Group</Label>
                    <select value={form.bloodGroup} onChange={(e) => update("bloodGroup", e.target.value)}
                      className="w-full rounded-xl bg-muted/40 border border-border px-3 h-11 mt-1.5 text-foreground text-sm">
                      <option value="">Select blood group</option>
                      {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Assign Doctor</Label>
                    <select value={form.assignedDoctor} onChange={(e) => update("assignedDoctor", e.target.value)}
                      className="w-full rounded-xl bg-muted/40 border border-border px-3 h-11 mt-1.5 text-foreground text-sm">
                      <option value="">Select doctor (optional)</option>
                      {doctors.map((d: any) => <option key={d.id} value={d.id}>{d.name} — {d.specialization}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2 p-4 rounded-2xl bg-destructive/5 border border-destructive/20 flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-bold text-destructive flex items-center gap-2">
                        🚨 Critical Medical Alert (Sentinel)
                      </Label>
                      <p className="text-[10px] text-muted-foreground font-medium mt-0.5 uppercase tracking-widest">
                        Flag this patient for high-visibility clinical alerts
                      </p>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={form.isSentinel} 
                      onChange={(e) => update("isSentinel", e.target.checked)}
                      className="w-6 h-6 rounded-lg accent-destructive cursor-pointer"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-5 border-t">
            <Button variant="ghost" onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}
              disabled={currentStep === 1} className="rounded-xl gap-2 text-sm">
              <ChevronLeft className="w-4 h-4" /> Previous
            </Button>
            {currentStep < 3 ? (
              <Button onClick={() => setCurrentStep((s) => s + 1)} disabled={!canNext()}
                className="rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground border-0 gap-2 px-6 shadow-sm">
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button onClick={handleSubmit}
                className="rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground border-0 gap-2 px-6 shadow-sm">
                <Check className="w-4 h-4" /> Register Patient
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </StaffLayout>
  );
}
