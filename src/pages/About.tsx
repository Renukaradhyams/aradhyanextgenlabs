import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { 
  ArrowRight, 
  Target, 
  Eye, 
  Heart,
  Award,
  CheckCircle,
  Users,
  Zap,
  Star,
  Clock,
  ShieldCheck,
  Lightbulb
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { SEOHead } from "@/components/SEOHead";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

function CountUp({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 2000;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

const values = [
  { icon: Heart, title: "Patient-First Care", description: "Every decision is centered around our patients' wellbeing and comfort." },
  { icon: Award, title: "Excellence", description: "We strive for excellence in every treatment, ensuring the highest quality." },
  { icon: Users, title: "Compassion", description: "We treat every patient with empathy, understanding dental anxiety." },
  { icon: Zap, title: "Innovation", description: "We stay at the forefront of dental technology for the best treatments." },
];

const stats = [
  { value: 25, suffix: "+", label: "Years Experience", icon: Clock },
  { value: 10000, suffix: "+", label: "Happy Patients", icon: Star },
  { value: 20, suffix: "+", label: "Expert Dentists", icon: Users },
  { value: 50000, suffix: "+", label: "Treatments Done", icon: Award },
];

const certifications = [
  "ISO 9001:2015 Certified",
  "NABH Accredited",
  "FDA Approved Materials",
  "ADA Member",
  "Indian Dental Association",
  "Quality Council of India",
];

const milestones = [
  { year: "1999", title: "Foundation", description: "Gouravi was established with a vision to provide world-class dental care." },
  { year: "2005", title: "Expansion", description: "Opened our second clinic and introduced specialized departments." },
  { year: "2012", title: "Technology Upgrade", description: "Invested in state-of-the-art digital imaging and CAD/CAM systems." },
  { year: "2018", title: "NABH Accreditation", description: "Became one of the first dental hospitals in the region to receive NABH." },
  { year: "2023", title: "Silver Jubilee", description: "Celebrating 25 years of transforming smiles and lives." },
];

export default function About() {
  return (
    <Layout>
      <SEOHead 
        title="About Us"
        description="Learn about Gouravi Dental Clinic's 25+ years of excellence in dental care."
      />

      {/* Hero */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1600&h=900&fit=crop&q=70"
            alt=""
            loading="lazy"
            className="w-full h-full object-cover opacity-[0.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-primary/5" />
        </div>
        <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-primary/8 blur-[100px] animate-blob" />
        <div className="absolute bottom-20 right-20 w-80 h-80 rounded-full bg-accent/8 blur-[100px] animate-blob-delay-2" />
        <div className="container-custom relative z-10">
          <div className="mb-8 flex justify-center md:justify-start">
            <Breadcrumbs />
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="inline-block px-5 py-2 bg-gradient-to-r from-primary/10 to-accent/10 text-primary rounded-full text-sm font-semibold mb-6 border border-primary/20">
              About Gouravi
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Caring for Your Smile <span className="gradient-text">Since 1999</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              For over 25 years, Gouravi Dental Clinic has been at the forefront of 
              dental excellence, combining advanced technology with compassionate care.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-10 -mt-6">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="glass-card-strong rounded-2xl p-5 text-center shadow-soft hover:shadow-3d transition-shadow duration-300"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground mx-auto mb-3 shadow-md">
                  <stat.icon className="h-5 w-5" />
                </div>
                <p className="text-2xl md:text-3xl font-bold gradient-text">
                  <CountUp target={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <SectionHeader badge="Our Story" title="A Legacy of Excellence in Dental Care" align="left" />
              <div className="mt-6 space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Gouravi Dental Clinic was founded in 1999 by Dr. Vikram Shah with a simple 
                  yet powerful vision: to provide world-class dental care that is accessible, 
                  comfortable, and transformative.
                </p>
                <p>
                  What started as a small clinic with just two dental chairs has grown into one 
                  of the most trusted dental hospitals in India with 20+ specialized dentists 
                  and state-of-the-art facilities.
                </p>
                <p>
                  Our journey has been marked by continuous innovation, from being early adopters 
                  of digital dentistry to implementing painless treatment protocols.
                </p>
              </div>
              <div className="mt-8">
                <Link to="/appointment">
                  <Button size="lg" className="btn-shine btn-glow rounded-xl bg-gradient-to-r from-primary to-accent border-0">
                    Schedule a Visit
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { src: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=400&h=500&fit=crop&q=70", alt: "Gouravi Clinic" },
                { src: "https://images.unsplash.com/photo-1606265752439-1f18756aa5fc?w=400&h=500&fit=crop&q=70", alt: "Dental Equipment", offset: true },
                { src: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&h=500&fit=crop&q=70", alt: "Treatment Room" },
                { src: "https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=400&h=500&fit=crop&q=70", alt: "Reception Area", offset: true },
              ].map((img, i) => (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.02 }}
                  className={`rounded-2xl overflow-hidden shadow-soft ${img.offset ? "mt-8" : ""}`}
                >
                  <img src={img.src} alt={img.alt} loading="lazy" className="h-56 md:h-64 w-full object-cover" />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="section-padding relative bg-blobs">
        <div className="container-custom relative z-10">
          <SectionHeader badge="Our Purpose" title="Vision & Mission" />
          <div className="mt-10 grid md:grid-cols-2 gap-6">
            {[
              { icon: Target, title: "Our Mission", color: "from-primary to-primary/80",
                text: "To provide comprehensive, patient-centered dental care that combines clinical excellence with compassionate service. We are committed to improving the oral health and quality of life of every patient." },
              { icon: Eye, title: "Our Vision", color: "from-accent to-accent/80",
                text: "To be the most trusted and innovative dental healthcare provider in India, setting the gold standard for patient experience, clinical outcomes, and ethical practice." },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="glass-card-strong p-8 rounded-2xl hover:shadow-3d transition-shadow duration-300"
              >
                <div className={`flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-primary-foreground mb-5 shadow-md`}>
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed text-sm">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-padding">
        <div className="container-custom">
          <SectionHeader
            badge="Our Values"
            title="What Drives Us Every Day"
            description="Core values that guide everything we do at Gouravi."
          />
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="glass-card-strong p-6 rounded-2xl text-center hover:shadow-3d transition-shadow duration-300"
              >
                <div className="flex h-13 w-13 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 text-primary mx-auto mb-4">
                  <value.icon className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-2">{value.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Infrastructure */}
      <section className="section-padding relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-accent" />
        <div className="absolute inset-0 opacity-[0.04]">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--primary-foreground)) 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        </div>
        <div className="container-custom relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <span className="inline-block px-4 py-2 bg-primary-foreground/15 rounded-full text-sm font-medium mb-5 text-primary-foreground backdrop-blur-sm">
                Our Infrastructure
              </span>
              <h2 className="text-3xl md:text-4xl font-bold mb-5 text-primary-foreground">
                State-of-the-Art Facilities
              </h2>
              <p className="text-primary-foreground/75 leading-relaxed mb-8 text-sm md:text-base">
                Our hospital is equipped with the latest dental technology to ensure 
                accurate diagnosis and comfortable treatments.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  "Digital X-Ray & OPG", "3D CBCT Scanner", "CAD/CAM System", "Laser Dentistry",
                  "Intraoral Cameras", "Digital Smile Design", "Sterilization Center", "Sedation Facility",
                ].map((item, index) => (
                  <motion.div 
                    key={index} 
                    className="flex items-center gap-2"
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.04 }}
                  >
                    <CheckCircle className="h-4 w-4 text-accent flex-shrink-0" />
                    <span className="text-sm text-primary-foreground/90">{item}</span>
                  </motion.div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden shadow-3d">
                <img src="https://images.unsplash.com/photo-1629909615184-74f495363b67?w=400&h=300&fit=crop&q=70" alt="Treatment Room" loading="lazy" className="w-full h-48 md:h-full object-cover" />
              </div>
              <div className="rounded-2xl overflow-hidden shadow-3d mt-8">
                <img src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&h=300&fit=crop&q=70" alt="Dental Chair" loading="lazy" className="w-full h-48 md:h-full object-cover" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="section-padding">
        <div className="container-custom">
          <SectionHeader badge="Our Journey" title="25 Years of Transforming Smiles" description="A timeline of our growth and achievements." />
          <div className="mt-12 max-w-3xl mx-auto">
            {milestones.map((milestone, index) => (
              <motion.div
                key={milestone.year}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="relative pl-8 pb-8 last:pb-0"
              >
                <div className="absolute left-0 top-0 w-px h-full bg-gradient-to-b from-primary to-accent">
                  <div className="absolute left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-primary to-accent border-3 border-background shadow-md" />
                </div>
                <div className="ml-6 glass-card-strong p-5 rounded-2xl hover:shadow-3d transition-shadow duration-300">
                  <span className="text-sm font-semibold gradient-text">{milestone.year}</span>
                  <h3 className="text-base font-semibold text-foreground mt-1">{milestone.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{milestone.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="section-padding relative bg-blobs">
        <div className="container-custom relative z-10">
          <SectionHeader badge="Certifications" title="Accreditations & Memberships" description="We adhere to the highest standards of quality and safety." />
          <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {certifications.map((cert, index) => (
              <motion.div
                key={cert}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="glass-card-strong p-4 rounded-xl text-center hover:shadow-3d transition-shadow duration-300"
              >
                <ShieldCheck className="h-7 w-7 text-primary mx-auto mb-2" />
                <p className="text-xs font-medium text-foreground">{cert}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative bg-gradient-to-r from-primary via-primary to-accent rounded-3xl overflow-hidden p-8 md:p-12 lg:p-16 shadow-3d text-center"
          >
            <div className="absolute inset-0 opacity-[0.04]">
              <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--primary-foreground)) 1px, transparent 0)', backgroundSize: '32px 32px' }} />
            </div>
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
                Ready to Experience the Gouravi Difference?
              </h2>
              <p className="text-base md:text-lg text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
                Book your appointment today and discover why thousands of patients trust us.
              </p>
              <Link to="/appointment">
                <Button size="lg" variant="secondary" className="btn-shine text-lg px-8 rounded-xl shadow-lg">
                  Book Your Appointment
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
