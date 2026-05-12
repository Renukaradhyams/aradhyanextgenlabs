import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Users, Clock, Award, Smile, TrendingUp } from "lucide-react";

const stats = [
  { icon: Smile, value: 50000, suffix: "+", label: "Happy Patients", color: "from-primary to-accent" },
  { icon: Clock, value: 25, suffix: "+", label: "Years Experience", color: "from-accent to-success" },
  { icon: Users, value: 20, suffix: "+", label: "Expert Specialists", color: "from-success to-primary" },
  { icon: Award, value: 99, suffix: "%", label: "Success Rate", color: "from-warning to-destructive" },
];

function CountUpNumber({ end, suffix, inView }: { end: number; suffix: string; inView: boolean }) {
  const [count, setCount] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (inView && !hasAnimated.current) {
      hasAnimated.current = true;
      const duration = 2000;
      const startTime = Date.now();
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        setCount(Math.floor(end * easeProgress));
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }
  }, [inView, end]);

  return <span>{count.toLocaleString()}{suffix}</span>;
}

export function StatisticsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="py-24 relative overflow-hidden" ref={ref}>
      {/* Dynamic background */}
      <div className="absolute inset-0 bg-background" />
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
      <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-primary/10 blur-[120px] rounded-full mix-blend-multiply" />
      <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-accent/10 blur-[120px] rounded-full mix-blend-multiply" />

      <div className="container-custom relative z-10">
        <motion.div className="flex flex-col md:flex-row gap-12 items-end justify-between mb-16">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-bold mb-6 border border-primary/20"
            >
              <TrendingUp className="h-4 w-4" />
              Our Impact in Numbers
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground mb-4 leading-tight tracking-tight"
            >
              Numbers That <br className="hidden md:block"/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Inspire Trust</span>
            </motion.h2>
          </div>
          <motion.p
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-muted-foreground max-w-md md:text-right font-medium"
          >
            Over two decades of transforming smiles and building lasting relationships with our patients across the region.
          </motion.p>
        </motion.div>

        {/* Bento Box Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {/* Stat 1 - Large Accent */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-8 bg-foreground rounded-[2rem] p-8 md:p-12 relative overflow-hidden group shadow-2xl"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 h-full">
              <div>
                <motion.div 
                  whileHover={{ rotate: 180 }}
                  transition={{ duration: 0.5 }}
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground shadow-lg mb-6"
                >
                  <Smile className="w-8 h-8" />
                </motion.div>
                <p className="text-6xl md:text-7xl lg:text-8xl font-black text-background tracking-tighter mb-2">
                  <CountUpNumber end={50000} suffix="+" inView={inView} />
                </p>
                <p className="text-xl lg:text-2xl font-bold text-background/80">Happy Patients</p>
              </div>
              <div className="hidden md:block w-32 h-32 rounded-full border-8 border-background/10 border-t-primary animate-spin-slow" />
            </div>
          </motion.div>

          {/* Stat 2 - Tall Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="lg:col-span-4 bg-gradient-to-br from-primary to-accent rounded-[2rem] p-8 md:p-10 relative overflow-hidden group shadow-xl"
          >
            <div className="absolute top-0 right-0 p-6 opacity-20">
              <Clock className="w-32 h-32 text-primary-foreground group-hover:rotate-12 transition-transform duration-500" />
            </div>
            <div className="relative z-10 flex flex-col h-full justify-between gap-12">
              <div className="w-14 h-14 rounded-2xl bg-background/20 backdrop-blur-md flex items-center justify-center text-primary-foreground shadow-sm">
                <Clock className="w-7 h-7" />
              </div>
              <div>
                <p className="text-5xl md:text-6xl lg:text-7xl font-black text-primary-foreground tracking-tighter mb-2">
                  <CountUpNumber end={25} suffix="+" inView={inView} />
                </p>
                <p className="text-lg font-bold text-primary-foreground/90">Years Experience</p>
              </div>
            </div>
          </motion.div>

          {/* Stat 3 - Wide Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="lg:col-span-5 bg-card/50 backdrop-blur-md border border-border/50 rounded-[2rem] p-8 md:p-10 hover:bg-card transition-colors duration-300 shadow-sm"
          >
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 shrink-0 rounded-full bg-success/10 flex items-center justify-center text-success border border-success/20">
                <Users className="w-10 h-10" />
              </div>
              <div>
                <p className="text-4xl md:text-5xl font-black text-foreground tracking-tight mb-1">
                  <CountUpNumber end={20} suffix="+" inView={inView} />
                </p>
                <p className="text-base font-bold text-muted-foreground uppercase tracking-wider">Expert Specialists</p>
              </div>
            </div>
          </motion.div>

          {/* Stat 4 - Outline Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="lg:col-span-7 relative rounded-[2rem] p-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent group overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[2rem]" />
            <div className="bg-background rounded-[calc(2rem-2px)] p-8 md:p-10 h-full flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 overflow-hidden relative">
               <Award className="absolute -bottom-10 -left-10 w-48 h-48 text-muted/30 group-hover:scale-110 transition-transform duration-700 rotate-12" />
               <div className="relative z-10 w-full sm:w-auto">
                <div className="flex items-center gap-3 mb-4">
                   <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center text-warning">
                     <Award className="w-5 h-5" />
                   </div>
                   <p className="font-bold text-muted-foreground uppercase tracking-widest text-sm">Success Rate</p>
                </div>
                <p className="text-5xl md:text-6xl font-black text-foreground tracking-tighter">
                  <CountUpNumber end={99} suffix="%" inView={inView} />
                </p>
               </div>

               {/* Decorative progress bars */}
               <div className="relative z-10 w-full sm:w-1/2 flex flex-col justify-center gap-3 h-full">
                  <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                    <motion.div initial={{ width: 0 }} whileInView={{ width: '99%' }} viewport={{ once: true }} transition={{ duration: 1.5, delay: 0.8 }} className="h-full bg-gradient-to-r from-warning to-success rounded-full" />
                  </div>
                  <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                    <motion.div initial={{ width: 0 }} whileInView={{ width: '96%' }} viewport={{ once: true }} transition={{ duration: 1.5, delay: 0.9 }} className="h-full bg-gradient-to-r from-primary to-accent rounded-full" />
                  </div>
                  <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                    <motion.div initial={{ width: 0 }} whileInView={{ width: '98%' }} viewport={{ once: true }} transition={{ duration: 1.5, delay: 1.0 }} className="h-full bg-gradient-to-r from-success to-primary rounded-full" />
                  </div>
               </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
