import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

function SkeletonPulse({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-2xl bg-muted/40 overflow-hidden relative", className)}>
      <motion.div
        className="absolute inset-x-0 inset-y-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
        animate={{ translateX: ["-100%", "100%"] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="w-full h-full"
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

export function SkeletonStatCards({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: i * 0.1, duration: 0.5, type: "spring", stiffness: 260, damping: 24 }}
          className="glass-card-strong rounded-3xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <SkeletonPulse className="w-12 h-12 rounded-2xl" />
            <SkeletonPulse className="w-16 h-5 rounded-lg" />
          </div>
          <div className="space-y-3">
            <SkeletonPulse className="w-24 h-9 rounded-lg" />
            <SkeletonPulse className="w-32 h-4 rounded-md" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="glass-card-strong rounded-3xl p-6 space-y-6">
      <div className="flex items-center justify-between mb-2">
        <SkeletonPulse className="w-44 h-7 rounded-lg" />
        <SkeletonPulse className="w-28 h-10 rounded-xl" />
      </div>
      <div className="space-y-4">
        {Array.from({ length: rows }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 + 0.2 }}
            className="flex items-center gap-4 py-3 border-b border-border/20 last:border-0"
          >
            <SkeletonPulse className="w-11 h-11 rounded-full shrink-0" />
            <div className="flex-1 space-y-2.5">
              <SkeletonPulse className="w-2/5 h-4 rounded-md" />
              <SkeletonPulse className="w-1/4 h-3 rounded-md" />
            </div>
            <SkeletonPulse className="w-24 h-8 rounded-full shrink-0" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonDashboard() {
  return (
    <div className="space-y-8">
      <SkeletonStatCards />
      <div className="grid lg:grid-cols-[2fr_1fr] gap-8">
        <SkeletonTable />
        <div className="space-y-6">
          <SkeletonTable rows={3} />
        </div>
      </div>
    </div>
  );
}
