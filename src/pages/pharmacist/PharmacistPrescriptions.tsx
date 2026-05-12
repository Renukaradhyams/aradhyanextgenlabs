import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, Package, Eye } from "lucide-react";
import { PharmacistLayout } from "@/components/pharmacist/PharmacistLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function PharmacistPrescriptions() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewRx, setViewRx] = useState<any | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const fetchPrescriptions = async () => {
    try {
      const res = await api.getAllPrescriptions();
      const list = Array.isArray(res?.data) ? res.data : [];
      setPrescriptions(list);
    } catch (err) {
      console.error("Pharmacist: failed to fetch prescriptions:", err);
      setPrescriptions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    if (!localStorage.getItem("pharmacistAuthToken")) navigate("/pharmacist/login");
    fetchPrescriptions();
  }, [navigate]);

  const filtered = filter === "all" ? (Array.isArray(prescriptions) ? prescriptions : []) : (Array.isArray(prescriptions) ? prescriptions : []).filter((r) => r.status === filter);

  const updateStatus = async (id: string, status: "Prepared" | "Dispensed") => {
    try {
      await api.updatePrescriptionStatus(id, status);
      toast({ title: "Updated", description: `Prescription marked as ${status}` });
      fetchPrescriptions();
    } catch (err: any) {
      toast({ title: "Update Failed", description: err.message, variant: "destructive" });
    }
  };

  const tabs = [
    { id: "all", label: "All" },
    { id: "Pending", label: "Pending" },
    { id: "Prepared", label: "Prepared" },
    { id: "Dispensed", label: "Dispensed" },
  ];

  return (
    <PharmacistLayout title="Prescriptions" subtitle="View and prepare doctor prescriptions">
      <div className="flex gap-2 mb-6">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setFilter(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === t.id ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}>{t.label}</button>
        ))}
      </div>

      <div className="bg-card rounded-2xl border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead><TableHead>Doctor</TableHead><TableHead>Date</TableHead>
                <TableHead>Medicines</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((rx, i) => (
                <motion.tr key={rx.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="border-b transition-colors hover:bg-muted/50">
                  <TableCell className="font-medium">{rx.patientName}</TableCell>
                  <TableCell>{rx.doctorName}</TableCell>
                  <TableCell>{rx.date}</TableCell>
                  <TableCell>{Array.isArray(rx.medicines) ? rx.medicines.length : 0} items</TableCell>
                  <TableCell className="font-medium">₹{rx.totalAmount.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`rounded-lg text-xs ${
                      rx.status === "Pending" ? "bg-warning/10 text-warning" : rx.status === "Prepared" ? "bg-primary/10 text-primary" : "bg-success/10 text-success"
                    }`}>{rx.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => setViewRx(rx)}><Eye className="h-3.5 w-3.5" /></Button>
                      {rx.status === "Pending" && (
                        <Button size="sm" variant="ghost" className="h-8 px-2 text-primary" onClick={() => updateStatus(rx.id, "Prepared")}>
                          <Package className="h-3.5 w-3.5 mr-1" /> Prepare
                        </Button>
                      )}
                      {rx.status === "Prepared" && (
                        <Button size="sm" variant="ghost" className="h-8 px-2 text-success" onClick={() => updateStatus(rx.id, "Dispensed")}>
                          <CheckCircle className="h-3.5 w-3.5 mr-1" /> Dispense
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={!!viewRx} onOpenChange={() => setViewRx(null)}>
        <DialogContent className="rounded-2xl max-w-lg">
          <DialogHeader><DialogTitle>Prescription Details</DialogTitle></DialogHeader>
          {viewRx && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-muted/50">
                <div><p className="text-xs text-muted-foreground">Patient</p><p className="text-sm font-medium text-foreground">{viewRx.patientName}</p></div>
                <div><p className="text-xs text-muted-foreground">Doctor</p><p className="text-sm font-medium text-foreground">{viewRx.doctorName}</p></div>
              </div>
              <div className="space-y-2">
                {viewRx.medicines && JSON.parse(viewRx.medicines).map((med: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl border">
                    <div>
                      <p className="text-sm font-medium text-foreground">{med.name}</p>
                      <p className="text-xs text-muted-foreground">{med.dosage} • {med.duration}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-foreground">₹{(med.quantity * (med.price || 0)).toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">Qty: {med.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center p-4 rounded-xl bg-primary/5 border border-primary/20">
                <span className="font-medium text-foreground">Total Amount</span>
                <span className="text-xl font-bold text-primary">₹{viewRx.totalAmount.toLocaleString()}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </PharmacistLayout>
  );
}
