import { motion } from "framer-motion";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AnimatedButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  type?: "button" | "submit";
}

export function AnimatedButton({ 
  children, 
  className, 
  onClick, 
  disabled, 
  isLoading,
  type = "button" 
}: AnimatedButtonProps) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      whileHover={!disabled && !isLoading ? { scale: 1.02, y: -2 } : {}}
      whileTap={!disabled && !isLoading ? { scale: 0.98 } : {}}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={cn(
        "relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-bold text-sm",
        "bg-gradient-primary text-primary-foreground shadow-md transition-all duration-300",
        "hover:shadow-lg hover:shadow-primary/25 group",
        "disabled:opacity-60 disabled:cursor-not-allowed",
        className
      )}
    >
      {/* Shine sweep effect */}
      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
      
      <span className="relative z-10 flex items-center justify-center gap-2">
        {isLoading && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
          />
        )}
        {children}
      </span>
    </motion.button>
  );
}
