import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Eye, Edit2, Trash2, UserPlus, Save } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function AdminPatients() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterDoctor, setFilterDoctor] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editPatient, setEditPatient] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "", age: "", gender: "", address: "", bloodGroup: "", assignedDoctor: "", status: "" as string });

  const fetchData = async () => {
    try {
      const [pData, dData] = await Promise.all([
        api.getPatients(),
        api.getDoctors()
      ]);
      setPatients(pData);
      setDoctors(dData);
    } catch (err) {
      console.error("Failed to fetch admin data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("adminAuthToken")) {
      navigate("/admin/login");
      return;
    }
    fetchData();
  }, [navigate]);

  const filtered = Array.isArray(patients) ? patients.filter((p) => {
    const matchSearch = p.name?.toLowerCase().includes(search.toLowerCase()) || p.id?.toString().toLowerCase().includes(search.toLowerCase());
    const matchDoc = !filterDoctor || p.assignedDoctor === filterDoctor;
    const matchStatus = !filterStatus || p.status === filterStatus;
    return matchSearch && matchDoc && matchStatus;
  }) : [];

  const handleDelete = async () => {
    if (deleteId) {
      try {
        await api.deletePatient(deleteId);
        setPatients((prev) => prev.filter((x) => x.id !== deleteId));
        toast({ title: "Patient Removed", description: `Record has been deleted.` });
      } catch (err) {
        toast({ title: "Error", description: "Failed to delete patient", variant: "destructive" });
      }
      setDeleteId(null);
    }
  };

  const openEdit = (patient: any) => {
    setEditPatient(patient);
    setEditForm({
      name: patient.name, email: patient.email, phone: patient.phone,
      age: String(patient.age), gender: patient.gender, address: patient.address,
      bloodGroup: patient.bloodGroup, assignedDoctor: patient.assignedDoctor, status: patient.status,
    });
  };

  const handleEditSave = async () => {
    if (!editPatient) return;
    try {
      const updatedData = {
        name: editForm.name, email: editForm.email, phone: editForm.phone,
        age: Number(editForm.age), gender: editForm.gender, address: editForm.address,
        bloodGroup: editForm.bloodGroup, status: editForm.status, assignedDoctor: editForm.assignedDoctor,
      };
      await api.updatePatient(editPatient.id, updatedData);
      setPatients((prev) => prev.map((p) => p.id === editPatient.id ? { ...p, ...updatedData } : p));
      toast({ title: "Patient Updated", description: `${editForm.name}'s details updated successfully.` });
      setEditPatient(null);
    } catch (err) {
      toast({ title: "Error", description: "Failed to update patient", variant: "destructive" });
    }
  };

  return (
    <AdminLayout title="Patient Management" subtitle="View and manage all patient records">
      {/* Filters */}
      <div className="bg-card rounded-2xl border p-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by name or ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 rounded-xl" />
          </div>
          <select value={filterDoctor} onChange={(e) => setFilterDoctor(e.target.value)} className="border rounded-xl px-3 py-2 text-sm bg-background text-foreground">
            <option value="">All Doctors</option>
            {(Array.isArray(doctors) ? doctors : []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border rounded-xl px-3 py-2 text-sm bg-background text-foreground">
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Pending">Pending</option>
          </select>
          <Button 
            className="rounded-xl bg-gradient-to-r from-primary to-accent border-0"
            onClick={() => navigate("/staff/add-patient")}
          >
            <UserPlus className="h-4 w-4 mr-1" /> Add Patient
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-2xl border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient ID</TableHead><TableHead>Name</TableHead><TableHead>Age</TableHead>
                <TableHead>Contact</TableHead><TableHead>Assigned Doctor</TableHead><TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((patient, index) => {
                const doctor = doctors.find((d) => d.id === patient.assignedDoctor);
                return (
                  <motion.tr key={patient.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.03 }}
                    className="border-b transition-colors hover:bg-muted/50">
                    <TableCell><span className="font-mono text-xs text-muted-foreground">{patient.id}</span></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-sm font-medium">
                          {patient.name.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{patient.name}</p>
                          <p className="text-xs text-muted-foreground">{patient.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{patient.age}</TableCell>
                    <TableCell>{patient.phone}</TableCell>
                    <TableCell>{doctor?.name || "Unassigned"}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`rounded-lg text-xs ${
                        patient.status === "Active" ? "bg-success/10 text-success border-success/20"
                        : patient.status === "Pending" ? "bg-warning/10 text-warning border-warning/20"
                        : "bg-muted text-muted-foreground"
                      }`}>{patient.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/admin/patients/${patient.id}`}>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0"><Eye className="h-3.5 w-3.5" /></Button>
                        </Link>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => openEdit(patient)}><Edit2 className="h-3.5 w-3.5" /></Button>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive" onClick={() => setDeleteId(patient.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </motion.tr>
                );
              })}
            </TableBody>
          </Table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12"><p className="text-muted-foreground">No patients found matching your criteria</p></div>
        )}
      </div>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Patient</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <span className="font-medium text-foreground">{patients.find((p) => p.id === deleteId)?.name}</span>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete Patient</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Patient Modal */}
      <Dialog open={!!editPatient} onOpenChange={() => setEditPatient(null)}>
        <DialogContent className="rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Patient</DialogTitle>
            <DialogDescription>Update patient details</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Full Name</Label><Input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="mt-1 rounded-xl" /></div>
              <div><Label>Email</Label><Input value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} className="mt-1 rounded-xl" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Phone</Label><Input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} className="mt-1 rounded-xl" /></div>
              <div><Label>Age</Label><Input type="number" value={editForm.age} onChange={(e) => setEditForm({ ...editForm, age: e.target.value })} className="mt-1 rounded-xl" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Gender</Label>
                <select value={editForm.gender} onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm bg-background text-foreground mt-1">
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <div><Label>Blood Group</Label><Input value={editForm.bloodGroup} onChange={(e) => setEditForm({ ...editForm, bloodGroup: e.target.value })} className="mt-1 rounded-xl" /></div>
            </div>
            <div><Label>Address</Label><Input value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} className="mt-1 rounded-xl" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Assigned Doctor</Label>
                <select value={editForm.assignedDoctor} onChange={(e) => setEditForm({ ...editForm, assignedDoctor: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm bg-background text-foreground mt-1">
                  <option value="">Unassigned</option>
                  {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div><Label>Status</Label>
                <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm bg-background text-foreground mt-1">
                  <option>Active</option><option>Inactive</option><option>Pending</option>
                </select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditPatient(null)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleEditSave} className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">
              <Save className="w-4 h-4 mr-1" /> Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
