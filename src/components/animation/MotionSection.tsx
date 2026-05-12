import { ReactNode } from "react";
import { motion, Variants } from "framer-motion";
import { fadeUp, staggerContainer, staggerItem } from "@/config/animations";
import { useReducedMotion } from "@/hooks/use-scroll-animation";
import { cn } from "@/lib/utils";

interface MotionSectionProps {
  children: ReactNode;
  className?: string;
  variant?: "fadeUp" | "stagger";
  delay?: number;
}

export function MotionSection({ 
  children, 
  className,
  variant = "fadeUp",
  delay = 0,
}: MotionSectionProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

interface MotionItemProps {
  children: ReactNode;
  className?: string;
  index?: number;
}

export function MotionItem({ children, className, index = 0 }: MotionItemProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={staggerItem.initial}
      whileInView={staggerItem.whileInView}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ 
        ...staggerItem.transition, 
        delay: index * 0.1 
      }}
    >
      {children}
    </motion.div>
  );
}

// Wrapper for cards with hover effect
interface MotionCardProps {
  children: ReactNode;
  className?: string;
  index?: number;
}

export function MotionCard({ children, className, index = 0 }: MotionCardProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={cn("cursor-pointer", className)}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ 
        y: -8, 
        scale: 1.02,
        transition: { duration: 0.2 }
      }}
    >
      {children}
    </motion.div>
  );
}
