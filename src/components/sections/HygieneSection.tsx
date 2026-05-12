import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { 
  ShieldCheck, 
  Sparkles, 
  Droplets, 
  Wind, 
  ThermometerSun,
  CheckCircle2
} from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";

const hygieneItems = [
  {
    icon: ShieldCheck,
    title: "Sterilized Equipment",
    description: "All instruments are autoclaved and sterilized after each use",
  },
  {
    icon: Sparkles,
    title: "Disposable Items",
    description: "Single-use gloves, masks, and protective covers for every patient",
  },
  {
    icon: Droplets,
    title: "Hospital-Grade Disinfection",
    description: "Surfaces cleaned with medical-grade disinfectants",
  },
  {
    icon: Wind,
    title: "HEPA Air Filtration",
    description: "Advanced air purification system in all treatment rooms",
  },
  {
    icon: ThermometerSun,
    title: "Temperature Monitoring",
    description: "Regular health checks for all staff members",
  },
];

export function HygieneSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="section-padding relative overflow-hidden" ref={ref}>
      {/* Clean medical background */}
      <div className="absolute inset-0 bg-gradient-to-br from-secondary/50 via-background to-primary/5" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-accent/5 rounded-full blur-[100px]" />
      <div className="container-custom relative z-10">
        <SectionHeader
          badge="Your Safety First"
          title="Hygiene & Safety Standards"
          description="We follow strict infection control protocols that meet international healthcare standards"
        />
        
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hygieneItems.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, x: -30 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="flex items-start gap-4 p-6 bg-card rounded-2xl border group hover:border-primary/30 hover:shadow-soft transition-all"
            >
              <motion.div
                className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-success/10 text-success"
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                <item.icon className="h-6 w-6" />
              </motion.div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-foreground">{item.title}</h3>
                  <CheckCircle2 className="h-4 w-4 text-success" />
                </div>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Certification badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-12 flex flex-wrap justify-center gap-6"
        >
          {["ISO 9001:2015", "NABH Accredited", "WHO Standards"].map((cert) => (
            <div
              key={cert}
              className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border"
            >
              <ShieldCheck className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-foreground">{cert}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
