import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  ArrowRight,
  HeartPulse,
  Smile,
  Syringe,
  Baby,
  Sparkles,
  Sun,
  Scissors,
  CheckCircle,
  Shield,
  Zap,
  Eye,
  Scan,
  Layers,
  Crown,
  Stethoscope
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { ServiceTimeline } from "@/components/ServiceTimeline";
import { SEOHead } from "@/components/SEOHead";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

const services = [
  {
    id: "general",
    icon: Stethoscope,
    title: "General Dentistry",
    shortDesc: "Comprehensive dental check-ups, cleanings, and preventive care.",
    description: "Our general dentistry services form the foundation of good oral health. We focus on prevention, early detection, and treatment of dental issues to keep your smile healthy for life.",
    procedures: ["Comprehensive dental examinations", "Professional teeth cleaning (scaling)", "Dental fillings and restorations", "Gum disease treatment", "Oral cancer screening", "Dental sealants"],
    timeline: [
      { title: "Initial Examination", description: "Complete oral health assessment and X-rays" },
      { title: "Treatment Planning", description: "Discuss findings and recommended treatments" },
      { title: "Procedure", description: "Perform necessary treatments with comfort measures" },
      { title: "Follow-up Care", description: "Schedule regular check-ups and maintenance" },
    ],
    image: "https://images.unsplash.com/photo-1606265752439-1f18756aa5fc?w=600&h=400&fit=crop&q=70",
  },
  {
    id: "rootcanal",
    icon: HeartPulse,
    title: "Root Canal Treatment",
    shortDesc: "Pain-free root canal therapy to save your natural teeth.",
    description: "Modern root canal treatment is nothing like old stereotypes. Using advanced techniques and anesthesia, we make the procedure comfortable while saving your natural tooth.",
    procedures: ["Single visit root canal", "Multi-rooted tooth treatment", "Re-treatment of failed root canals", "Apicoectomy", "Post and core buildup", "Crown placement"],
    timeline: [
      { title: "Diagnosis", description: "X-ray and examination to assess damage" },
      { title: "Anesthesia", description: "Numb the area for a pain-free experience" },
      { title: "Cleaning & Shaping", description: "Remove infected tissue and clean canals" },
      { title: "Filling & Sealing", description: "Fill and seal the tooth permanently" },
    ],
    image: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=600&h=400&fit=crop&q=70",
  },
  {
    id: "braces",
    icon: Smile,
    title: "Braces & Aligners",
    shortDesc: "Straighten your teeth with modern orthodontic solutions.",
    description: "Whether you prefer traditional braces or invisible aligners, our orthodontic specialists can help you achieve perfectly aligned teeth and a beautiful smile at any age.",
    procedures: ["Metal braces", "Ceramic braces", "Self-ligating braces", "Invisalign clear aligners", "Lingual braces", "Retainers and maintenance"],
    timeline: [
      { title: "Consultation", description: "Assessment and 3D scan of your teeth" },
      { title: "Treatment Plan", description: "Custom plan with expected timeline" },
      { title: "Active Treatment", description: "Regular adjustments and monitoring" },
      { title: "Retention", description: "Retainers to maintain your new smile" },
    ],
    image: "https://images.unsplash.com/photo-1609840114035-3c981b782dfe?w=600&h=400&fit=crop&q=70",
  },
  {
    id: "implants",
    icon: Syringe,
    title: "Dental Implants",
    shortDesc: "Permanent tooth replacement that looks and feels natural.",
    description: "Dental implants are the gold standard for replacing missing teeth. They provide a permanent, natural-looking solution that functions just like your own teeth.",
    procedures: ["Single tooth implants", "Multiple tooth implants", "All-on-4 / All-on-6", "Implant-supported dentures", "Bone grafting", "Sinus lift procedures"],
    timeline: [
      { title: "Evaluation", description: "3D imaging and bone density assessment" },
      { title: "Implant Placement", description: "Surgical placement of titanium post" },
      { title: "Healing Period", description: "3-6 months for bone integration" },
      { title: "Crown Placement", description: "Attach custom-made crown" },
    ],
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=600&h=400&fit=crop&q=70",
  },
  {
    id: "pediatric",
    icon: Baby,
    title: "Pediatric Dentistry",
    shortDesc: "Gentle dental care designed specifically for children.",
    description: "Our pediatric dental team creates a fun, friendly environment that helps children feel comfortable while receiving the best dental care.",
    procedures: ["Child dental check-ups", "Fluoride treatments", "Dental sealants", "Space maintainers", "Early orthodontic assessment", "Behavior management"],
    timeline: [
      { title: "Fun Introduction", description: "Meet the team in a friendly setting" },
      { title: "Gentle Examination", description: "Kid-friendly check-up and cleaning" },
      { title: "Education", description: "Teach proper brushing techniques" },
      { title: "Preventive Care", description: "Apply sealants and fluoride" },
    ],
    image: "https://images.unsplash.com/photo-1489710437720-ebb67ec84dd2?w=600&h=400&fit=crop&q=70",
  },
  {
    id: "cosmetic",
    icon: Sparkles,
    title: "Cosmetic Dentistry",
    shortDesc: "Transform your smile with advanced aesthetic treatments.",
    description: "Our cosmetic dentistry services can dramatically improve the appearance of your smile with veneers, bonding, and complete smile makeovers.",
    procedures: ["Porcelain veneers", "Dental bonding", "Smile makeovers", "Gum contouring", "Tooth reshaping", "Digital smile design"],
    timeline: [
      { title: "Smile Analysis", description: "Digital imaging and design consultation" },
      { title: "Treatment Plan", description: "Preview your new smile with mockups" },
      { title: "Preparation", description: "Prepare teeth for veneers/bonding" },
      { title: "Final Placement", description: "Attach permanent restorations" },
    ],
    image: "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=600&h=400&fit=crop&q=70",
  },
  {
    id: "whitening",
    icon: Sun,
    title: "Teeth Whitening",
    shortDesc: "Professional whitening for a brighter, more confident smile.",
    description: "Our professional teeth whitening treatments can brighten your smile by several shades in just one visit.",
    procedures: ["In-office laser whitening", "Zoom whitening", "Take-home whitening kits", "Internal bleaching", "Whitening touch-ups", "Maintenance programs"],
    timeline: [
      { title: "Shade Assessment", description: "Determine current and target shade" },
      { title: "Preparation", description: "Clean teeth and protect gums" },
      { title: "Whitening Treatment", description: "Apply gel and activate with light" },
      { title: "Final Result", description: "Reveal your brighter smile" },
    ],
    image: "https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=600&h=400&fit=crop&q=70",
  },
  {
    id: "surgery",
    icon: Scissors,
    title: "Oral Surgery",
    shortDesc: "Expert surgical procedures with advanced techniques.",
    description: "Our oral surgeons perform a wide range of surgical procedures using minimally invasive techniques for faster recovery.",
    procedures: ["Wisdom tooth extraction", "Impacted tooth removal", "Jaw surgery", "Cyst removal", "Frenectomy", "Pre-prosthetic surgery"],
    timeline: [
      { title: "Consultation", description: "X-rays and surgical planning" },
      { title: "Pre-op Preparation", description: "Instructions and sedation options" },
      { title: "Surgery", description: "Minimally invasive procedure" },
      { title: "Recovery", description: "Post-op care and follow-up" },
    ],
    image: "https://images.unsplash.com/photo-1629909615184-74f495363b67?w=600&h=400&fit=crop&q=70",
  },
];

const additionalServices = [
  { icon: Shield, title: "Teeth Cleaning", desc: "Professional deep cleaning and polishing for optimal oral hygiene." },
  { icon: Sparkles, title: "Smile Makeover", desc: "Complete smile transformation combining multiple cosmetic procedures." },
  { icon: Eye, title: "Gum Treatment", desc: "Advanced periodontal treatments to restore gum health." },
  { icon: Zap, title: "Emergency Care", desc: "24/7 emergency services for dental trauma and severe pain." },
  { icon: Scan, title: "Digital X-Ray", desc: "Low-radiation digital imaging for accurate diagnosis." },
  { icon: Layers, title: "Invisible Aligners", desc: "Clear, removable aligners for discreet teeth straightening." },
  { icon: Crown, title: "Crowns & Bridges", desc: "Custom-made restorations to protect and replace damaged teeth." },
  { icon: HeartPulse, title: "Tooth Extraction", desc: "Safe and painless tooth removal when preservation isn't possible." },
];

export default function Services() {
  return (
    <Layout>
      <SEOHead 
        title="Our Services"
        description="Comprehensive dental services at Gouravi - general dentistry, root canals, implants, braces, cosmetic dentistry, and more."
      />

      {/* Hero */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1606265752439-1f18756aa5fc?w=1600&h=900&fit=crop&q=70"
            alt=""
            loading="lazy"
            className="w-full h-full object-cover opacity-[0.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-primary/5" />
        </div>
        <div className="absolute top-20 right-20 w-72 h-72 rounded-full bg-primary/8 blur-[100px] animate-blob" />
        <div className="absolute bottom-10 left-10 w-56 h-56 rounded-full bg-accent/8 blur-[80px] animate-blob-delay-2" />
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
              Our Services
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Comprehensive <span className="gradient-text">Dental Care</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              From routine check-ups to advanced treatments, we offer a complete range of 
              dental services to meet all your oral health needs under one roof.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Quick Service Grid */}
      <section className="py-10 -mt-6">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {additionalServices.map((svc, index) => (
              <motion.div
                key={svc.title}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.04 }}
                className="glass-card-strong rounded-2xl p-5 text-center hover:shadow-3d transition-shadow duration-300 group cursor-pointer"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 text-primary mx-auto mb-3 group-hover:from-primary group-hover:to-accent group-hover:text-primary-foreground transition-all duration-300">
                  <svc.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-foreground text-sm mb-1">{svc.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{svc.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Detailed Services */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="space-y-20">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                id={service.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5 }}
                className={`grid lg:grid-cols-2 gap-10 items-start ${
                  index % 2 === 1 ? "lg:flex-row-reverse" : ""
                }`}
              >
                <div className={index % 2 === 1 ? "lg:order-2" : ""}>
                  <div className="relative rounded-2xl overflow-hidden group shadow-soft hover:shadow-3d transition-shadow duration-300">
                    <img
                      src={service.image}
                      alt={service.title}
                      loading="lazy"
                      className="w-full h-[280px] md:h-[360px] object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent" />
                    <div className="absolute top-4 left-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg backdrop-blur-sm">
                        <service.icon className="h-6 w-6" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-8">
                    <h4 className="text-base font-semibold text-foreground mb-4">Treatment Process</h4>
                    <ServiceTimeline steps={service.timeline} />
                  </div>
                </div>
                <div className={index % 2 === 1 ? "lg:order-1" : ""}>
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                    {service.title}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed mb-6">
                    {service.description}
                  </p>
                  <div className="space-y-3 mb-8">
                    <h4 className="font-semibold text-foreground text-sm">Procedures Include:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {service.procedures.map((procedure, i) => (
                        <motion.div 
                          key={i} 
                          className="flex items-center gap-2"
                          initial={{ opacity: 0, x: -8 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.04 }}
                        >
                          <CheckCircle className="h-4 w-4 text-success flex-shrink-0" />
                          <span className="text-sm text-muted-foreground">{procedure}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                  <Link to="/appointment">
                    <Button className="btn-shine btn-glow rounded-xl bg-gradient-to-r from-primary to-accent border-0">
                      Book Consultation
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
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
                Not Sure Which Treatment You Need?
              </h2>
              <p className="text-base md:text-lg text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
                Book a consultation with our experts. We'll recommend the best treatment plan for your needs.
              </p>
              <Link to="/appointment">
                <Button size="lg" variant="secondary" className="btn-shine text-lg px-8 rounded-xl shadow-lg">
                  Schedule Consultation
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
