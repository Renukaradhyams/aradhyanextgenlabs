import { ReactNode } from "react";
import { AnimatePresence, LazyMotion, domAnimation } from "framer-motion";
import { useReducedMotion } from "@/hooks/use-scroll-animation";

interface AnimationProviderProps {
  children: ReactNode;
}

export function AnimationProvider({ children }: AnimationProviderProps) {
  const reducedMotion = useReducedMotion();

  return (
    <LazyMotion features={domAnimation} strict>
      <AnimatePresence mode="wait">
        {children}
      </AnimatePresence>
    </LazyMotion>
  );
}
