import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { Menu, X, Phone, Clock, MapPin, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useClinic } from "@/contexts/ClinicContext";

export function SmartHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { scrollY } = useScroll();
  const { clinic, clinicId, path } = useClinic();

  const navigation = [
    { name: "Home", href: path("/") },
    { name: "About", href: path("/about") },
    { name: "Services", href: path("/services") },
    { name: "Doctors", href: path("/doctors") },
    { name: "Gallery", href: path("/gallery") },
    { name: "Blog", href: path("/blog") },
    { name: "Contact", href: path("/contact") },
  ];

  const portalLinks = [
    { name: "Patient Portal", href: path("/patient/login") },
    { name: "Doctor Portal", href: path("/doctor/login") },
    { name: "Receptionist Portal", href: path("/staff/login") },
    { name: "Admin Panel", href: path("/admin/login") },
    { name: "Pharmacist Portal", href: path("/pharmacist/login") },
  ];

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setIsVisible(!(latest > previous && latest > 150));
    setIsScrolled(latest > 50);
  });

  useEffect(() => { setMobileMenuOpen(false); }, [location.pathname]);

  return (
    <>
      <motion.header
        className="sticky top-0 z-50 w-full"
        initial={{ y: 0 }}
        animate={{ y: isVisible ? 0 : -120 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Platform breadcrumb bar */}
        <div className="bg-slate-100 text-slate-500 text-xs py-1.5 border-b border-slate-200">
          <div className="container-custom flex items-center justify-between">
            <Link to="/" className="flex items-center gap-1.5 hover:text-blue-600 font-medium transition-colors">
              <ArrowLeft className="h-3 w-3" />
              <span>Aradhya NextGen Labs</span>
            </Link>
            <span className="text-slate-400 font-medium hidden sm:block">{clinic.name}</span>
          </div>
        </div>

        {/* Top info bar */}
        <motion.div
          className="hidden md:block bg-gradient-to-r from-primary via-primary to-accent text-primary-foreground"
          animate={{ opacity: isScrolled ? 0 : 1, height: isScrolled ? 0 : "auto" }}
          transition={{ duration: 0.2 }}
        >
          <div className="container-custom py-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  <span>{clinic.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span className="truncate max-w-xs">{clinic.address}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{clinic.workingDays}: {clinic.workingHours}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Main nav */}
        <nav className={cn(
          "border-b transition-all duration-500",
          isScrolled ? "glass-card-strong shadow-3d" : "bg-card/80 backdrop-blur-md"
        )}>
          <div className="container-custom">
            <div className="flex h-16 md:h-20 items-center justify-between">
              {/* Logo */}
              <Link to={path("/")} className="flex items-center gap-3 group" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                <motion.div
                  className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold text-lg md:text-xl shadow-lg"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  {clinic.logoLetter}
                </motion.div>
                <div className="flex flex-col">
                  <span className="text-lg md:text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                    {clinic.shortName}
                  </span>
                  <span className="text-xs text-muted-foreground hidden sm:block">
                    {clinic.name.replace(clinic.shortName, '').trim().replace(/^[-–]?\s*/, '')}
                  </span>
                </div>
              </Link>

              {/* Desktop nav */}
              <div className="hidden lg:flex lg:items-center lg:gap-1">
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      "relative px-4 py-2 text-sm font-medium rounded-xl transition-all duration-300",
                      location.pathname === item.href
                        ? "text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-primary/5"
                    )}
                  >
                    {item.name}
                    {location.pathname === item.href && (
                      <motion.div layoutId={`nav-${clinicId}`} className="absolute inset-0 bg-primary/10 rounded-xl -z-10 border border-primary/20" transition={{ type: "spring", stiffness: 300, damping: 30 }} />
                    )}
                  </Link>
                ))}
              </div>

              {/* CTAs */}
              <div className="hidden lg:flex lg:items-center lg:gap-3">
                <div className="relative group">
                  <Button variant="ghost" size="sm" className="rounded-xl text-muted-foreground hover:text-foreground">Portals ▾</Button>
                  <div className="absolute right-0 top-full mt-1 w-44 bg-card border rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 overflow-hidden">
                    {portalLinks.map((link) => (
                      <Link key={link.name} to={link.href} className="block px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-primary/5 transition-colors">{link.name}</Link>
                    ))}
                  </div>
                </div>
                <Link to={path("/appointment")}>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button className="btn-shine btn-glow rounded-xl bg-gradient-to-r from-primary to-accent border-0">Book Appointment</Button>
                  </motion.div>
                </Link>
              </div>

              {/* Mobile toggle */}
              <motion.button type="button" className="lg:hidden p-2 rounded-xl hover:bg-primary/10 transition-colors" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} whileTap={{ scale: 0.95 }}>
                <span className="sr-only">Toggle menu</span>
                <AnimatePresence mode="wait">
                  {mobileMenuOpen
                    ? <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}><X className="h-6 w-6" /></motion.div>
                    : <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}><Menu className="h-6 w-6" /></motion.div>
                  }
                </AnimatePresence>
              </motion.button>
            </div>
          </div>

          {/* Mobile menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="lg:hidden absolute top-full left-0 right-0 bg-background/95 backdrop-blur-xl border-b shadow-3d overflow-hidden z-50">
                <div className="container-custom py-4 space-y-2">
                  {navigation.map((item, index) => (
                    <motion.div key={item.name} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }}>
                      <Link to={item.href} onClick={() => setMobileMenuOpen(false)} className={cn("block px-4 py-3 text-sm font-medium rounded-xl transition-colors", location.pathname === item.href ? "bg-primary/10 text-primary border border-primary/20" : "text-muted-foreground hover:text-foreground hover:bg-primary/5")}>{item.name}</Link>
                    </motion.div>
                  ))}
                  <div className="border-t border-border/50 pt-2 mt-2">
                    <p className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Portals</p>
                    {portalLinks.map((link, index) => (
                      <motion.div key={link.name} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + index * 0.05 }}>
                        <Link to={link.href} onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-primary/5 rounded-xl transition-colors">{link.name}</Link>
                      </motion.div>
                    ))}
                  </div>
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="pt-2">
                    <Link to={path("/appointment")} onClick={() => setMobileMenuOpen(false)}>
                      <Button className="w-full btn-shine btn-glow rounded-xl bg-gradient-to-r from-primary to-accent border-0">Book Appointment</Button>
                    </Link>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </motion.header>
    </>
  );
}
