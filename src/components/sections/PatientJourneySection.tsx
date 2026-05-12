import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { 
  CalendarCheck, 
  ClipboardList, 
  Clock,
  ArrowRight,
  Stethoscope,
  Smile
} from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { Badge } from "@/components/ui/badge";

const steps = [
  {
    icon: CalendarCheck,
    title: "Book Appointment",
    description: "Schedule your visit online or call us. Choose your preferred date and time.",
    color: "bg-blue-500",
  },
  {
    icon: ClipboardList,
    title: "Initial Consultation",
    description: "Meet our expert dentist for a comprehensive oral health assessment.",
    color: "bg-primary",
  },
  {
    icon: Stethoscope,
    title: "Treatment Plan",
    description: "Receive a personalized treatment plan with clear cost estimates.",
    color: "bg-accent",
  },
  {
    icon: Smile,
    title: "Healthy Smile",
    description: "Complete your treatment and enjoy your transformed, confident smile!",
    color: "bg-success",
  },
];

export function PatientJourneySection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="section-padding" ref={ref}>
      <div className="container-custom">
        <SectionHeader
          badge="Your Journey"
          title="Simple Steps to Your Perfect Smile"
          description="We've made dental care easy and stress-free from start to finish"
        />
        
        <div className="mt-16 md:mt-24 relative max-w-5xl mx-auto">
          {/* Central Vertical Spine */}
          <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-primary/20 via-accent/30 to-success/20 md:-translate-x-1/2 rounded-full hidden sm:block" />
          
          <div className="space-y-12 md:space-y-24 relative z-10">
            {steps.map((step, index) => {
              const isEven = index % 2 === 0;
              return (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 40 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                  className={`flex flex-col sm:flex-row items-start sm:items-center w-full relative ${
                    !isEven ? "sm:flex-row-reverse" : ""
                  }`}
                >
                  {/* Empty space for desktop alternating layout */}
                  <div className="hidden sm:block sm:w-1/2" />

                  {/* Icon Node */}
                  <div className="absolute left-8 sm:left-1/2 -translate-x-1/2 flex items-center justify-center hidden sm:flex">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 10 }}
                      className={`w-16 h-16 rounded-full ${step.color} shadow-lg shadow-${step.color.split('-')[1]}/30 flex items-center justify-center text-white relative z-10 border-4 border-background`}
                    >
                      <step.icon className="w-8 h-8" />
                      <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-background border-2 border-current text-foreground text-xs font-bold flex items-center justify-center">
                        {index + 1}
                      </div>
                    </motion.div>
                  </div>

                  {/* Content Card */}
                  <div className={`w-full sm:w-1/2 pt-8 sm:pt-0 pl-6 sm:pl-0 ${
                    !isEven ? "sm:pr-16 md:pr-24 text-left sm:text-right" : "sm:pl-16 md:pl-24 text-left"
                  }`}>
                    {/* Mobile Icon (since absolute absolute breaks flex flow) */}
                    <div className={`sm:hidden w-14 h-14 rounded-full ${step.color} shadow-md flex items-center justify-center text-white mb-4 relative`}>
                       <step.icon className="w-6 h-6" />
                       <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-background border border-current text-foreground text-[10px] font-bold flex items-center justify-center">
                        {index + 1}
                      </div>
                    </div>

                    <div className="group relative bg-card/60 backdrop-blur-md border border-border/50 p-6 md:p-8 rounded-[2rem] hover:bg-card hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[2rem]" />
                      <div className="relative z-10">
                        <Badge variant="outline" className={`mb-4 rounded-lg bg-background ${!isEven && "sm:ml-auto block w-fit"}`}>Step {index + 1}</Badge>
                        <h3 className="text-2xl font-bold text-foreground mb-3 tracking-tight">
                          {step.title}
                        </h3>
                        <p className="text-muted-foreground leading-relaxed font- মাঝারি">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
