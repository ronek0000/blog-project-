import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Heart, Zap, Users, Target } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 container py-12">
        {/* Hero Section */}
        <div className="mb-16">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">About BlogHub</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              BlogHub is a beautiful, modern platform designed to help writers, creators, and thinkers share their stories with the world. We believe that everyone has something valuable to say, and we're here to make it easy.
            </p>
          </div>
        </div>

        {/* Mission Section */}
        <section className="mb-16 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
            <p className="text-muted-foreground mb-4 leading-relaxed">
              We're committed to creating a platform that empowers writers to express themselves freely and connect with readers who care about their stories. BlogHub combines elegant design with powerful features to make blogging enjoyable and accessible to everyone.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Whether you're a seasoned writer, a passionate hobbyist, or someone just starting to share your thoughts, BlogHub provides the tools and community you need to succeed.
            </p>
          </div>
          <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-8 border border-accent/20">
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <Heart className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-1">Passion-Driven</h3>
                  <p className="text-sm text-muted-foreground">Built by writers, for writers</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Zap className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-1">Powerful Features</h3>
                  <p className="text-sm text-muted-foreground">Everything you need to create great content</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Users className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-1">Community Focused</h3>
                  <p className="text-sm text-muted-foreground">Connect with readers and fellow writers</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Target className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-1">Always Improving</h3>
                  <p className="text-sm text-muted-foreground">Continuously evolving based on feedback</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8">Our Values</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-card rounded-xl p-6 border border-border/50 hover:border-accent/50 transition-colors">
              <h3 className="text-xl font-bold mb-3">Simplicity</h3>
              <p className="text-muted-foreground">
                We believe great design should be invisible. BlogHub is intuitive and easy to use, so you can focus on what matters most—your writing.
              </p>
            </div>
            <div className="bg-card rounded-xl p-6 border border-border/50 hover:border-accent/50 transition-colors">
              <h3 className="text-xl font-bold mb-3">Quality</h3>
              <p className="text-muted-foreground">
                From the pixels to the code, we obsess over every detail. BlogHub is built with care and attention to create the best possible experience.
              </p>
            </div>
            <div className="bg-card rounded-xl p-6 border border-border/50 hover:border-accent/50 transition-colors">
              <h3 className="text-xl font-bold mb-3">Openness</h3>
              <p className="text-muted-foreground">
                We're transparent about our vision and listen to our community. Your feedback shapes the future of BlogHub.
              </p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8">Why Choose BlogHub?</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-accent text-accent-foreground">
                  <span className="text-lg">✨</span>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Beautiful Design</h3>
                <p className="text-muted-foreground">
                  A clean, elegant interface that looks great on all devices and helps your content shine.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-accent text-accent-foreground">
                  <span className="text-lg">📝</span>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Rich Editor</h3>
                <p className="text-muted-foreground">
                  Markdown support with live preview makes writing and formatting a breeze.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-accent text-accent-foreground">
                  <span className="text-lg">🎯</span>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">SEO Optimized</h3>
                <p className="text-muted-foreground">
                  Built-in SEO features help your content reach the right audience.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-accent text-accent-foreground">
                  <span className="text-lg">💬</span>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Community</h3>
                <p className="text-muted-foreground">
                  Engage with readers through comments and build a loyal audience.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-accent text-accent-foreground">
                  <span className="text-lg">🚀</span>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Fast & Reliable</h3>
                <p className="text-muted-foreground">
                  Lightning-fast performance and 99.9% uptime ensure your blog is always available.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-accent text-accent-foreground">
                  <span className="text-lg">🔒</span>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Secure</h3>
                <p className="text-muted-foreground">
                  Your content and data are protected with enterprise-grade security.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-gradient-to-r from-accent/10 to-accent/5 rounded-2xl p-12 border border-accent/20 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Writing?</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of writers who are already sharing their stories on BlogHub. Start your blogging journey today.
          </p>
          <a
            href="/blog"
            className="inline-flex items-center justify-center px-8 py-3 bg-accent text-accent-foreground rounded-lg font-semibold hover:bg-accent/90 transition-colors"
          >
            Explore Blog
          </a>
        </section>
      </main>

      <Footer />
    </div>
  );
}
