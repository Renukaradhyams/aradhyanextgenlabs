import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { ArrowRight, HelpCircle, Phone, MessageCircle, Search, ChevronDown, Shield, Clock, CreditCard, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Layout } from "@/components/layout/Layout";
import { SEOHead } from "@/components/SEOHead";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

const categoryIcons = [HelpCircle, Stethoscope, CreditCard, Shield];

const faqCategories = [
  {
    title: "General Questions",
    icon: HelpCircle,
    faqs: [
      {
        question: "What are your clinic timings?",
        answer: "Gouravi Dental Clinic is open Monday to Saturday from 9:00 AM to 8:00 PM. On Sundays, we only provide emergency dental services. We recommend booking an appointment in advance to ensure minimal waiting time.",
      },
      {
        question: "How do I book an appointment?",
        answer: "You can book an appointment through our website by visiting the Appointment page, calling us at +91 98765 43210, or sending us a WhatsApp message. Online bookings are confirmed within 24 hours.",
      },
      {
        question: "Do you accept walk-in patients?",
        answer: "Yes, we do accept walk-in patients subject to availability. However, we recommend booking an appointment to minimize your waiting time and ensure you get your preferred time slot with your chosen doctor.",
      },
      {
        question: "What payment methods do you accept?",
        answer: "We accept cash, all major credit/debit cards, UPI payments (GPay, PhonePe, Paytm), and bank transfers. We also offer EMI options for major treatments through select banking partners.",
      },
    ],
  },
  {
    title: "Treatment Related",
    icon: Stethoscope,
    faqs: [
      {
        question: "Is root canal treatment painful?",
        answer: "With modern techniques and anesthesia, root canal treatment is virtually painless. Most patients report that the procedure is no more uncomfortable than getting a filling. We use the latest technology to ensure maximum comfort during the procedure.",
      },
      {
        question: "How long do dental implants last?",
        answer: "Dental implants, when properly cared for, can last a lifetime. The crown attached to the implant typically lasts 10-15 years before it may need replacement due to normal wear. Regular check-ups and good oral hygiene are key to implant longevity.",
      },
      {
        question: "What age is suitable for braces?",
        answer: "There's no upper age limit for braces - adults can benefit from orthodontic treatment too! For children, we typically recommend an orthodontic evaluation around age 7, though treatment often begins between ages 9-14 when most permanent teeth have come in.",
      },
      {
        question: "How often should I visit the dentist?",
        answer: "We recommend visiting the dentist every 6 months for a routine check-up and professional cleaning. However, if you have specific dental conditions or are undergoing treatment, more frequent visits may be necessary.",
      },
    ],
  },
  {
    title: "Insurance & Costs",
    icon: CreditCard,
    faqs: [
      {
        question: "Do you accept dental insurance?",
        answer: "Yes, we accept most major dental insurance plans. We are empaneled with several insurance companies and can help you with cashless claims. Please bring your insurance card and ID to your appointment for verification.",
      },
      {
        question: "What is the cost of teeth whitening?",
        answer: "Professional teeth whitening at Gouravi starts from ₹8,000 for in-office laser whitening. We also offer take-home whitening kits at ₹5,000. The exact cost depends on the treatment chosen and the level of whitening desired.",
      },
      {
        question: "Do you offer EMI or payment plans?",
        answer: "Yes, we offer easy EMI options for treatments above ₹20,000 through our banking partners. Interest-free EMIs are available for select cards and tenures. Our patient coordinators can help you understand the available options.",
      },
      {
        question: "Is consultation free?",
        answer: "The initial consultation fee is ₹500, which is adjustable against any treatment you undertake with us. The consultation includes a thorough examination and treatment recommendations. X-rays and other diagnostic tests, if required, are charged separately.",
      },
    ],
  },
  {
    title: "Aftercare & Emergency",
    icon: Shield,
    faqs: [
      {
        question: "What should I do in a dental emergency?",
        answer: "For dental emergencies like severe toothache, knocked-out tooth, or broken tooth, call our emergency helpline immediately at +91 98765 43210. We provide 24/7 emergency services. For a knocked-out tooth, try to preserve it in milk and reach us within 30 minutes for the best chance of reimplantation.",
      },
      {
        question: "How do I care for my teeth after treatment?",
        answer: "Aftercare instructions vary by treatment. Generally, avoid hot/cold foods immediately after treatment, take prescribed medications, and maintain good oral hygiene. We provide detailed written instructions after every procedure and our team is available for any follow-up questions.",
      },
      {
        question: "How long is the recovery after dental implant surgery?",
        answer: "Initial healing takes about 1-2 weeks, during which some swelling and discomfort are normal. Complete osseointegration (bone fusing with the implant) takes 3-6 months. During this time, you can resume normal activities but should avoid hard foods on the implant site.",
      },
      {
        question: "What foods should I avoid after dental treatment?",
        answer: "After most dental treatments, avoid very hot, cold, or hard foods for 24-48 hours. After extractions, stick to soft foods and avoid using straws. After whitening, avoid staining foods like coffee, tea, and red wine for 48 hours. Specific instructions are provided based on your treatment.",
      },
    ],
  },
];

export default function FAQ() {
  const heroRef = useRef(null);
  const heroInView = useInView(heroRef, { once: true });
  const [activeCategory, setActiveCategory] = useState(0);

  return (
    <Layout>
      <SEOHead 
        title="FAQ"
        description="Find answers to frequently asked questions about Gouravi Dental Clinic services, treatments, costs, and appointments."
      />

      {/* Dark Premium Hero */}
      <section ref={heroRef} className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-foreground via-foreground to-foreground/95" />
        <div className="absolute inset-0 opacity-[0.03]">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--background)) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        </div>
        {/* Floating orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-blob" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-blob animation-delay-2000" />

        <div className="container-custom relative z-10">
          <div className="mb-8 flex justify-center md:justify-start">
            <Breadcrumbs />
          </div>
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
              <HelpCircle className="h-4 w-4" />
              Frequently Asked Questions
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-background mb-6"
            >
              Got Questions? <span className="gradient-text">We've Got Answers</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-background/60 max-w-2xl mx-auto leading-relaxed"
            >
              Everything you need to know about our services, treatments, and what to expect during your visit.
            </motion.p>
          </motion.div>

          {/* Category pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap justify-center gap-3 mt-12"
          >
            {faqCategories.map((cat, i) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.title}
                  onClick={() => setActiveCategory(i)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 border ${
                    activeCategory === i
                      ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/25"
                      : "bg-background/5 text-background/70 border-background/10 hover:bg-background/10 hover:text-background"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {cat.title}
                </button>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* FAQ Sections - Dark theme */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/95 via-foreground/90 to-background" />
        <div className="absolute inset-0 opacity-[0.02]">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--background)) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        </div>

        <div className="container-custom relative z-10">
          <div className="max-w-4xl mx-auto space-y-16">
            {faqCategories.map((category, categoryIndex) => {
              const Icon = category.icon;
              return (
                <motion.div
                  key={category.title}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.6, delay: categoryIndex * 0.1 }}
                >
                  <div className="flex items-center gap-3 mb-8">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/20 backdrop-blur-sm border border-primary/30">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold text-background">{category.title}</h2>
                  </div>
                  <Accordion type="single" collapsible className="space-y-4">
                    {category.faqs.map((faq, faqIndex) => (
                      <motion.div
                        key={faqIndex}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: faqIndex * 0.08 }}
                      >
                        <AccordionItem
                          value={`${categoryIndex}-${faqIndex}`}
                          className="bg-background/5 backdrop-blur-sm border border-background/10 rounded-2xl px-6 data-[state=open]:bg-background/10 data-[state=open]:border-primary/20 transition-all duration-300"
                        >
                          <AccordionTrigger className="text-left font-medium text-background hover:no-underline py-5 text-base">
                            {faq.question}
                          </AccordionTrigger>
                          <AccordionContent className="text-background/60 pb-5 leading-relaxed">
                            {faq.answer}
                          </AccordionContent>
                        </AccordionItem>
                      </motion.div>
                    ))}
                  </Accordion>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dark CTA Section */}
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
              <MessageCircle className="h-4 w-4" />
              Need More Help?
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-background mb-4">
              Still Have <span className="gradient-text">Questions?</span>
            </h2>
            <p className="text-background/60 text-lg mb-10 leading-relaxed">
              Our friendly team is here to help. Reach out and we'll get back to you as soon as possible.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/contact">
                <Button size="lg" className="btn-shine text-base px-8 py-6">
                  Contact Us
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <a href="tel:+919876543210">
                <Button size="lg" variant="outline" className="border-background/20 text-background hover:bg-background/10 text-base px-8 py-6">
                  <Phone className="mr-2 h-5 w-5" />
                  Call: +91 98765 43210
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
