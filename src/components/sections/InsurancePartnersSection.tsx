import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { SectionHeader } from "@/components/ui/section-header";

const partners = [
  { name: "Star Health", logo: "★ Star Health" },
  { name: "HDFC ERGO", logo: "⬡ HDFC ERGO" },
  { name: "ICICI Lombard", logo: "◆ ICICI Lombard" },
  { name: "Bajaj Allianz", logo: "● Bajaj Allianz" },
  { name: "Max Bupa", logo: "◇ Max Bupa" },
  { name: "Care Health", logo: "♡ Care Health" },
  { name: "Niva Bupa", logo: "△ Niva Bupa" },
  { name: "Tata AIG", logo: "■ Tata AIG" },
];

const paymentMethods = [
  "Cash",
  "Credit/Debit Cards",
  "UPI",
  "Net Banking",
  "EMI Options",
  "Health Cards",
];

export function InsurancePartnersSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [scrollX, setScrollX] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setScrollX((prev) => (prev + 1) % (partners.length * 200));
    }, 30);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="section-padding" ref={ref}>
      <div className="container-custom">
        <SectionHeader
          badge="Insurance & Payments"
          title="Insurance Partners"
          description="We work with major insurance providers to make your dental care more affordable"
        />
        
        {/* Logo carousel */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-12 relative overflow-hidden"
        >
          <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-background to-transparent z-10" />
          <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-background to-transparent z-10" />
          
          <div
            className="flex gap-8 py-6"
            style={{
              transform: `translateX(-${scrollX}px)`,
              width: `${partners.length * 400}px`,
            }}
          >
            {[...partners, ...partners].map((partner, index) => (
              <div
                key={`${partner.name}-${index}`}
                className="flex-shrink-0 w-48 h-20 flex items-center justify-center bg-card rounded-xl border hover:border-primary/30 transition-colors"
              >
                <span className="text-lg font-medium text-muted-foreground">
                  {partner.logo}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Payment methods */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-12 text-center"
        >
          <h3 className="text-lg font-semibold text-foreground mb-4">
            We Accept Multiple Payment Options
          </h3>
          <div className="flex flex-wrap justify-center gap-3">
            {paymentMethods.map((method) => (
              <span
                key={method}
                className="px-4 py-2 bg-secondary text-secondary-foreground rounded-full text-sm font-medium"
              >
                {method}
              </span>
            ))}
          </div>
        </motion.div>

        {/* EMI notice */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-8 bg-primary/5 border border-primary/20 rounded-2xl p-6 text-center"
        >
          <p className="text-muted-foreground">
            <span className="font-semibold text-foreground">0% EMI Available</span>
            {" "}on treatments above ₹10,000. Spread your payment over 3-12 months with zero interest.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
