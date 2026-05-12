import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, CalendarDays, Users, ClipboardList,
  LogOut, Menu, X, ChevronRight, FileText, Search,
} from "lucide-react";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SEOHead } from "@/components/SEOHead";
import { mockDoctors } from "@/data/mockData";

interface DoctorLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

const sidebarLinks = [
  { label: "Dashboard", href: "/doctor/dashboard", icon: LayoutDashboard },
  { label: "My Patients", href: "/doctor/patients", icon: Users },
  { label: "Treatment Notes", href: "/doctor/notes", icon: ClipboardList },
  { label: "Schedule", href: "/doctor/schedule", icon: CalendarDays },
];

export function DoctorLayout({ children, title, subtitle }: DoctorLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const auth = JSON.parse(localStorage.getItem("doctorAuth") || '{"name":"Doctor","id":"unknown"}');
  const doctor = mockDoctors.find((d) => d.id === auth.id) || { name: auth.name, specialization: "Dentist", id: auth.id };

  const handleLogout = () => {
    localStorage.removeItem("doctorAuth");
    localStorage.removeItem("doctorAuthToken");
    navigate("/doctor/login");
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
      <SEOHead title={`${title} — Doctor Portal`} description="Doctor portal - DentalCare Pro" />

      <aside className="hidden lg:flex w-[260px] flex-col bg-card border-r min-h-screen sticky top-0">
        <div className="p-5 border-b">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center text-lg shadow-md">🦷</div>
            <div>
              <span className="font-bold text-foreground text-sm tracking-tight">DentalCare Pro</span>
              <p className="text-[11px] text-muted-foreground">Doctor Portal</p>
            </div>
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {sidebarLinks.map((link) => <NavItem key={link.href} link={link} />)}
        </nav>
        <div className="p-3 border-t">
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all w-full">
            <LogOut className="h-[18px] w-[18px]" /><span>Logout</span>
          </button>
        </div>
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-[260px] bg-card border-r z-50 lg:hidden shadow-xl">
              <div className="p-5 border-b flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center text-lg shadow-md">🦷</div>
                  <div>
                    <span className="font-bold text-foreground text-sm">DentalCare Pro</span>
                    <p className="text-[11px] text-muted-foreground">Doctor Portal</p>
                  </div>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg hover:bg-muted"><X className="h-5 w-5" /></button>
              </div>
              <nav className="p-3 space-y-1">
                {sidebarLinks.map((link) => <NavItem key={link.href} link={link} mobile />)}
              </nav>
              <div className="p-3 border-t mt-auto">
                <button onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all w-full">
                  <LogOut className="h-[18px] w-[18px]" /><span>Logout</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 bg-card/80 backdrop-blur-xl border-b h-16 flex items-center px-4 lg:px-6 gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-muted transition-colors">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1 max-w-sm">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search patients..." className="pl-10 rounded-full bg-muted/50 border-0 h-9 text-sm" />
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <NotificationBell />
            <div className="flex items-center gap-2.5 pl-2 border-l ml-1">
              <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center text-sm font-semibold text-primary-foreground shadow-sm">
                {doctor.name.replace("Dr. ", "").charAt(0)}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-foreground leading-tight">{doctor.name}</p>
                <p className="text-[11px] text-muted-foreground leading-tight">{doctor.specialization}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="mb-6">
            <h1 className="text-xl md:text-2xl font-bold text-foreground">{title}</h1>
            {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
          </motion.div>
          {children}
        </main>
      </div>
    </div>
  );
}
