import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

export function SkeletonCard({ className }: SkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn("bg-card rounded-2xl border overflow-hidden", className)}
    >
      <div className="animate-pulse">
        <div className="h-48 bg-muted" />
        <div className="p-6 space-y-4">
          <div className="h-4 bg-muted rounded w-3/4" />
          <div className="h-3 bg-muted rounded w-1/2" />
          <div className="space-y-2">
            <div className="h-3 bg-muted rounded" />
            <div className="h-3 bg-muted rounded w-5/6" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function SkeletonDoctorCard({ className }: SkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn("bg-card rounded-2xl border overflow-hidden", className)}
    >
      <div className="animate-pulse">
        <div className="h-56 bg-muted" />
        <div className="p-5 space-y-3">
          <div className="h-5 bg-muted rounded w-2/3" />
          <div className="h-4 bg-muted rounded w-1/2" />
          <div className="h-3 bg-muted rounded w-full" />
          <div className="flex gap-2 pt-2">
            <div className="h-8 bg-muted rounded-full w-20" />
            <div className="h-8 bg-muted rounded-full w-24" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function SkeletonTestimonialCard({ className }: SkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn("bg-card rounded-2xl border p-6", className)}
    >
      <div className="animate-pulse space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 bg-muted rounded-full" />
          <div className="space-y-2">
            <div className="h-4 bg-muted rounded w-24" />
            <div className="h-3 bg-muted rounded w-16" />
          </div>
        </div>
        <div className="flex gap-1">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-4 w-4 bg-muted rounded" />
          ))}
        </div>
        <div className="space-y-2">
          <div className="h-3 bg-muted rounded" />
          <div className="h-3 bg-muted rounded" />
          <div className="h-3 bg-muted rounded w-4/5" />
        </div>
      </div>
    </motion.div>
  );
}

export function SkeletonServiceCard({ className }: SkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn("bg-card rounded-2xl border p-6", className)}
    >
      <div className="animate-pulse space-y-4">
        <div className="h-14 w-14 bg-muted rounded-xl" />
        <div className="h-5 bg-muted rounded w-2/3" />
        <div className="space-y-2">
          <div className="h-3 bg-muted rounded" />
          <div className="h-3 bg-muted rounded" />
          <div className="h-3 bg-muted rounded w-3/4" />
        </div>
      </div>
    </motion.div>
  );
}

export function SkeletonBlogCard({ className }: SkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn("bg-card rounded-2xl border overflow-hidden", className)}
    >
      <div className="animate-pulse">
        <div className="h-48 bg-muted" />
        <div className="p-6 space-y-4">
          <div className="h-3 bg-muted rounded w-20" />
          <div className="h-5 bg-muted rounded w-full" />
          <div className="h-5 bg-muted rounded w-3/4" />
          <div className="space-y-2">
            <div className="h-3 bg-muted rounded" />
            <div className="h-3 bg-muted rounded w-5/6" />
          </div>
          <div className="flex justify-between pt-2">
            <div className="h-3 bg-muted rounded w-20" />
            <div className="h-3 bg-muted rounded w-16" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function SkeletonGalleryCard({ className }: SkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn("rounded-2xl overflow-hidden aspect-[4/3]", className)}
    >
      <div className="animate-pulse h-full bg-muted" />
    </motion.div>
  );
}
