import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, CalendarDays, UserPlus, Clock, Users,
  LogOut, Menu, X, ChevronRight, Search, Power,
} from "lucide-react";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SEOHead } from "@/components/SEOHead";

interface StaffLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

const sidebarLinks = [
  { label: "Dashboard", href: "/staff/dashboard", icon: LayoutDashboard },
  { label: "Patients", href: "/staff/patients", icon: Users },
  { label: "Add Patient", href: "/staff/add-patient", icon: UserPlus },
  { label: "Appointments", href: "/staff/appointments", icon: CalendarDays },
  { label: "Visit Status", href: "/staff/status", icon: Clock },
];

export function StaffLayout({ children, title, subtitle }: StaffLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const auth = JSON.parse(localStorage.getItem("staffAuth") || '{"name":"Meera K.","staffId":"s1"}');

  const handleLogout = () => {
    localStorage.removeItem("staffAuth");
    localStorage.removeItem("staffAuthToken");
    navigate("/staff/login");
  };

  const NavItem = ({ link, mobile = false }: { link: typeof sidebarLinks[0]; mobile?: boolean }) => {
    const isActive = location.pathname === link.href;
    return (
      <Link to={link.href} onClick={mobile ? () => setSidebarOpen(false) : undefined}
        className={cn(
          "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
          isActive
            ? "bg-primary text-primary-foreground shadow-md"
            : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
        )}>
        <link.icon className="h-[18px] w-[18px]" />
        <span>{link.label}</span>
        {isActive && <ChevronRight className="h-4 w-4 ml-auto opacity-70" />}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-dashboard-gradient flex">
      <SEOHead title={`${title} — Staff`} description="Staff portal - DentalCare Pro" />

      <aside className="hidden lg:flex w-[280px] flex-col bg-card border-r min-h-screen sticky top-0 z-40">
        <div className="p-6 border-b">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xl shadow-lg shadow-primary/20 transition-transform group-hover:scale-105">🦷</div>
            <div className="overflow-hidden">
              <span className="font-black text-foreground text-sm tracking-tighter block truncate uppercase">SmileCare Portal</span>
              <p className="text-[10px] font-black uppercase tracking-widest text-primary opacity-60">Admin Desk</p>
            </div>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          {sidebarLinks.map((link) => <NavItem key={link.href} link={link} />)}
        </nav>
        <div className="p-4 border-t bg-muted/20">
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all w-full group">
            <LogOut className="h-[18px] w-[18px] group-hover:-translate-x-1 transition-transform" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-[100] lg:hidden">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-foreground/30 backdrop-blur-md" 
              onClick={() => setSidebarOpen(false)} 
            />
            <motion.aside 
              initial={{ x: -280 }} 
              animate={{ x: 0 }} 
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute left-0 top-0 bottom-0 w-[280px] bg-card border-r shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xl shadow-lg shadow-primary/20">🦷</div>
                  <div>
                    <span className="font-black text-foreground text-sm tracking-tighter block uppercase">SmileCare</span>
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary leading-tight">Mobile Desk</p>
                  </div>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-xl hover:bg-muted transition-colors"><X className="h-5 w-5" /></button>
              </div>
              <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
                {sidebarLinks.map((link) => <NavItem key={link.href} link={link} mobile />)}
              </nav>
              <div className="p-4 border-t mt-auto">
                <button onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all w-full">
                  <LogOut className="h-[18px] w-[18px]" /><span>Logout</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-h-screen relative overflow-x-hidden">
        <header className="sticky top-0 z-30 bg-card/80 backdrop-blur-xl border-b h-16 flex items-center px-4 lg:px-6 gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-muted transition-colors">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1 max-w-sm">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search records..." className="pl-10 rounded-xl bg-muted/30 border-0 h-10 text-sm focus-visible:ring-primary/20" />
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <NotificationBell />
            <div className="flex items-center gap-3 pl-3 border-l ml-2">
              <div className="flex flex-col items-end hidden xs:flex">
                <p className="text-sm font-bold text-foreground leading-tight">{auth.name || "Meera K."}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-primary leading-tight mt-0.5">Receptionist</p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 border border-white/20">
                {(auth.name || "M")[0]}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all ml-1"
              title="Logout"
            >
              <Power className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-[1600px] mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              key={location.pathname}
              className="w-full"
            >
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-1">
                   <div className="w-1 h-3 rounded-full bg-primary" />
                   <p className="text-[10px] font-black uppercase tracking-widest text-primary opacity-80">Clinic Operations</p>
                </div>
                <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">{title}</h1>
                {subtitle && <p className="text-sm text-muted-foreground mt-1 font-medium">{subtitle}</p>}
              </div>
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
