import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  hoverLift?: boolean;
}

export function GlassCard({ children, className, delay = 0, hoverLift = true }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.6,
        delay,
        type: "spring",
        stiffness: 260,
        damping: 24,
      }}
      whileHover={hoverLift ? {
        y: -8,
        scale: 1.015,
        transition: { type: "spring", stiffness: 400, damping: 25 },
      } : undefined}
      whileTap={hoverLift ? { scale: 0.985 } : undefined}
      className={cn(
        "glass-card-strong rounded-[2rem] p-6 border border-white/40 dark:border-white/10 shadow-3d overflow-hidden relative group",
        "transition-all duration-500",
        className
      )}
    >
      {/* Animated shimmer glow line */}
      <div className="absolute inset-x-0 top-0 h-[1.5px] overflow-hidden pointer-events-none">
        <div className="w-full h-full bg-gradient-to-r from-transparent via-primary/50 to-transparent -translate-x-full group-hover:animate-[shine_1.5s_ease-in-out_infinite]" />
      </div>

      {/* Subtle background glow on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
      
      {/* Corner accents */}
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-colors duration-700" />
      <div className="absolute -bottom-12 -left-12 w-24 h-24 bg-accent/10 rounded-full blur-2xl group-hover:bg-accent/20 transition-colors duration-700" />

      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
