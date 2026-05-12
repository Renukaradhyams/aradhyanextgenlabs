import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowUp, ArrowDown, Pill } from "lucide-react";
import { PharmacistLayout } from "@/components/pharmacist/PharmacistLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { mockMedicines, Medicine } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

export default function PharmacistStock() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [medicines, setMedicines] = useState<Medicine[]>(mockMedicines);
  const [updateMed, setUpdateMed] = useState<Medicine | null>(null);
  const [stockChange, setStockChange] = useState("");

  useEffect(() => { if (!localStorage.getItem("pharmacistAuthToken")) navigate("/pharmacist/login"); }, [navigate]);

  const handleUpdateStock = (type: "add" | "remove") => {
    if (!updateMed || !stockChange) return;
    const change = Number(stockChange);
    setMedicines((prev) => prev.map((m) => m.id === updateMed.id ? { ...m, stock: type === "add" ? m.stock + change : Math.max(0, m.stock - change) } : m));
    toast({ title: "Stock Updated", description: `${type === "add" ? "Added" : "Removed"} ${change} units of ${updateMed.name}` });
    setUpdateMed(null); setStockChange("");
  };

  const sorted = [...medicines].sort((a, b) => a.stock - b.stock);

  return (
    <PharmacistLayout title="Stock Management" subtitle="Monitor and update medicine inventory">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sorted.map((med, i) => {
          const isLow = med.stock < 150;
          const isMedium = med.stock < 250 && !isLow;
          return (
            <motion.div key={med.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className={`bg-card rounded-2xl border p-5 hover:shadow-md transition-all cursor-pointer ${isLow ? "border-destructive/30" : ""}`}
              onClick={() => { setUpdateMed(med); setStockChange(""); }}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Pill className="w-5 h-5 text-primary" />
                </div>
                {isLow && <AlertTriangle className="w-5 h-5 text-destructive" />}
              </div>
              <h4 className="font-medium text-foreground text-sm mb-1">{med.name}</h4>
              <p className="text-xs text-muted-foreground mb-3">{med.type} • ₹{med.price}</p>
              <div className="flex items-center justify-between">
                <Badge variant="outline" className={`rounded-lg text-xs ${
                  isLow ? "bg-destructive/10 text-destructive" : isMedium ? "bg-warning/10 text-warning" : "bg-success/10 text-success"
                }`}>{med.stock} units</Badge>
                <span className="text-xs text-muted-foreground">Exp: {med.expiry}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <Dialog open={!!updateMed} onOpenChange={() => setUpdateMed(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>Update Stock — {updateMed?.name}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-muted/50 text-center">
              <p className="text-xs text-muted-foreground">Current Stock</p>
              <p className="text-3xl font-bold text-foreground">{updateMed?.stock}</p>
            </div>
            <Input type="number" placeholder="Quantity" value={stockChange} onChange={(e) => setStockChange(e.target.value)} className="rounded-xl" />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => handleUpdateStock("remove")} className="rounded-xl flex-1" disabled={!stockChange}>
              <ArrowDown className="w-4 h-4 mr-1" /> Remove
            </Button>
            <Button onClick={() => handleUpdateStock("add")} className="rounded-xl flex-1 bg-gradient-to-r from-primary to-accent border-0" disabled={!stockChange}>
              <ArrowUp className="w-4 h-4 mr-1" /> Add Stock
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PharmacistLayout>
  );
}
