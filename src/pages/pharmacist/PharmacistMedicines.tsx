import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Plus, Edit2, Trash2, Pill } from "lucide-react";
import { PharmacistLayout } from "@/components/pharmacist/PharmacistLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { type Medicine } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function PharmacistMedicines() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [medicines, setMedicines] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editMed, setEditMed] = useState<any | null>(null);
  const [form, setForm] = useState({ name: "", type: "Tablet", price: "", stock: "", expiry: "" });
  const [loading, setLoading] = useState(true);

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const res = await api.getMedicines();
      setMedicines(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error("Pharma: failed to fetch meds:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    if (!localStorage.getItem("pharmacistAuthToken")) navigate("/pharmacist/login");
    fetchMedicines();
  }, [navigate]);

  const filtered = (Array.isArray(medicines) ? medicines : []).filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));

  const openAdd = () => { setEditMed(null); setForm({ name: "", type: "Tablet", price: "", stock: "", expiry: "" }); setShowModal(true); };
  const openEdit = (med: Medicine) => { setEditMed(med); setForm({ name: med.name, type: med.type, price: String(med.price), stock: String(med.stock), expiry: med.expiry }); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name || !form.price || !form.stock) { toast({ title: "Error", description: "Fill required fields", variant: "destructive" }); return; }
    try {
      if (editMed) {
        await api.updateMedicine(editMed.id, form);
        toast({ title: "Updated", description: `${form.name} updated` });
      } else {
        await api.addMedicine(form);
        toast({ title: "Added", description: `${form.name} added to inventory` });
      }
      fetchMedicines();
      setShowModal(false);
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteMedicine(id);
      toast({ title: "Deleted", description: "Medicine removed" });
      fetchMedicines();
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    }
  };

  return (
    <PharmacistLayout title="Medicine Inventory" subtitle="Manage all medicines and stock">
      <div className="bg-card rounded-2xl border p-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search medicines..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 rounded-xl" />
          </div>
          <Button onClick={openAdd} className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">
            <Plus className="h-4 w-4 mr-1" /> Add Medicine
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-2xl border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead>Price</TableHead>
                <TableHead>Stock</TableHead><TableHead>Expiry</TableHead><TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((med, i) => (
                <motion.tr key={med.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                  className="border-b transition-colors hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center"><Pill className="w-4 h-4 text-primary" /></div>
                      <span className="font-medium text-foreground">{med.name}</span>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="outline" className="rounded-lg text-xs">{med.type}</Badge></TableCell>
                  <TableCell className="font-medium">₹{med.price}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`rounded-lg text-xs ${
                      med.stock < 150 ? "bg-destructive/10 text-destructive" : med.stock < 250 ? "bg-warning/10 text-warning" : "bg-success/10 text-success"
                    }`}>{med.stock}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{med.expiry}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => openEdit(med)}><Edit2 className="h-3.5 w-3.5" /></Button>
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive" onClick={() => handleDelete(med.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>{editMed ? "Edit Medicine" : "Add Medicine"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Medicine Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 rounded-xl" /></div>
            <div><Label>Type</Label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm bg-background text-foreground mt-1">
                <option>Tablet</option><option>Capsule</option><option>Gel</option><option>Cream</option><option>Syrup</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Price (₹)</Label><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="mt-1 rounded-xl" /></div>
              <div><Label>Stock</Label><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="mt-1 rounded-xl" /></div>
            </div>
            <div><Label>Expiry Date</Label><Input type="date" value={form.expiry ? form.expiry.split('T')[0] : ""} onChange={(e) => setForm({ ...form, expiry: e.target.value })} className="mt-1 rounded-xl" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowModal(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleSave} className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">{editMed ? "Update" : "Add"} Medicine</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PharmacistLayout>
  );
}
