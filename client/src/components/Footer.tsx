import { Link } from "wouter";
import { Mail, Github, Twitter } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-card border-t border-border/50 mt-20">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="text-3xl">✨</span>
              <span className="text-xl font-bold text-accent">BlogHub</span>
            </div>
            <p className="text-sm text-muted-foreground">
              A beautiful platform for sharing your thoughts and ideas.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col gap-4">
            <h3 className="font-semibold">Quick Links</h3>
            <div className="flex flex-col gap-2">
              <Link href="/" className="text-sm nav-link">
                Home
              </Link>
              <Link href="/blog" className="text-sm nav-link">
                Blog
              </Link>
              <Link href="/about" className="text-sm nav-link">
                About
              </Link>
            </div>
          </div>

          {/* Categories */}
          <div className="flex flex-col gap-4">
            <h3 className="font-semibold">Categories</h3>
            <div className="flex flex-col gap-2">
              <a href="#" className="text-sm nav-link">
                Technology
              </a>
              <a href="#" className="text-sm nav-link">
                Design
              </a>
              <a href="#" className="text-sm nav-link">
                Business
              </a>
            </div>
          </div>

          {/* Contact */}
          <div className="flex flex-col gap-4">
            <h3 className="font-semibold">Connect</h3>
            <div className="flex gap-4">
              <a
                href="mailto:hello@bloghub.com"
                className="p-2 bg-muted rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
                title="Email"
              >
                <Mail className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="p-2 bg-muted rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
                title="GitHub"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="p-2 bg-muted rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
                title="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border/50 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>&copy; {currentYear} BlogHub. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-foreground transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
