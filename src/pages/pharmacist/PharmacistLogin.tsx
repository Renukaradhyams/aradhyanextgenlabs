import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Pill, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEOHead } from "@/components/SEOHead";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function PharmacistLogin() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError("Fill required fields"); return; }
    setIsLoading(true);
    setError("");
    try {
      const data = await api.login(email, password, "pharmacist");
      localStorage.setItem("pharmacistAuthToken", data.token);
      localStorage.setItem("pharmacistAuth", JSON.stringify(data.pharmacist));
      toast({ title: "Welcome back!", description: "Pharmacist access granted." });
      navigate("/pharmacist/dashboard");
    } catch (err: any) {
      setError(err.message || "Invalid credentials");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-secondary/10 via-background to-background p-6">
      <SEOHead title="Pharmacist Login — Gouravi Dental" description="Pharmacist portal login" />
      
      {/* Background Blurs */}
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-secondary/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-[360px]">
        
        <Link to="/" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground mb-4 transition-all text-xs font-medium group">
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" /> Back to website
        </Link>

        <div className="bg-card/70 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/20 overflow-hidden">
          {/* Card Header Image */}
          <div className="relative h-28 overflow-hidden group">
            <img src="https://images.unsplash.com/photo-1585435557343-3b092031a831?w=800&q=80" alt="Pharmacy" className="w-full h-full object-cover grayscale-[0.2] group-hover:scale-110 transition-transform duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-t from-secondary/60 to-transparent" />
            <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
              <div>
                <h2 className="text-white font-bold text-lg tracking-tight">Pharmacy Portal</h2>
                <p className="text-white/70 text-[10px] uppercase font-bold tracking-widest">Inventory Management</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-lg">
                <Pill className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>

          <div className="p-8 space-y-5">
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Pharmacist ID</Label>
                <div className="relative group">
                  <Input type="email" placeholder="pharmacy@aradhyanextgenlabs.space" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }}
                    className="rounded-2xl h-11 border-0 bg-muted/50 text-xs focus:ring-2 focus:ring-secondary/20 transition-all font-medium" />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between pl-1">
                  <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Vault PIN</Label>
                  <button type="button" className="text-[10px] text-secondary hover:text-secondary/80 transition-colors font-bold">Secure PIN?</button>
                </div>
                <div className="relative group">
                  <Input type={showPassword ? "text" : "password"} placeholder="••••••••" value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(""); }}
                    className="rounded-2xl h-11 pr-10 border-0 bg-muted/50 text-xs focus:ring-2 focus:ring-secondary/20 transition-all" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] text-destructive font-bold text-center bg-destructive/5 py-1.5 rounded-lg border border-destructive/10">{error}</motion.p>}

              <Button disabled={isLoading} className="w-full rounded-2xl h-12 bg-secondary hover:bg-secondary/90 text-white font-bold text-sm shadow-xl shadow-secondary/20 transition-all transform active:scale-95 flex items-center justify-center gap-2 group" type="submit">
                {isLoading ? "Verifying Inventory Access..." : (<>Initialize Pharmacy Portal <Pill className="w-4 h-4 group-hover:scale-110 transition-transform" /></>)}
              </Button>
            </form>

            <div className="pt-4 border-t border-border/20 flex items-center justify-between text-[9px] font-bold text-muted-foreground uppercase tracking-tighter">
              <Link to="/doctor/login" className="hover:text-secondary transition-colors bg-muted/30 px-2 py-1 rounded-md">Doctor Portal</Link>
              <Link to="/admin/login" className="hover:text-secondary transition-colors bg-muted/30 px-2 py-1 rounded-md">Admin Portal</Link>
            </div>
          </div>
        </div>
        <p className="text-center mt-6 text-[10px] text-muted-foreground font-medium uppercase tracking-widest opacity-60">© 2026 Pharmacist Central Control</p>
      </motion.div>
    </div>
  );
}
