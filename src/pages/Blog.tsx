import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, Clock, User, BookOpen, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Layout } from "@/components/layout/Layout";
import { SEOHead } from "@/components/SEOHead";
import { SkeletonBlogCard } from "@/components/ui/skeleton-cards";
import { cn } from "@/lib/utils";

const blogPosts = [
  {
    slug: "10-tips-for-healthy-teeth",
    title: "10 Tips for Healthy Teeth That Last a Lifetime",
    excerpt: "Discover the top 10 daily habits recommended by dentists to maintain strong, healthy teeth and prevent common dental problems.",
    image: "https://images.unsplash.com/photo-1606265752439-1f18756aa5fc?w=800&h=500&fit=crop",
    author: "Dr. Vikram Shah",
    date: "February 10, 2026",
    readTime: "5 min read",
    category: "Preventive Care",
  },
  {
    slug: "how-to-prevent-cavities",
    title: "How to Prevent Cavities: A Complete Guide",
    excerpt: "Learn effective strategies to prevent cavities, from proper brushing techniques to dietary choices that protect your enamel.",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&h=500&fit=crop",
    author: "Dr. Anita Desai",
    date: "February 5, 2026",
    readTime: "7 min read",
    category: "Preventive Care",
  },
  {
    slug: "benefits-regular-dental-checkups",
    title: "Benefits of Regular Dental Checkups You Didn't Know",
    excerpt: "Regular dental visits do more than clean your teeth. Discover the surprising health benefits of seeing your dentist every 6 months.",
    image: "https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=800&h=500&fit=crop",
    author: "Dr. Karan Mehta",
    date: "January 28, 2026",
    readTime: "6 min read",
    category: "Oral Health",
  },
  {
    slug: "braces-vs-aligners",
    title: "Braces vs Aligners: Which Is Right for You?",
    excerpt: "A comprehensive comparison of traditional braces and clear aligners to help you choose the best orthodontic treatment for your needs.",
    image: "https://images.unsplash.com/photo-1609840114035-3c981b782dfe?w=800&h=500&fit=crop",
    author: "Dr. Priya Sharma",
    date: "January 20, 2026",
    readTime: "8 min read",
    category: "Treatments",
  },
  {
    slug: "foods-that-strengthen-teeth",
    title: "Foods That Strengthen Your Teeth Naturally",
    excerpt: "Your diet plays a crucial role in oral health. Discover the best foods to include for stronger teeth and healthier gums.",
    image: "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=800&h=500&fit=crop",
    author: "Dr. Sunita Reddy",
    date: "January 15, 2026",
    readTime: "5 min read",
    category: "Nutrition",
  },
  {
    slug: "signs-you-need-dentist-visit",
    title: "Signs You Need a Dentist Visit — Don't Ignore These!",
    excerpt: "Many dental problems start silently. Learn the warning signs that indicate it's time to see your dentist immediately.",
    image: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=800&h=500&fit=crop",
    author: "Dr. Rajesh Kumar",
    date: "January 8, 2026",
    readTime: "6 min read",
    category: "Oral Health",
  },
  {
    slug: "post-root-canal-care-guide",
    title: "Post Root Canal Care Guide: What to Expect",
    excerpt: "Just had a root canal? Here's everything you need to know about recovery, aftercare, and maintaining your treated tooth.",
    image: "https://images.unsplash.com/photo-1629909615184-74f495363b67?w=600&h=400&fit=crop",
    author: "Dr. Rajesh Kumar",
    date: "December 28, 2025",
    readTime: "7 min read",
    category: "Treatments",
  },
  {
    slug: "childrens-dental-health-tips",
    title: "Essential Dental Health Tips for Children",
    excerpt: "A parent's guide to establishing good oral hygiene habits in children and making dental visits a positive experience.",
    image: "https://images.unsplash.com/photo-1489710437720-ebb67ec84dd2?w=800&h=500&fit=crop",
    author: "Dr. Meera Nair",
    date: "December 20, 2025",
    readTime: "7 min read",
    category: "Pediatric Dentistry",
  },
];

const categories = [
  "All",
  "Preventive Care",
  "Oral Health",
  "Treatments",
  "Nutrition",
  "Pediatric Dentistry",
];

export default function Blog() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [isLoading, setIsLoading] = useState(false);

  const filteredPosts = activeCategory === "All" 
    ? (Array.isArray(blogPosts) ? blogPosts : []) 
    : (Array.isArray(blogPosts) ? blogPosts : []).filter(post => post.category === activeCategory);

  const handleCategoryChange = (category: string) => {
    setIsLoading(true);
    setActiveCategory(category);
    setTimeout(() => setIsLoading(false), 300);
  };

  return (
    <Layout>
      <SEOHead 
        title="Gouravi Insights & Dental Tips"
        description="Expert dental tips, treatment guides, and oral health advice from the Gouravi team."
      />

      {/* Hero - 3D */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1606265752439-1f18756aa5fc?w=1600&h=900&fit=crop"
            alt=""
            className="w-full h-full object-cover opacity-8"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-primary/5" />
        </div>
        <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-primary/8 blur-[100px] animate-blob" />
        <div className="absolute bottom-10 right-10 w-56 h-56 rounded-full bg-accent/8 blur-[80px] animate-blob-delay-2" />
        <div className="container-custom relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="inline-block px-5 py-2 bg-gradient-to-r from-primary/10 to-accent/10 text-primary rounded-full text-sm font-semibold mb-6 border border-primary/20">
              <BookOpen className="inline h-4 w-4 mr-1 -mt-0.5" /> Knowledge Hub
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Gouravi <span className="gradient-text">Insights</span> & Dental Tips
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Stay informed with expert dental tips, treatment guides, and oral health 
              advice from our team of experienced dentists.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Categories - 3D pills */}
      <section className="py-8 border-b border-primary/10 bg-background/80 backdrop-blur-xl">
        <div className="container-custom">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <motion.button
                key={category}
                onClick={() => handleCategoryChange(category)}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className={cn(
                  "px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300",
                  activeCategory === category
                    ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg"
                    : "glass-card-strong text-muted-foreground hover:text-foreground"
                )}
              >
                {category}
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Posts */}
      <section className="section-padding">
        <div className="container-custom">
          {/* Featured Post */}
          {!isLoading && filteredPosts.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-12"
            >
              <Link
                to={`/blog/${filteredPosts[0].slug}`}
                className="group grid lg:grid-cols-2 gap-8 glass-card-strong rounded-3xl overflow-hidden shadow-3d hover:shadow-xl transition-all duration-500"
              >
                <div className="relative h-64 lg:h-auto overflow-hidden">
                  <motion.img
                    src={filteredPosts[0].image}
                    alt={filteredPosts[0].title}
                    className="w-full h-full object-cover"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.5 }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent" />
                  <span className="absolute top-4 left-4 px-4 py-1.5 bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-semibold rounded-full shadow-lg">
                    Featured
                  </span>
                </div>
                <div className="p-6 lg:p-8 flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-3">
                    <Tag className="h-4 w-4 text-primary" />
                    <span className="text-sm text-primary font-medium">{filteredPosts[0].category}</span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4 group-hover:text-primary transition-colors">
                    {filteredPosts[0].title}
                  </h2>
                  <p className="text-muted-foreground mb-6">{filteredPosts[0].excerpt}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <User className="h-4 w-4" />
                      {filteredPosts[0].author}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      {filteredPosts[0].date}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4" />
                      {filteredPosts[0].readTime}
                    </div>
                  </div>
                  <div className="mt-6 flex items-center gap-2 text-primary font-medium group-hover:gap-3 transition-all">
                    Read More <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </Link>
            </motion.div>
          )}

          {/* Grid */}
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              [...Array(6)].map((_, index) => <SkeletonBlogCard key={index} />)
            ) : (
              filteredPosts.slice(1).map((post, index) => (
                <motion.div
                  key={post.slug}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Link
                    to={`/blog/${post.slug}`}
                    className="group block glass-card-strong rounded-2xl overflow-hidden shadow-3d hover:shadow-xl transition-all duration-500 hover:-translate-y-2"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <motion.img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.5 }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent" />
                      <span className="absolute top-4 left-4 px-3 py-1 glass-card text-foreground text-xs font-medium rounded-full backdrop-blur-md">
                        {post.category}
                      </span>
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-foreground mb-3 group-hover:text-primary transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                        <div className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5" />
                          {post.author}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          {post.readTime}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-primary font-medium group-hover:gap-3 transition-all">
                        Read More <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))
            )}
          </motion.div>

          {/* Load More */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <Button variant="outline" size="lg" className="rounded-xl border-primary/30 hover:bg-primary/5">
              Load More Articles
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Newsletter - 3D */}
      <section className="section-padding">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative bg-gradient-to-r from-primary via-primary to-accent rounded-3xl overflow-hidden p-8 md:p-12 shadow-3d"
          >
            <div className="absolute top-10 right-10 w-32 h-32 rounded-full bg-primary-foreground/10 blur-[40px] animate-blob" />
            <div className="relative z-10 max-w-2xl mx-auto text-center">
              <h2 className="text-3xl font-bold text-primary-foreground mb-4">
                Subscribe to Our Newsletter
              </h2>
              <p className="text-primary-foreground/80 mb-8">
                Get the latest dental tips and health advice delivered straight to your inbox.
              </p>
              <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/60 focus-visible:ring-primary-foreground/30 rounded-xl"
                />
                <Button variant="secondary" size="lg" className="btn-shine rounded-xl shadow-lg">
                  Subscribe
                </Button>
              </form>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
