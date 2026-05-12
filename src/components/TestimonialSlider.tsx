import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Star, Quote } from "lucide-react";
import { useInView } from "framer-motion";

interface Testimonial {
  name: string;
  location: string;
  rating: number;
  text: string;
}

interface TestimonialSliderProps {
  testimonials: Testimonial[];
}

export function TestimonialSlider({ testimonials }: TestimonialSliderProps) {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % testimonials.length);
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  useEffect(() => {
    if (!isPaused) {
      intervalRef.current = setInterval(nextSlide, 5000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPaused, testimonials.length]);

  const visibleTestimonials = () => {
    const result = [];
    for (let i = -1; i <= 1; i++) {
      const index = (current + i + testimonials.length) % testimonials.length;
      result.push({ ...testimonials[index], position: i });
    }
    return result;
  };

  return (
    <div
      ref={ref}
      className="relative overflow-hidden py-8"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="flex items-center justify-center gap-4">
        {/* Navigation */}
        <button
          onClick={prevSlide}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-card border hover:bg-muted transition-colors z-10"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {/* Cards container */}
        <div className="relative w-full max-w-2xl h-[300px] md:h-[280px]">
          <AnimatePresence mode="popLayout">
            {visibleTestimonials().map(({ name, location, rating, text, position }) => (
              <motion.div
                key={`${name}-${position}`}
                initial={{ 
                  opacity: 0, 
                  scale: 0.8, 
                  x: position * 100 + "%"
                }}
                animate={{ 
                  opacity: position === 0 ? 1 : 0.5,
                  scale: position === 0 ? 1 : 0.85,
                  x: position * 50 + "%",
                  zIndex: position === 0 ? 10 : 0,
                }}
                exit={{ 
                  opacity: 0, 
                  scale: 0.8, 
                  x: position * 100 + "%"
                }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg"
              >
                <div className="bg-card p-6 md:p-8 rounded-2xl border shadow-card">
                  <Quote className="h-8 w-8 text-primary/20 mb-4" />
                  
                  {/* Rating stars */}
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                      >
                        <Star 
                          className={`h-5 w-5 ${
                            i < rating ? "text-warning fill-warning" : "text-muted"
                          }`}
                        />
                      </motion.div>
                    ))}
                  </div>
                  
                  <p className="text-muted-foreground leading-relaxed mb-6 line-clamp-4">
                    "{text}"
                  </p>
                  
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-lg font-semibold text-primary">
                        {name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{name}</p>
                      <p className="text-sm text-muted-foreground">{location}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <button
          onClick={nextSlide}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-card border hover:bg-muted transition-colors z-10"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Dots */}
      <div className="flex justify-center gap-2 mt-8">
        {testimonials.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`h-2 rounded-full transition-all ${
              index === current 
                ? "w-8 bg-primary" 
                : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
