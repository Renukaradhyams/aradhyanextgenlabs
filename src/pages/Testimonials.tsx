import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { ArrowRight, Star, Users, Award, MessageSquare, TrendingUp, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { TestimonialCard } from "@/components/ui/testimonial-card";
import { TestimonialSlider } from "@/components/TestimonialSlider";
import { SEOHead } from "@/components/SEOHead";

function CountUp({ end, suffix = "" }: { end: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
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

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

const testimonials = [
  {
    name: "Rahul Mehta",
    location: "Mumbai",
    rating: 5,
    text: "Exceptional service! Dr. Sharma fixed my alignment issues with Invisalign. The staff is incredibly friendly and the clinic is spotlessly clean. The entire treatment process was smooth and the results exceeded my expectations. Highly recommended for anyone looking for quality dental care!",
  },
  {
    name: "Sneha Patel",
    location: "Pune",
    rating: 5,
    text: "I was terrified of root canals, but Dr. Kumar made the entire process completely painless. The technology they use is truly world-class. The anesthesia was gentle and I didn't feel a thing during the procedure. Thank you Gouravi for changing my perception of dental treatments!",
  },
  {
    name: "Amit Singh",
    location: "Delhi",
    rating: 5,
    text: "Got my dental implants done here and the results are absolutely amazing! They look and feel completely natural. Dr. Desai explained every step of the procedure and made sure I was comfortable throughout. The best investment I've made for my smile.",
  },
  {
    name: "Priyanka Reddy",
    location: "Hyderabad",
    rating: 5,
    text: "The pediatric dental team is wonderful! My kids were nervous about their first dental visit, but Dr. Nair made it such a fun experience for them. Now they actually look forward to their dental check-ups. Grateful for such a child-friendly approach.",
  },
  {
    name: "Vikram Joshi",
    location: "Bangalore",
    rating: 5,
    text: "Had my wisdom tooth extraction done here. I was dreading it, but the oral surgery team was incredibly professional. The recovery was faster than expected and they provided excellent post-operative care. Will definitely recommend to friends and family.",
  },
  {
    name: "Meera Krishnan",
    location: "Chennai",
    rating: 5,
    text: "Completed my smile makeover at Gouravi and I couldn't be happier! The cosmetic dentistry team understood exactly what I wanted and delivered beyond my expectations. The veneers look so natural that no one can tell they're not my real teeth.",
  },
  {
    name: "Arjun Sharma",
    location: "Ahmedabad",
    rating: 5,
    text: "I've been coming to Gouravi for regular check-ups for the past 3 years. Their preventive care approach has helped me maintain excellent oral health. The staff remembers me by name and the appointments are always on time. Five stars!",
  },
  {
    name: "Kavitha Menon",
    location: "Kochi",
    rating: 5,
    text: "The teeth whitening treatment was quick and effective. I saw visible results in just one session! The staff was professional and made sure I was comfortable throughout. Great value for the quality of service provided.",
  },
  {
    name: "Sanjay Kapoor",
    location: "Jaipur",
    rating: 5,
    text: "Dr. Patel performed my gum surgery and the results have been life-changing. I no longer have sensitivity issues and my gums look healthy again. The follow-up care was exceptional. Truly grateful for the entire team's dedication.",
  },
];

const stats = [
  { icon: Users, value: 50000, suffix: "+", label: "Happy Patients", color: "from-primary to-accent" },
  { icon: Star, value: 4.9, suffix: "/5", label: "Average Rating", color: "from-accent to-success", isDecimal: true },
  { icon: Award, value: 99, suffix: "%", label: "Would Recommend", color: "from-success to-primary" },
  { icon: MessageSquare, value: 2000, suffix: "+", label: "Google Reviews", color: "from-warning to-destructive" },
];

export default function Testimonials() {
  const heroRef = useRef(null);
  const heroInView = useInView(heroRef, { once: true });
  const statsRef = useRef(null);
  const statsInView = useInView(statsRef, { once: true });

  return (
    <Layout>
      <SEOHead 
        title="Patient Testimonials"
        description="Read what our patients say about their experience at Gouravi Dental Clinic. Real reviews from real patients."
      />

      {/* Dark Premium Hero */}
      <section ref={heroRef} className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-foreground via-foreground to-foreground/95" />
        <div className="absolute inset-0 opacity-[0.03]">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--background)) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        </div>
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-blob" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-blob animation-delay-2000" />

        <div className="container-custom relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={heroInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-5 py-2 bg-primary/20 text-primary-foreground rounded-full text-sm font-semibold mb-8 backdrop-blur-sm border border-primary/30"
            >
              <Quote className="h-4 w-4" />
              Patient Testimonials
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-background mb-6"
            >
              Voices of <span className="gradient-text">Trust & Confidence</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-background/60 max-w-2xl mx-auto leading-relaxed"
            >
              Real stories from real patients. Discover why thousands trust SmileCare with their most confident smiles.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Animated Stats Bar */}
      <section ref={statsRef} className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/95 to-foreground" />
        <div className="container-custom relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={statsInView ? { opacity: 1, y: 0, scale: 1 } : {}}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative group"
              >
                <div className="relative bg-background/5 backdrop-blur-sm border border-background/10 rounded-3xl p-6 text-center hover:bg-background/10 transition-all duration-500 hover:border-primary/30">
                  <motion.div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${stat.color} text-primary-foreground mx-auto mb-4 shadow-lg`}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <stat.icon className="h-7 w-7" />
                  </motion.div>
                  <p className="text-4xl md:text-5xl font-extrabold text-background mb-1 tracking-tight">
                    {stat.isDecimal ? "4.9/5" : <CountUp end={stat.value} suffix={stat.suffix} />}
                  </p>
                  <p className="text-sm font-semibold text-background/70">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Slider - Dark section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/95 via-foreground/90 to-foreground/95" />
        <div className="absolute inset-0 opacity-[0.02]">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--background)) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        </div>
        <div className="absolute bottom-0 left-20 w-64 h-64 bg-accent/8 rounded-full blur-3xl" />

        <div className="container-custom relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-5 py-2 bg-primary/20 text-primary-foreground rounded-full text-sm font-semibold mb-6 backdrop-blur-sm border border-primary/30">
              <TrendingUp className="h-4 w-4" />
              Featured Reviews
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-background mb-4">
              Hear From <span className="gradient-text">Our Patients</span>
            </h2>
            <p className="text-background/60 max-w-xl mx-auto">
              Swipe through to see what our patients are saying about their experience.
            </p>
          </motion.div>
          <div className="mt-8">
            <TestimonialSlider testimonials={testimonials.slice(0, 5)} />
          </div>
        </div>
      </section>

      {/* All Reviews Grid - Lighter section for card contrast */}
      <section className="section-padding bg-muted/30">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
              All Reviews
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              More Patient Stories
            </h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <TestimonialCard {...testimonial} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark CTA */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-foreground via-foreground to-foreground/95" />
        <div className="absolute inset-0 opacity-[0.03]">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--background)) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        </div>
        <div className="absolute top-10 right-20 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-blob" />

        <div className="container-custom relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 px-5 py-2 bg-primary/20 text-primary-foreground rounded-full text-sm font-semibold mb-6 backdrop-blur-sm border border-primary/30">
              <Star className="h-4 w-4" />
              Join Our Family
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-background mb-4">
              Ready to Experience the <span className="gradient-text">Difference?</span>
            </h2>
            <p className="text-background/60 text-lg mb-10 leading-relaxed">
              Book your appointment today and discover why thousands of patients trust SmileCare with their smiles.
            </p>
            <Link to="/appointment">
              <Button size="lg" className="btn-shine text-base px-8 py-6">
                Book Appointment
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
