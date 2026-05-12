import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Phone, Mail, MapPin, Calendar, FileText, DollarSign, Edit2, UserCog, Activity } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { mockPatients, mockDoctors, Patient } from "@/data/mockData";
import { api } from "@/lib/api";
import { format } from "date-fns";

type Tab = "overview" | "treatments" | "billing" | "medical-history";

export default function AdminPatientProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [patient, setPatient] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [medicalHistory, setMedicalHistory] = useState<any[]>([]);
  const [isHistLoading, setIsHistLoading] = useState(false);
  const [newCondition, setNewCondition] = useState("");
  const [newNotes, setNewNotes] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("adminAuthToken")) {
      navigate("/admin/login");
      return;
    }

    const fetchPatient = async () => {
      if (!id) return;
      try {
        const res = await api.getPatient(id);
        const patientData = res?.data || res;
        // Merge with mock data for treatments/billing since we haven't migrated those yet
        const mockP = mockPatients.find((p) => p.id === id);
        setPatient({
          ...patientData,
          treatments: patientData.treatments || mockP?.treatments || [],
          billingHistory: patientData.billingHistory || mockP?.billingHistory || [],
        });
      } catch (err) {
        console.error("Failed to fetch patient:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPatient();
  }, [id, navigate]);

  useEffect(() => {
    if (activeTab === "medical-history" && id) {
      const fetchHistory = async () => {
        setIsHistLoading(true);
        try {
          const data = await api.getMedicalHistory(id);
          setMedicalHistory(data);
        } catch (err) {
          console.error("Failed to fetch medical history:", err);
        } finally {
          setIsHistLoading(false);
        }
      };
      fetchHistory();
    }
  }, [activeTab, id]);

  const handleAddHistory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newCondition) return;
    try {
      await api.addMedicalHistory(id, {
        condition: newCondition,
        notes: newNotes,
        date: format(new Date(), "yyyy-MM-dd"),
      });
      setNewCondition("");
      setNewNotes("");
      // Refresh history
      const data = await api.getMedicalHistory(id);
      setMedicalHistory(data);
    } catch (err) {
      console.error("Failed to add medical history:", err);
    }
  };

  const doctor = mockDoctors.find((d) => d.id === patient?.assignedDoctor);

  if (isLoading) {
    return (
      <AdminLayout title="Loading...">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  if (!patient) {
    return (
      <AdminLayout title="Patient Not Found">
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">Patient not found</p>
          <Link to="/admin/patients"><Button>Back to Patients</Button></Link>
        </div>
      </AdminLayout>
    );
  }

  const tabs = [
    { id: "overview" as Tab, label: "Overview", icon: FileText },
    { id: "treatments" as Tab, label: "Treatments", icon: Calendar },
    { id: "medical-history" as Tab, label: "Medical History", icon: Activity },
    { id: "billing" as Tab, label: "Billing", icon: DollarSign },
  ];

  const statusColor = patient.status === "Active" ? "bg-success/10 text-success border-success/20"
    : patient.status === "Pending" ? "bg-warning/10 text-warning border-warning/20"
    : "bg-muted text-muted-foreground";

  return (
    <AdminLayout title="Patient Profile" subtitle={`ID: ${patient.id}`}>
      <Link to="/admin/patients" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Patients
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Sidebar */}
        <div className="bg-card rounded-2xl border p-6">
          <div className="text-center mb-6">
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-3xl font-bold mb-4">
              {patient.name.split(" ").map((n) => n[0]).join("")}
            </div>
            <h2 className="text-xl font-bold text-foreground">{patient.name}</h2>
            <Badge variant="outline" className={`mt-2 rounded-lg ${statusColor}`}>{patient.status}</Badge>
          </div>
          <div className="space-y-4 mb-6">
            <div className="flex items-center gap-3 text-sm"><Phone className="w-4 h-4 text-muted-foreground" /><span className="text-foreground">{patient.phone}</span></div>
            <div className="flex items-center gap-3 text-sm"><Mail className="w-4 h-4 text-muted-foreground" /><span className="text-foreground">{patient.email}</span></div>
            <div className="flex items-center gap-3 text-sm"><MapPin className="w-4 h-4 text-muted-foreground" /><span className="text-foreground">{patient.address}</span></div>
          </div>
          <div className="border-t pt-4 space-y-3">
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Age</span><span className="text-foreground">{patient.age} years</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Gender</span><span className="text-foreground">{patient.gender}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Blood Group</span><span className="text-foreground">{patient.bloodGroup}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Assigned Doctor</span><span className="text-foreground">{doctor?.name || "Unassigned"}</span></div>
          </div>
          <div className="mt-6 space-y-2">
            <Button variant="outline" className="w-full rounded-xl"><Edit2 className="w-4 h-4 mr-2" /> Edit Profile</Button>
            <Button variant="outline" className="w-full rounded-xl"><UserCog className="w-4 h-4 mr-2" /> Assign Doctor</Button>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-2">
          <div className="flex gap-2 mb-6">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.id ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}>
                <tab.icon className="w-4 h-4" /> {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl border p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Quick Stats</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 rounded-xl bg-muted/50"><p className="text-2xl font-bold text-primary">{(Array.isArray(patient.treatments) ? patient.treatments : []).length}</p><p className="text-sm text-muted-foreground">Treatments</p></div>
                  <div className="text-center p-4 rounded-xl bg-muted/50"><p className="text-2xl font-bold text-success">{(Array.isArray(patient.treatments) ? patient.treatments : []).filter((t: any) => t.status === "Completed").length}</p><p className="text-sm text-muted-foreground">Completed</p></div>
                  <div className="text-center p-4 rounded-xl bg-muted/50"><p className="text-2xl font-bold text-warning">₹{(Array.isArray(patient.billingHistory) ? patient.billingHistory : []).reduce((a: number, b: any) => a + (b.amount || 0), 0).toLocaleString()}</p><p className="text-sm text-muted-foreground">Total Billed</p></div>
                </div>
              </div>
              <div className="bg-card rounded-2xl border p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Appointment Timeline</h3>
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
                  <div className="space-y-6">
                    {[...(Array.isArray(patient.treatments) ? patient.treatments : [])].reverse().map((treatment: any) => (
                      <div key={treatment.id} className="relative pl-10">
                        <div className={`absolute left-2.5 w-3 h-3 rounded-full border-2 border-card ${
                          treatment.status === "Completed" ? "bg-success" : treatment.status === "Ongoing" ? "bg-primary" : "bg-warning"
                        }`} />
                        <div className="p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-foreground">{treatment.procedure}</span>
                            <Badge variant="outline" className={`rounded-lg text-xs ${
                              treatment.status === "Completed" ? "bg-success/10 text-success" : treatment.status === "Ongoing" ? "bg-primary/10 text-primary" : "bg-warning/10 text-warning"
                            }`}>{treatment.status}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{treatment.notes}</p>
                          <p className="text-xs text-muted-foreground mt-2">{treatment.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "treatments" && (
            <div className="bg-card rounded-2xl border p-6">
              <h3 className="text-lg font-bold text-foreground mb-4">Treatment History</h3>
              <div className="space-y-4">
                {(Array.isArray(patient.treatments) ? patient.treatments : []).map((t: any) => (
                  <div key={t.id} className="p-4 rounded-xl border hover:border-primary/30 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-foreground">{t.procedure}</h4>
                      <Badge variant="outline" className={`rounded-lg text-xs ${
                        t.status === "Completed" ? "bg-success/10 text-success" : t.status === "Ongoing" ? "bg-primary/10 text-primary" : "bg-warning/10 text-warning"
                      }`}>{t.status}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><span className="text-muted-foreground">Date: </span><span className="text-foreground">{t.date}</span></div>
                      <div><span className="text-muted-foreground">Tooth: </span><span className="text-foreground">{t.tooth || "N/A"}</span></div>
                      <div className="col-span-2"><span className="text-muted-foreground">Doctor: </span><span className="text-foreground">{t.doctor}</span></div>
                      <div className="col-span-2"><span className="text-muted-foreground">Notes: </span><span className="text-foreground">{t.notes}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "billing" && (
            <div className="bg-card rounded-2xl border p-6">
              <h3 className="text-lg font-bold text-foreground mb-4">Billing History</h3>
              <div className="space-y-4">
                {(Array.isArray(patient.billingHistory) ? patient.billingHistory : []).map((bill: any) => (
                  <div key={bill.id} className="flex items-center justify-between p-4 rounded-xl border hover:border-primary/30 transition-colors">
                    <div><p className="font-medium text-foreground">{bill.description}</p><p className="text-sm text-muted-foreground">{bill.date}</p></div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-foreground">₹{bill.amount.toLocaleString()}</p>
                      <Badge variant="outline" className={`rounded-lg text-xs ${
                        bill.status === "Paid" ? "bg-success/10 text-success" : bill.status === "Pending" ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"
                      }`}>{bill.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "medical-history" && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl border p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Add Medical Record</h3>
                <form onSubmit={handleAddHistory} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Condition / Allergy</label>
                      <input 
                        type="text" 
                        value={newCondition} 
                        onChange={(e) => setNewCondition(e.target.value)}
                        placeholder="e.g. Hypertension, Penicillin Allergy"
                        className="w-full h-10 px-3 rounded-lg border bg-background text-sm focus:ring-2 focus:ring-primary/20"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Notes</label>
                      <input 
                        type="text" 
                        value={newNotes} 
                        onChange={(e) => setNewNotes(e.target.value)}
                        placeholder="Additional details..."
                        className="w-full h-10 px-3 rounded-lg border bg-background text-sm focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                  <Button type="submit" size="sm" className="rounded-lg">Add Record</Button>
                </form>
              </div>

              <div className="bg-card rounded-2xl border p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Medical Records</h3>
                {isHistLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading records...</div>
                ) : medicalHistory.length > 0 ? (
                  <div className="space-y-4">
                    {medicalHistory.map((record) => (
                      <div key={record.id} className="p-4 rounded-xl border border-warning/20 bg-warning/5 transition-colors">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-bold text-foreground">{record.condition}</h4>
                          <span className="text-xs text-muted-foreground">{record.date}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{record.notes || "No additional notes."}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground bg-muted/30 rounded-xl border-dashed border-2">
                    No medical records found for this patient.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
