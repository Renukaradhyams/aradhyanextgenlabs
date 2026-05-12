import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { UserCheck, ArrowLeft, Eye, EyeOff, Mail, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEOHead } from "@/components/SEOHead";
import { staffMembers } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function StaffLogin() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSelection = (id: string) => {
    setSelectedStaffId(id);
    setError("");
    if (id === "s1") {
      setUsername("meera@staff.aradhyanextgenlabs.space");
    } else if (id) {
      setUsername(`${id}@staff.aradhyanextgenlabs.space`);
    } else {
      setUsername("");
    }
  };

  const handleLogin = async () => {
    if (!username || !password) { setError("Fill required fields"); return; }
    setIsLoading(true);
    setError("");
    try {
      const data = await api.login(username, password, "staff");
      localStorage.setItem("staffAuthToken", data.token);
      localStorage.setItem("staffAuth", JSON.stringify(data.staff));
      toast({ title: "Welcome back!", description: "Staff access granted." });
      navigate("/staff/dashboard");
    } catch (err: any) {
      setError(err.message || "Invalid credentials");
    } finally {
      setIsLoading(false);
    }
  };

  const selected = staffMembers.find((s) => s.id === selectedStaffId);

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-warning/10 via-background to-background p-6">
      <SEOHead title="Staff Login — Gouravi Dental" description="Staff login portal" />
      
      {/* Background Blurs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-warning/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-[380px]">
        
        <Link to="/" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground mb-4 transition-all text-xs font-medium group">
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" /> Back to website
        </Link>

        <div className="bg-card/70 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/20 overflow-hidden">
          {/* Card Header Image */}
          <div className="relative h-28 overflow-hidden group">
            <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80" alt="Reception" className="w-full h-full object-cover grayscale-[0.3] group-hover:scale-110 transition-transform duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
              <div>
                <h2 className="text-white font-bold text-lg tracking-tight">Staff Portal</h2>
                <p className="text-white/70 text-[10px] uppercase font-bold tracking-widest">Gouravi Dental</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-lg">
                <UserCheck className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>

          <div className="p-8 space-y-5">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Selection Assistant</Label>
              <select value={selectedStaffId} onChange={(e) => handleSelection(e.target.value)}
                className="w-full border-0 rounded-2xl px-4 py-1.5 bg-muted/50 text-foreground text-xs h-11 focus:ring-2 focus:ring-warning/20 transition-all cursor-pointer appearance-none">
                <option value="">Choose identity...</option>
                {staffMembers.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Universal Identity (ID/Email)</Label>
              <div className="relative group">
                <Input placeholder="Enter your username or ID..." value={username}
                  onChange={(e) => { setUsername(e.target.value); setError(""); }}
                  className="rounded-2xl h-11 pl-10 border-0 bg-muted text-xs focus:ring-2 focus:ring-warning/20 transition-all font-medium" />
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-warning transition-colors" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between pl-1">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Secret Key</Label>
                <button type="button" className="text-[10px] text-warning hover:text-warning/80 transition-colors font-bold">Forgot?</button>
              </div>
              <div className="relative group">
                <Input type={showPassword ? "text" : "password"} placeholder="••••••••" value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  className="rounded-2xl h-11 pl-10 pr-10 border-0 bg-muted text-xs focus:ring-2 focus:ring-warning/20 transition-all font-medium" />
                <Shield className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-warning transition-colors" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg hover:bg-white/10">
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10.5px] text-destructive font-black text-center bg-destructive/5 py-2 rounded-xl border border-destructive/10 leading-tight px-3">{error}</motion.p>}

            <Button disabled={isLoading} className="w-full rounded-2xl h-12 bg-warning hover:bg-warning/90 text-white font-bold text-sm shadow-xl shadow-warning/20 transition-all transform active:scale-95 flex items-center justify-center gap-2 group mt-2" onClick={handleLogin}>
              {isLoading ? "Verifying Access..." : (<>Authorize Portal <UserCheck className="w-4 h-4 group-hover:scale-110 transition-transform" /></>)}
            </Button>

            <div className="pt-4 border-t border-border/20 flex items-center justify-between text-[9px] font-bold text-muted-foreground uppercase tracking-tighter">
              <Link to="/doctor/login" className="hover:text-warning transition-colors bg-muted/40 px-2.5 py-1.5 rounded-xl">Doctor Portal</Link>
              <Link to="/admin/login" className="hover:text-warning transition-colors bg-muted/40 px-2.5 py-1.5 rounded-xl">Admin Portal</Link>
            </div>
          </div>
        </div>
        <p className="text-center mt-6 text-[10px] text-muted-foreground font-black uppercase tracking-widest opacity-60">© 2026 Gouravi Dental Clinic • Security Module 4.0</p>
      </motion.div>
    </div>
  );
}
