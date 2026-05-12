import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { CheckCircle } from "lucide-react";

interface TimelineStep {
  title: string;
  description: string;
}

interface ServiceTimelineProps {
  steps: TimelineStep[];
}

export function ServiceTimeline({ steps }: ServiceTimelineProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <div ref={ref} className="relative">
      {/* Vertical line */}
      <motion.div
        className="absolute left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary to-primary/30 origin-top"
        initial={{ scaleY: 0 }}
        animate={inView ? { scaleY: 1 } : {}}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      />

      <div className="space-y-8">
        {steps.map((step, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: index * 0.15 }}
            className="relative pl-14 group"
          >
            {/* Step number/dot */}
            <motion.div
              initial={{ scale: 0 }}
              animate={inView ? { scale: 1 } : {}}
              transition={{ 
                duration: 0.4, 
                delay: index * 0.15 + 0.2,
                type: "spring",
                stiffness: 300
              }}
              className="absolute left-0 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold shadow-lg group-hover:scale-110 transition-transform"
            >
              {index + 1}
            </motion.div>

            {/* Content */}
            <div className="bg-card p-5 rounded-xl border hover:border-primary/30 hover:shadow-soft transition-all cursor-pointer group-hover:translate-x-2">
              <h4 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                {step.title}
              </h4>
              <p className="text-sm text-muted-foreground">
                {step.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
