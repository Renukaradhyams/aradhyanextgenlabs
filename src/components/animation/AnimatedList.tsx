import { motion, AnimatePresence } from "framer-motion";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AnimatedListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  className?: string;
  staggerDelay?: number;
  getKey?: (item: T) => string | number;
}

export function AnimatedList<T>({ 
  items, 
  renderItem, 
  className, 
  staggerDelay = 0.05,
  getKey 
}: AnimatedListProps<T>) {
  return (
    <div className={cn("space-y-3", className)}>
      <AnimatePresence mode="popLayout">
        {items.map((item, i) => (
          <motion.div
            key={getKey ? getKey(item) : (item as any).id || i}
            initial={{ opacity: 0, x: -20, height: 0 }}
            animate={{ opacity: 1, x: 0, height: "auto" }}
            exit={{ opacity: 0, x: 20, height: 0 }}
            transition={{
              delay: i * staggerDelay,
              type: "spring",
              stiffness: 300,
              damping: 28,
            }}
            layout
          >
            {renderItem(item, i)}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
