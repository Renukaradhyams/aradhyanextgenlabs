import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Calendar, FileText, User, Activity, Clock, ChevronRight } from "lucide-react";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

export default function DoctorMyPatients() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [assignedPatients, setAssignedPatients] = useState<any[]>([]);
  const [allPatients, setAllPatients] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<"assigned" | "all">("assigned");
  const [loading, setLoading] = useState(true);
  const [patientDetail, setPatientDetail] = useState<any>(null);

  const auth = JSON.parse(localStorage.getItem("doctorAuth") || '{}');
  const doctorId = auth.id;

  const fetchData = async () => {
    if (!doctorId) return;
    try {
      setLoading(true);
      const [statsResp, allResp] = await Promise.all([
        api.getDoctorStats(doctorId),
        api.getPatients() // This will now work for doctors too
      ]);
      
      setAssignedPatients(statsResp.patients || []);
      setAllPatients(allResp || []);
      
      if (statsResp.patients?.length > 0 && !selectedPatientId) {
        setSelectedPatientId(statsResp.patients[0].id);
      }
    } catch (err) {
      console.error("Doctor: failed to fetch patients:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDetail = async (id: string) => {
    try {
      const resp = await api.getFullPatientHistory(id);
      setPatientDetail(resp);
    } catch (err) {
      console.error("Doctor: failed to fetch patient history:", err);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("doctorAuthToken")) navigate("/doctor/login");
    fetchData();
  }, [navigate]);

  useEffect(() => {
    if (selectedPatientId) {
      fetchDetail(selectedPatientId);
    }
  }, [selectedPatientId]);

  const currentPatients = (viewMode === "assigned" ? assignedPatients : allPatients) || [];
  const filtered = (Array.isArray(currentPatients) ? currentPatients : []).filter((p) => p.name?.toLowerCase().includes(search.toLowerCase()));
  const selectedPatient = (allPatients?.find((p) => p.id === selectedPatientId) || assignedPatients?.find((p) => p.id === selectedPatientId));

  return (
    <DoctorLayout 
      title={viewMode === "assigned" ? "My Patients" : "Patient Directory"} 
      subtitle={viewMode === "assigned" ? `${filtered.length} patients assigned to you` : `Browsing all ${filtered.length} clinic patients`}
    >
      <div className="flex flex-col gap-6 h-[calc(100vh-180px)]">
        {/* Toggle View Mode */}
        <div className="flex bg-muted p-1 rounded-xl w-fit">
          <button 
            onClick={() => setViewMode("assigned")}
            className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", viewMode === "assigned" ? "bg-card shadow-sm text-primary" : "text-muted-foreground")}
          >
            My Assigned Patients
          </button>
          <button 
            onClick={() => setViewMode("all")}
            className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", viewMode === "all" ? "bg-card shadow-sm text-primary" : "text-muted-foreground")}
          >
            All Patients Directory
          </button>
        </div>

      <div className="flex gap-6 flex-1 min-h-0">
        {/* Left: Patient List */}
        <div className={cn(
          "w-full lg:w-[340px] shrink-0 flex flex-col",
          selectedPatientId && "hidden lg:flex"
        )}>
          <div className="mb-4 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search patients..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 rounded-xl" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filtered.map((patient) => {
              const isSelected = patient.id === selectedPatientId;
              return (
                <motion.div
                  key={patient.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelectedPatientId(patient.id)}
                  className={cn(
                    "p-4 rounded-2xl border cursor-pointer transition-all duration-200",
                    isSelected
                      ? "bg-primary/5 border-primary/30 shadow-md"
                      : "bg-card hover:bg-muted/50 border-transparent hover:border-border"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-sm font-bold shrink-0 uppercase">
                      {patient.name?.split(" ").map((n: string) => n[0]).join("")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-foreground text-sm truncate">{patient.name}</h3>
                        <Badge variant="outline" className={cn("rounded-lg text-[10px] shrink-0 ml-1",
                          patient.status === "Active" ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground"
                        )}>{patient.status || 'Active'}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{patient.age}y • {patient.gender} • {patient.bloodGroup || 'N/A'}</p>
                    </div>
                    {isSelected && <ChevronRight className="h-4 w-4 text-primary shrink-0 hidden lg:block" />}
                  </div>
                </motion.div>
              );
            })}
            {filtered.length === 0 && (
              <div className="text-center py-12"><p className="text-muted-foreground text-sm">No patients found</p></div>
            )}
          </div>
        </div>


        {/* Right: Patient Details */}
        <AnimatePresence mode="wait">
          {selectedPatient ? (
            <motion.div
              key={selectedPatient.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={cn(
                "flex-1 bg-card rounded-2xl border overflow-hidden",
                !selectedPatientId ? "hidden lg:block" : ""
              )}
            >
              {/* Patient Header */}
              <div className="p-6 border-b bg-gradient-to-r from-primary/5 to-accent/5">
                <button
                  onClick={() => setSelectedPatientId(null)}
                  className="lg:hidden text-sm text-primary mb-3 flex items-center gap-1"
                >
                  ← Back to list
                </button>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-xl font-bold shadow-md">
                    {selectedPatient.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-foreground">{selectedPatient.name}</h2>
                    <p className="text-sm text-muted-foreground">{selectedPatient.age} years • {selectedPatient.gender} • Blood: {selectedPatient.bloodGroup}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{selectedPatient.phone} • {selectedPatient.email}</p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate(`/doctor/chart/${selectedPatient.id}`)}
                    className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-all group"
                  >
                    <FileText className="h-5 w-5 group-hover:rotate-12 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Dental Chart</span>
                  </motion.button>
                </div>
              </div>

              {/* Tabs */}
              <Tabs defaultValue="overview" className="flex-1">
                <TabsList className="w-full justify-start rounded-none border-b bg-transparent px-6 pt-2 h-auto gap-0">
                  {[
                    { value: "overview", label: "Overview", icon: User },
                    { value: "history", label: "History", icon: Clock },
                    { value: "prescriptions", label: "Prescriptions", icon: Activity },
                    { value: "notes", label: "Treatment Notes", icon: FileText },
                  ].map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value} className="rounded-t-xl rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-primary/5 data-[state=active]:shadow-none px-4 py-2.5 gap-2 text-sm">
                      <tab.icon className="h-4 w-4" />
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <div className="p-6 overflow-y-auto max-h-[calc(100vh-400px)]">
                  <TabsContent value="overview" className="mt-0 space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { label: "Patient ID", value: selectedPatient.id },
                        { label: "Registered", value: selectedPatient.registeredDate },
                        { label: "Last Visit", value: selectedPatient.lastVisit },
                        { label: "Address", value: selectedPatient.address },
                      ].map((item) => (
                        <div key={item.label} className="p-3 rounded-xl bg-muted/50">
                          <p className="text-[11px] text-muted-foreground uppercase tracking-wider">{item.label}</p>
                          <p className="text-sm font-medium text-foreground mt-1">{item.value}</p>
                        </div>
                      ))}
                    </div>

                    <div>
                      <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                        <Activity className="h-4 w-4 text-primary" /> Active Treatments
                      </h3>
                      <div className="space-y-2">
                        {(Array.isArray(selectedPatient?.treatments) ? selectedPatient.treatments : []).filter((t: any) => t.status !== "Completed").map((t: any) => (
                          <div key={t.id} className="p-3 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-2 h-2 rounded-full bg-orange-500" />
                              <span className="text-sm font-medium">{t.name || t.type}</span>
                            </div>
                            <Badge variant="outline" className="text-[10px] bg-white">{t.status}</Badge>
                          </div>
                        ))}
                        {(Array.isArray(selectedPatient?.treatments) ? selectedPatient.treatments : []).filter((t: any) => t.status !== "Completed").length === 0 && (
                          <p className="text-center py-4 text-xs text-muted-foreground">No pending treatments</p>
                        )}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="history" className="mt-0 space-y-3">
                    <h3 className="font-semibold text-foreground mb-3">Recent Appointments</h3>
                    {patientDetail?.appointments?.map((apt: any) => (
                      <div key={apt.id} className="p-4 rounded-xl border bg-card">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-foreground">{apt.treatmentType}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{apt.doctorName} • {apt.date}</p>
                          </div>
                          <Badge variant="outline" className={cn("text-xs rounded-lg",
                            apt.status === "Completed" ? "bg-success/10 text-success" :
                            apt.status === "In Progress" ? "bg-primary/10 text-primary" : "bg-warning/10 text-warning"
                          )}>{apt.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </TabsContent>

                  <TabsContent value="prescriptions" className="mt-0 space-y-3">
                    <h3 className="font-semibold text-foreground mb-3 font-bold">Issued Prescriptions</h3>
                    <div className="space-y-3">
                      {(Array.isArray(patientDetail?.prescriptions) ? patientDetail.prescriptions : []).map((rx: any) => (
                        <div key={rx.id} className="p-4 rounded-xl border bg-card flex items-center justify-between group hover:border-primary/30 transition-all">
                          <div>
                            <p className="font-bold text-foreground">Prescription #{rx.id.toString().substring(0, 8)}</p>
                            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mt-1 opacity-70">
                              {rx.date} • {Array.isArray(JSON.parse(rx.medicines)) ? JSON.parse(rx.medicines).length : 0} Medications
                            </p>
                          </div>
                          <Button size="sm" variant="ghost" className="rounded-xl h-9 px-4 gap-2 text-primary hover:bg-primary/10 font-bold"
                            onClick={() => navigate(`/doctor/patient/${selectedPatientId}/timeline`)}>
                            See in Timeline <ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        </div>
                      ))}
                      {(!patientDetail?.prescriptions || patientDetail.prescriptions.length === 0) && (
                        <div className="py-8 text-center bg-muted/20 rounded-2xl border-2 border-dashed">
                          <p className="text-sm text-muted-foreground">No prescriptions found for this patient</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="notes" className="mt-0">
                    <h3 className="font-semibold text-foreground mb-3">Treatment Notes</h3>
                    <div className="space-y-3">
                      {(selectedPatient.treatments || []).map((t: any) => (
                        <div key={t.id} className="p-4 rounded-xl border bg-card">
                          <div className="flex items-center gap-2 mb-2">
                            <Calendar className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium text-foreground">{t.procedure}</span>
                            <span className="text-xs text-muted-foreground ml-auto">{t.date}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">{t.notes || "No notes available"}</p>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </motion.div>
          ) : (
            <div className="hidden lg:flex flex-1 items-center justify-center bg-card rounded-2xl border">
              <div className="text-center text-muted-foreground">
                <User className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Select a patient to view details</p>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  </DoctorLayout>
);
}
