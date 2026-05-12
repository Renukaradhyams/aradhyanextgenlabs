import { Link, useNavigate } from "react-router-dom";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect, useCallback, memo } from "react";
import { 
  ArrowRight, 
  Shield, 
  Clock, 
  Users, 
  Award,
  Phone,
  Smile,
  HeartPulse,
  Sparkles,
  Baby,
  Syringe,
  ChevronLeft,
  ChevronRight,
  Star,
  CheckCircle,
  Activity,
  Search,
  Stethoscope
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { ServiceCard } from "@/components/ui/service-card";
import { DoctorCard } from "@/components/ui/doctor-card";
import { TestimonialCard } from "@/components/ui/testimonial-card";
import { SEOHead } from "@/components/SEOHead";
import { StatisticsSection } from "@/components/sections/StatisticsSection";
import { HygieneSection } from "@/components/sections/HygieneSection";
import { PatientJourneySection } from "@/components/sections/PatientJourneySection";
import { BeforeAfterSection } from "@/components/sections/BeforeAfterSection";
import { InsurancePartnersSection } from "@/components/sections/InsurancePartnersSection";
import { GlassCard } from "@/components/ui/GlassCard";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { AnimatedButton } from "@/components/animation/AnimatedButton";
import { useClinic } from "@/contexts/ClinicContext";
import heroImage from "@/assets/hero-dental.jpg";

const heroSlides = [
  {
    image: heroImage,
    title: "Your Smile, Our",
    highlight: "Passion",
    description: "World-class dental care with 25+ years of excellence. From routine check-ups to advanced treatments — your perfect smile starts here.",
    badge: "Welcome to Gouravi Dental Clinic",
  },
  {
    image: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1920&h=1080&fit=crop&q=80",
    title: "Painless, Precise",
    highlight: "Dentistry",
    description: "State-of-the-art 3D imaging, laser treatments, and sedation options — because your comfort matters as much as your results.",
    badge: "Advanced Technology",
  },
  {
    image: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=1920&h=1080&fit=crop&q=80",
    title: "A Team That",
    highlight: "Truly Cares",
    description: "20+ specialists across every dental discipline, united by one mission — to give you a smile you'll love showing off.",
    badge: "Expert Specialists",
  },
];

const features = [
  { icon: Shield, title: "Advanced Technology", description: "Digital X-rays, 3D scanners & laser dentistry" },
  { icon: Clock, title: "Flexible Hours", description: "Early morning to late evening, 6 days a week" },
  { icon: Users, title: "20+ Specialists", description: "Experts in every branch of modern dentistry" },
  { icon: Award, title: "25+ Years", description: "Trusted by 50,000+ happy patients since 1999" },
];

const services = [
  { icon: Stethoscope, title: "General Dentistry", description: "Comprehensive dental check-ups, cleanings, and preventive care for the whole family." },
  { icon: HeartPulse, title: "Root Canal Treatment", description: "Pain-free root canal therapy to save your natural teeth and relieve discomfort." },
  { icon: Smile, title: "Braces & Aligners", description: "Straighten your teeth with modern braces or invisible aligners for a perfect smile." },
  { icon: Syringe, title: "Dental Implants", description: "Permanent tooth replacement solutions that look and feel like natural teeth." },
  { icon: Baby, title: "Pediatric Dentistry", description: "Gentle dental care specifically designed for children in a friendly environment." },
  { icon: Sparkles, title: "Cosmetic Dentistry", description: "Transform your smile with veneers, bonding, and smile makeover treatments." },
];

const staticTestimonials = [
  { name: "Rahul Mehta", location: "Davanagere", rating: 5, text: "Exceptional service! The staff is friendly and the clinic is spotlessly clean. Highly recommended!" },
  { name: "Sneha Patel", location: "Davangere", rating: 5, text: "I was terrified of root canals, but the team made the entire process painless. Truly world-class!" },
  { name: "Amit Singh", location: "Hubli", rating: 5, text: "Got my dental implants done here and the results are amazing! Natural looking and comfortable." },
];

// Optimized lazy image component
const LazyImage = memo(({ src, alt, className }: { src: string; alt: string; className?: string }) => (
  <img
    src={src}
    alt={alt}
    loading="lazy"
    decoding="async"
    className={className}
  />
));
LazyImage.displayName = "LazyImage";

function HeroCarousel({ slides }: { slides: typeof heroSlides }) {
  const [current, setCurrent] = useState(0);
  const { clinic, path } = useClinic();

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    const interval = setInterval(next, 7000);
    return () => clearInterval(interval);
  }, [next]);

  const slide = slides[current];

  return (
    <section className="relative min-h-[90vh] md:h-[calc(100vh-80px)] md:max-h-[800px] flex items-center overflow-hidden">
      {/* Background images with GPU-optimized transitions */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={slide.image}
            alt="Gouravi Dental Clinic"
            className="w-full h-full object-cover"
            fetchPriority="high"
          />
          {/* Multi-layer gradient for depth */}
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/75 to-foreground/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/40 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Decorative side accent */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary via-accent to-transparent z-10" />

      {/* Content */}
      <div className="container-custom relative z-10 py-20">
        <div className="grid lg:grid-cols-[1fr_auto] gap-12 items-center">
          <div className="max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div key={current}>
                <motion.span 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary/15 backdrop-blur-md rounded-full text-sm font-semibold mb-8 text-primary-foreground/90 border border-primary-foreground/10"
                >
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                  {slide.badge}
                </motion.span>

                <motion.h1 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-background leading-[1.08] mb-6"
                >
                  {slide.title}
                  <span className="block mt-1 gradient-text drop-shadow-lg">{slide.highlight}</span>
                </motion.h1>

                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 }}
                  className="text-base sm:text-lg md:text-xl text-background/75 mb-10 leading-relaxed max-w-xl"
                >
                  {slide.description}
                </motion.p>
              </motion.div>
            </AnimatePresence>

            {/* CTAs */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link to={path("/appointment")}>
                <Button size="lg" className="btn-shine text-base sm:text-lg px-8 py-6 rounded-2xl bg-gradient-to-r from-primary to-accent border-0 shadow-lg hover:shadow-xl transition-all w-full sm:w-auto">
                  Book Appointment
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to={path("/services")}>
                <Button size="lg" variant="outline" className="text-base sm:text-lg px-8 py-6 rounded-2xl border-2 border-background/30 bg-background/10 text-background hover:bg-background/20 backdrop-blur-sm transition-all font-semibold w-full sm:w-auto">
                  Our Services
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </motion.div>

            {/* Emergency contact */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.6 }}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 mt-10"
            >
              <a href={`tel:${clinic.phone}`} className="flex items-center gap-2.5 bg-background/10 backdrop-blur-md rounded-full px-5 py-2.5 border border-background/10 hover:bg-background/20 transition-colors">
                <Phone className="h-4 w-4 text-accent" />
                <span className="text-background font-semibold text-sm">{clinic.phone}</span>
              </a>
              <span className="text-background/60 text-sm flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                24/7 Emergency Care
              </span>
            </motion.div>
          </div>

          {/* Right side trust indicators - desktop only */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="hidden lg:flex flex-col gap-4"
          >
            {[
              { icon: Star, label: "4.9/5 Rating", sub: "Google Reviews" },
              { icon: Award, label: "NABH Accredited", sub: "Since 2018" },
              { icon: Users, label: "50,000+", sub: "Happy Patients" },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.1 }}
                className="flex items-center gap-3 bg-background/8 backdrop-blur-md rounded-2xl px-5 py-4 border border-background/10 min-w-[200px]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20 text-accent">
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-background font-bold text-sm">{item.label}</p>
                  <p className="text-background/50 text-xs">{item.sub}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Carousel controls */}
      <div className="absolute bottom-8 right-6 sm:bottom-10 sm:right-10 z-20 flex items-center gap-3">
        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={prev}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-background/10 backdrop-blur-md text-background hover:bg-background/20 transition-colors border border-background/10" aria-label="Previous slide">
          <ChevronLeft className="h-5 w-5" />
        </motion.button>
        <div className="flex gap-2">
          {slides.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)} aria-label={`Slide ${i + 1}`}
              className={`h-2 rounded-full transition-all duration-500 ${i === current ? "w-8 bg-accent" : "w-2 bg-background/30 hover:bg-background/50"}`} />
          ))}
        </div>
        <motion.button 
          whileHover={{ scale: 1.1 }} 
          whileTap={{ scale: 0.9 }}
          onClick={next}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-background/10 backdrop-blur-md text-background hover:bg-background/20 transition-colors border border-background/10"
          aria-label="Next slide"
        >
          <ChevronRight className="h-5 w-5" />
        </motion.button>
      </div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 hidden md:block"
      >
        <div className="w-6 h-10 rounded-full border-2 border-background/30 flex items-start justify-center p-1.5">
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-1.5 h-1.5 rounded-full bg-background/60"
          />
        </div>
      </motion.div>
    </section>
  );
}

export default function Index() {
  const { clinic, path } = useClinic();
  const [trackingId, setTrackingId] = useState("");
  const [trackingResult, setTrackingResult] = useState<any>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [trackingError, setTrackingError] = useState(false);

  const heroSlides = [
    {
      image: heroImage,
      title: "Your Smile, Our",
      highlight: "Passion",
      description: clinic.description,
      badge: `Welcome to ${clinic.name}`,
    },
    {
      image: clinic.heroImages[0] || "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1920&h=1080&fit=crop&q=80",
      title: "Painless, Precise",
      highlight: "Dentistry",
      description: "State-of-the-art 3D imaging, laser treatments, and sedation options — because your comfort matters as much as your results.",
      badge: "Advanced Technology",
    },
    {
      image: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=1920&h=1080&fit=crop&q=80",
      title: "A Team That",
      highlight: "Truly Cares",
      description: `${clinic.stats.specialists} specialists across every dental discipline, united by one mission — to give you a smile you'll love showing off.`,
      badge: "Expert Specialists",
    },
  ];

  const features = [
    { icon: Shield, title: "Advanced Technology", description: "Digital X-rays, 3D scanners & laser dentistry" },
    { icon: Clock, title: "Flexible Hours", description: `${clinic.workingDays}: ${clinic.workingHours}` },
    { icon: Users, title: `${clinic.stats.specialists} Specialists`, description: "Experts in every branch of modern dentistry" },
    { icon: Award, title: `Est. ${clinic.established}`, description: `Trusted by ${clinic.stats.patients} happy patients` },
  ];

  const clinicDoctors = clinic.doctors.map(d => ({
    name: d.name,
    specialization: d.specialization,
    qualification: d.qualification,
    experience: d.experience,
    availability: d.availability,
    image: d.image,
  }));

  const handleTrack = async () => {
    if (!trackingId) return;
    setIsTracking(true);
    setTrackingError(false);
    setTrackingResult(null);
    try {
      const data = await api.trackAppointment(trackingId, clinic.clinicId);
      setTrackingResult(data);
    } catch {
      setTrackingError(true);
    } finally {
      setIsTracking(false);
    }
  };

  const statusColors: any = {
    'Pending': 'bg-warning/20 text-warning border-warning/30',
    'Confirmed': 'bg-primary/20 text-primary border-primary/30',
    'Arrived': 'bg-blue-500/20 text-blue-600 border-blue-500/30',
    'In Treatment': 'bg-violet-500/20 text-violet-600 border-violet-500/30',
    'Completed': 'bg-success/20 text-success border-success/30',
    'cancelled': 'bg-destructive/20 text-destructive border-destructive/30'
  };

  return (
    <Layout>
      <SEOHead
        title={`Best Dental Clinic in ${clinic.city} | ${clinic.name}`}
        description={clinic.description}
      />

      {/* Hero Carousel */}
      <HeroCarousel slides={heroSlides} />

      {/* Appointment Tracker Section [NEW WOW FEATURE] */}
      <section className="py-20 relative overflow-hidden">
        <div className="container-custom relative z-10">
          <div className="max-w-4xl mx-auto">
            <GlassCard className="p-8 md:p-12 bg-gradient-to-br from-primary/10 via-background/80 to-accent/5 backdrop-blur-xl border-primary/20">
              <div className="grid md:grid-cols-[1.2fr_1fr] gap-12 items-center">
                <div>
                  <Badge className="mb-4 bg-primary/20 text-primary hover:bg-primary/30 border-0 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest">Live Status</Badge>
                  <h2 className="text-3xl md:text-4xl font-black text-foreground mb-4 tracking-tight leading-tight">
                    Track Your <span className="text-primary italic">Smile Journey</span>
                  </h2>
                  <p className="text-muted-foreground mb-8 text-sm md:text-base leading-relaxed font-medium">
                    Enter your unique Appointment ID to see your live treatment status, assigned doctor, and scheduled time in real-time.
                  </p>
                  
                  <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
                    <div className="relative flex flex-col sm:flex-row gap-3">
                      <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        <input 
                          type="text" 
                          value={trackingId}
                          onChange={(e) => setTrackingId(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
                          placeholder="Enter Appointment ID (e.g. APT-101)" 
                          className="w-full h-14 pl-12 pr-4 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all font-bold placeholder:font-medium placeholder:text-muted-foreground/50 text-foreground"
                        />
                      </div>
                      <AnimatedButton 
                        onClick={handleTrack}
                        isLoading={isTracking}
                        className="h-14 px-8"
                      >
                        Track Now
                      </AnimatedButton>
                    </div>
                  </div>
                </div>

                <div className="min-h-[220px] flex items-center justify-center border-l border-border/50 pl-0 md:pl-12">
                   {isTracking ? (
                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                   ) : trackingResult ? (
                     <div className="w-full animate-fade-up">
                        <div className="flex items-center justify-between mb-6">
                           <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Appointment Found</span>
                           <span className={`px-3 py-1 rounded-full text-[10px] font-black border uppercase tracking-wider ${statusColors[trackingResult.status] || 'bg-muted text-muted-foreground'}`}>
                              {trackingResult.status}
                           </span>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Patient</p>
                            <p className="text-lg font-black text-foreground">{trackingResult.patientName}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Doctor</p>
                              <p className="text-sm font-bold text-foreground">Dr. {trackingResult.doctorName}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Time</p>
                              <p className="text-sm font-bold text-foreground">{trackingResult.timeSlot}</p>
                            </div>
                          </div>
                           <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Treatment</p>
                            <p className="text-sm font-bold text-primary italic">{trackingResult.treatmentType}</p>
                          </div>
                        </div>
                      </div>
                   ) : trackingError ? (
                      <div className="text-center space-y-3 animate-fade-in">
                        <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto text-destructive border border-destructive/20">
                           <Activity className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-bold text-destructive">Appointment ID not found</p>
                        <p className="text-xs text-muted-foreground">Please check your ID and try again</p>
                      </div>
                   ) : (
                     <div className="text-center space-y-4 opacity-40">
                        <div className="w-16 h-16 rounded-3xl bg-muted flex items-center justify-center mx-auto mb-4 border-2 border-dashed border-border group-hover:border-primary/20 transition-colors">
                           <Activity className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground tracking-tighter">Results will appear here</p>
                     </div>
                   )}
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Features Strip */}
      <section className="py-14 relative bg-blobs">
        <div className="container-custom relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                whileHover={{ y: -6 }}
                className="glass-card-strong rounded-2xl p-5 flex items-start gap-4 transition-shadow duration-300 hover:shadow-3d"
              >
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-md">
                  <feature.icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm mb-0.5">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Preview */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-3d">
                <LazyImage
                  src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=800&h=600&fit=crop&q=75"
                  alt="Gouravi Dental Clinic Reception"
                  className="w-full h-[380px] lg:h-[480px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent" />
              </div>
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="absolute -bottom-5 -right-5 glass-card-strong p-5 rounded-2xl shadow-3d hidden md:block"
              >
                <p className="text-3xl font-bold gradient-text">25+</p>
                <p className="text-xs text-muted-foreground">Years of Excellence</p>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <SectionHeader
                badge="About Us"
                title="Trusted Dental Care Since 1999"
                description="At Gouravi Dental Clinic, we believe everyone deserves a healthy, beautiful smile. Our mission is to provide comprehensive dental care with compassion, expertise, and cutting-edge technology."
                align="left"
              />
              <div className="mt-8 space-y-3.5">
                {[
                  "State-of-the-art facilities with latest dental technology",
                  "Team of 20+ specialized and experienced dentists",
                  "Comfortable and anxiety-free treatment environment",
                  "Affordable treatment plans with easy payment options",
                ].map((item, index) => (
                  <motion.div 
                    key={index} 
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: 15 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: index * 0.08 }}
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-success/15 text-success flex-shrink-0">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                    <span className="text-sm text-muted-foreground">{item}</span>
                  </motion.div>
                ))}
              </div>
              <div className="mt-8">
                <Link to={path("/doctors")}>
                  <Button variant="outline" size="lg" className="rounded-xl border-primary/30 hover:bg-primary/5">
                    View All Doctors
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="section-padding relative bg-blobs">
        <div className="container-custom relative z-10">
          <SectionHeader
            badge="Our Services"
            title="Comprehensive Dental Care"
            description="From preventive care to advanced treatments, we offer a full range of dental services to keep your smile healthy and beautiful."
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <ServiceCard
                key={service.title}
                icon={service.icon}
                title={service.title}
                description={service.description}
                variant={index === 0 ? "featured" : "default"}
              />
            ))}
          </div>
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="mt-12 text-center"
          >
            <Link to="/services">
              <Button size="lg" className="btn-shine btn-glow rounded-xl bg-gradient-to-r from-primary to-accent border-0">
                View All Services
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Statistics Section */}
      <StatisticsSection />

      {/* Patient Journey Section */}
      <PatientJourneySection />

      {/* Doctors Section */}
      <section className="section-padding">
        <div className="container-custom">
          <SectionHeader
            badge="Our Team"
            title="Meet Our Expert Dentists"
            description="Our team of highly qualified dental specialists are committed to providing you with the best care possible."
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {clinicDoctors.map((doctor, index) => (
              <motion.div
                key={doctor.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <DoctorCard {...doctor} />
              </motion.div>
            ))}
          </div>
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <Link to="/doctors">
              <Button variant="outline" size="lg" className="rounded-xl border-primary/30 hover:bg-primary/5">
                View All Doctors
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Hygiene Section */}
      <HygieneSection />

      {/* Before/After Section */}
      <BeforeAfterSection />

      {/* Testimonials Section */}
      <section className="section-padding relative bg-blobs">
        <div className="container-custom relative z-10">
          <SectionHeader
            badge="Testimonials"
            title="What Our Patients Say"
            description="Don't just take our word for it. Here's what our patients have to say about their experience at Gouravi."
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {staticTestimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <TestimonialCard {...testimonial} />
              </motion.div>
            ))}
          </div>
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <Link to="/testimonials">
              <Button variant="outline" size="lg" className="rounded-xl border-primary/30 hover:bg-primary/5">
                Read More Reviews
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Insurance Partners Section */}
      <InsurancePartnersSection />

      {/* Final CTA Section */}
      <section className="section-padding">
        <div className="container-custom">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative bg-gradient-to-br from-foreground via-foreground to-foreground/95 rounded-3xl overflow-hidden p-8 md:p-12 lg:p-16 shadow-3d"
          >
            {/* Dot pattern */}
            <div className="absolute inset-0 opacity-[0.03]">
              <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--background)) 1px, transparent 0)', backgroundSize: '32px 32px' }} />
            </div>
            <div className="absolute top-0 right-0 w-72 h-72 bg-primary/20 rounded-full blur-[100px]" />
            <div className="absolute bottom-0 left-1/3 w-52 h-52 bg-accent/15 rounded-full blur-[80px]" />

            <div className="relative z-10 flex flex-col lg:flex-row items-center gap-10">
              <div className="flex-1 text-center lg:text-left">
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-background mb-4">
                  Ready for Your <span className="gradient-text">Best Smile?</span>
                </h2>
                <p className="text-base sm:text-lg text-background/70 mb-8 max-w-xl mx-auto lg:mx-0">
                  Book your appointment today and take the first step towards a healthier, brighter smile. 
                  Our friendly team is ready to welcome you.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link to={path("/appointment")}>
                    <Button size="lg" variant="secondary" className="btn-shine text-base sm:text-lg px-8 py-6 rounded-2xl shadow-lg font-semibold w-full sm:w-auto">
                      Book Appointment
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <a href={`tel:${clinic.phone}`}>
                    <Button size="lg" className="text-base sm:text-lg px-8 py-6 rounded-2xl bg-accent text-accent-foreground hover:bg-accent/90 shadow-lg font-semibold w-full sm:w-auto">
                      <Phone className="mr-2 h-5 w-5" />
                      Call Now — 24/7
                    </Button>
                  </a>
                </div>
              </div>

              {/* Stats mini */}
              <div className="grid grid-cols-2 gap-4 flex-shrink-0 w-full sm:w-auto max-w-xs">
                {[
                  { val: "50K+", label: "Happy Patients" },
                  { val: "25+", label: "Years" },
                  { val: "20+", label: "Specialists" },
                  { val: "24/7", label: "Emergency" },
                ].map((item) => (
                  <div key={item.label} className="bg-background/5 backdrop-blur-sm border border-background/10 rounded-2xl p-4 sm:p-5 text-center">
                    <p className="text-xl sm:text-2xl font-extrabold text-background">{item.val}</p>
                    <p className="text-xs text-background/60 mt-0.5">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
