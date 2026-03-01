import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { ArrowRight, Sparkles, BookOpen, Users, Zap, MessageCircle, Search, Shield } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted/20">
      <Navbar />

      {/* Hero Section */}
      <section className="flex-1 container py-20 md:py-32 flex items-center">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-2 text-accent">
              <Sparkles className="w-5 h-5" />
              <span className="text-sm font-semibold">Welcome to BlogHub</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold leading-tight text-balance">
              Share Your Stories with the World
            </h1>

            <p className="text-lg text-muted-foreground max-w-lg">
              BlogHub is your ultimate platform for creating and sharing engaging blog posts. Write with our powerful markdown editor, connect with readers through comments, and build your audience with ease. Whether you're a seasoned writer or just starting out, BlogHub provides all the tools you need to succeed.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              {isAuthenticated ? (
                <>
                  <Link href="/blog" className="btn-primary inline-flex items-center justify-center gap-2">
                    Explore Blog Posts
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  {user?.role === "admin" && (
                    <Link href="/admin/posts/create" className="btn-secondary inline-flex items-center justify-center gap-2">
                      Write New Post
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Button
                    onClick={() => (window.location.href = getLoginUrl())}
                    className="btn-primary inline-flex items-center justify-center gap-2"
                  >
                    Get Started Today
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Link href="/blog" className="btn-outline inline-flex items-center justify-center gap-2">
                    Explore Blog
                  </Link>
                </>
              )}
            </div>

            {/* Stats */}
            <div className="flex gap-8 pt-8 border-t border-border/50">
              <div>
                <p className="text-2xl font-bold">1000+</p>
                <p className="text-sm text-muted-foreground">Active Writers</p>
              </div>
              <div>
                <p className="text-2xl font-bold">50K+</p>
                <p className="text-sm text-muted-foreground">Published Posts</p>
              </div>
              <div>
                <p className="text-2xl font-bold">100K+</p>
                <p className="text-sm text-muted-foreground">Monthly Readers</p>
              </div>
            </div>
          </div>

          {/* Hero Image */}
          <div className="hidden md:flex items-center justify-center">
            <div className="relative w-full h-96 bg-gradient-to-br from-accent/20 to-blue-500/20 rounded-2xl flex items-center justify-center border border-accent/20 shadow-lg">
              <div className="text-center">
                <BookOpen className="w-24 h-24 text-accent/50 mx-auto mb-4" />
                <p className="text-muted-foreground font-semibold">
                  Professional Blog Platform
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Create, Share & Grow
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-card/50 border-y border-border/50 py-20">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Powerful Features for Bloggers
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to create, publish, and grow your blog audience with professional tools and features.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: BookOpen,
                title: "Rich Text Editor",
                description:
                  "Write beautiful posts with our powerful markdown editor, live preview, and formatting tools. Support for code blocks, tables, and more.",
              },
              {
                icon: MessageCircle,
                title: "Community Engagement",
                description:
                  "Build meaningful connections with readers through comments, discussions, and direct feedback on your posts.",
              },
              {
                icon: Search,
                title: "Smart Search & Discovery",
                description:
                  "Help readers find your content with advanced search, category filtering, and tag-based organization.",
              },
              {
                icon: Users,
                title: "User Profiles",
                description:
                  "Customize your profile with avatar, bio, and personal information to connect with your audience.",
              },
              {
                icon: Zap,
                title: "Fast & Responsive",
                description:
                  "Lightning-fast performance optimized for all devices. Enjoy smooth browsing on mobile, tablet, and desktop.",
              },
              {
                icon: Shield,
                title: "Secure & Reliable",
                description:
                  "Your content is protected with enterprise-grade security, regular backups, and reliable hosting.",
              },
            ].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="card-elegant hover:shadow-lg transition-shadow">
                  <Icon className="w-12 h-12 text-accent mb-4" />
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="container py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            How It Works
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get started in just three simple steps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "1",
              title: "Create Your Account",
              description: "Sign up with your email and create your unique profile. Customize your avatar and bio to showcase your personality.",
            },
            {
              step: "2",
              title: "Write Your First Post",
              description: "Use our powerful editor to write beautiful posts with markdown support, live preview, and formatting options.",
            },
            {
              step: "3",
              title: "Share & Grow",
              description: "Publish your posts and watch your audience grow. Engage with readers through comments and build your community.",
            },
          ].map((item, index) => (
            <div key={index} className="relative">
              <div className="card-elegant">
                <div className="w-12 h-12 rounded-full bg-accent text-background flex items-center justify-center font-bold text-lg mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
              {index < 2 && (
                <div className="hidden md:flex absolute top-1/2 -right-4 transform -translate-y-1/2">
                  <ArrowRight className="w-8 h-8 text-accent/30" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-card/50 border-y border-border/50 py-20">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              What Our Writers Say
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join thousands of satisfied writers who have found their voice on BlogHub
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah Ahmed",
                role: "Travel Blogger",
                quote: "BlogHub made it so easy to start my travel blog. The editor is intuitive and the community is amazing!",
              },
              {
                name: "Ahmed Hassan",
                role: "Tech Writer",
                quote: "I love how clean and professional the platform is. Perfect for sharing my technical insights with the world.",
              },
              {
                name: "Fatima Al-Mansouri",
                role: "Lifestyle Blogger",
                quote: "The features are exactly what I needed. Great platform for connecting with my audience and growing my blog.",
              },
            ].map((testimonial, index) => (
              <div key={index} className="card-elegant">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-accent">★</span>
                  ))}
                </div>
                <p className="text-muted-foreground mb-4 italic">"{testimonial.quote}"</p>
                <div>
                  <p className="font-bold">{testimonial.name}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-20">
        <div className="bg-gradient-to-r from-accent/10 to-blue-500/10 rounded-2xl border border-accent/20 p-12 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Start Your Blogging Journey?</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of writers and creators sharing their stories on BlogHub. Start writing today and build your audience.
          </p>
          {!isAuthenticated && (
            <>
              <Button
                onClick={() => (window.location.href = getLoginUrl())}
                className="btn-primary inline-flex items-center gap-2 mr-4"
              >
                Create Your Account
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Link href="/blog" className="btn-outline inline-flex items-center gap-2">
                Explore Blog Posts
              </Link>
            </>
          )}
          {isAuthenticated && user?.role === "admin" && (
            <Link href="/admin/posts/create" className="btn-primary inline-flex items-center gap-2">
              Write Your First Post
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
