import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ArrowLeft, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SEOHead } from "@/components/SEOHead";
import { useToast } from "@/hooks/use-toast";

export default function PatientLogin() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      localStorage.setItem("patientAuth", JSON.stringify({ name: "Rahul Mehta", email, role: "patient" }));
      toast({ title: "Welcome back!", description: "You've been logged in successfully." });
      navigate("/patient/dashboard");
    } else {
      localStorage.setItem("patientAuth", JSON.stringify({ name, email, role: "patient" }));
      toast({ title: "Account Created!", description: "Your patient account has been created." });
      navigate("/patient/dashboard");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background p-6">
      <SEOHead title="Patient Login — Gouravi Dental" description="Login to your patient account" />
      
      {/* Background Blurs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-[360px]">
        
        <Link to="/" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground mb-4 transition-all text-xs font-medium group">
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" /> Back to website
        </Link>

        <div className="bg-card/70 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/20 overflow-hidden">
          {/* Card Header Image */}
          <div className="relative h-28 overflow-hidden group">
            <img src="https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=800&q=80" alt="Dental Care" className="w-full h-full object-cover grayscale-[0.2] group-hover:scale-110 transition-transform duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent" />
            <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
              <div>
                <h2 className="text-white font-bold text-lg tracking-tight">{isLogin ? "Patient Access" : "Join Portal"}</h2>
                <p className="text-white/70 text-[10px] uppercase font-bold tracking-widest">Gouravi Smiles</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-lg">
                <Heart className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>

          <div className="p-8 space-y-4">
            <div className="flex gap-1 bg-muted/50 rounded-2xl p-1 mb-2">
              <button onClick={() => setIsLogin(true)}
                className={`flex-1 py-1.5 text-[10px] font-bold rounded-xl transition-all ${isLogin ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:bg-white/5"}`}>
                Login
              </button>
              <button onClick={() => setIsLogin(false)}
                className={`flex-1 py-1.5 text-[10px] font-bold rounded-xl transition-all ${!isLogin ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:bg-white/5"}`}>
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Full Name</Label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" required
                      className="rounded-2xl h-11 border-0 bg-muted/50 text-xs focus:ring-2 focus:ring-primary/20 transition-all font-medium" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Phone</Label>
                    <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 XXXX" required
                      className="rounded-2xl h-11 border-0 bg-muted/50 text-xs focus:ring-2 focus:ring-primary/20 transition-all font-medium" />
                  </div>
                </div>
              )}
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Email Identifier</Label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required
                    className="pl-10 rounded-2xl h-11 border-0 bg-muted/50 text-xs focus:ring-2 focus:ring-primary/20 transition-all font-medium" />
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between pl-1">
                  <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Secret PIN</Label>
                  <button type="button" className="text-[10px] text-primary hover:text-primary/80 transition-colors font-bold">Forgot?</button>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required
                    className="pl-10 pr-10 rounded-2xl h-11 border-0 bg-muted/50 text-xs focus:ring-2 focus:ring-primary/20 transition-all" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full rounded-2xl h-12 bg-primary hover:bg-primary/90 text-white font-bold text-sm shadow-xl shadow-primary/20 transition-all transform active:scale-95 mt-2 flex items-center justify-center gap-2 group">
                {isLogin ? (<>Unlock Workspace <Lock className="w-4 h-4 group-hover:scale-110 transition-transform" /></>) : "Initialize Account"}
              </Button>
            </form>

            <div className="pt-4 border-t border-border/20 flex items-center justify-between text-[9px] font-bold text-muted-foreground uppercase tracking-tighter">
              <Link to="/doctor/login" className="hover:text-primary transition-colors bg-muted/30 px-2 py-1 rounded-md">Doctor Portal</Link>
              <Link to="/admin/login" className="hover:text-primary transition-colors bg-muted/30 px-2 py-1 rounded-md">Admin Portal</Link>
            </div>
          </div>
        </div>
        <p className="text-center mt-6 text-[10px] text-muted-foreground font-medium uppercase tracking-widest opacity-60">© 2026 Your Healthcare Journey</p>
      </motion.div>
    </div>
  );
}
