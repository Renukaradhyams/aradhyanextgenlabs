import { useState, useEffect } from "react";
import { AlertCircle, ArrowRight, Package, ShoppingCart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export function InventoryAlerts() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await api.getLowStockMedicines();
        if (res.success && Array.isArray(res.data)) {
          setAlerts(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch inventory alerts:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  if (!loading && alerts.length === 0) return null;

  return (
    <GlassCard className="border-rose-500/20 bg-rose-500/5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-rose-600">
          <AlertCircle className="w-5 h-5" />
          <h3 className="font-bold text-sm">Inventory Alerts</h3>
        </div>
        <Link to="/pharmacist/medicines">
          <Button variant="ghost" size="sm" className="h-8 text-[10px] font-bold text-rose-600 hover:bg-rose-500/10 rounded-lg group">
            Restock
            <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </Link>
      </div>

      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {(Array.isArray(alerts) ? alerts : []).slice(0, 3).map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center justify-between p-2.5 rounded-xl bg-white/50 dark:bg-black/20 border border-rose-500/10"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-rose-500/10 text-rose-600">
                  <Package className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground truncate max-w-[120px]">{item.name}</p>
                  <p className="text-[10px] text-muted-foreground">{item.type}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-black text-rose-600">{item.stock} left</p>
                <div className="w-16 h-1 bg-muted rounded-full mt-1 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(item.stock / 20) * 100}%` }}
                    className="h-full bg-rose-500"
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {alerts.length > 3 && (
          <p className="text-[10px] text-center text-muted-foreground pt-1">
            + {alerts.length - 3} more critical items
          </p>
        )}
      </div>
    </GlassCard>
  );
}
