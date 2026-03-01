import { useAuth } from "@/_core/hooks/useAuth";
import { useTheme } from "@/contexts/ThemeContext";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, X, Moon, Sun } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location, navigate] = useLocation();

  const isActive = (path: string) => location === path;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/blog", label: "Blog" },
    { href: "/about", label: "About" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold text-accent hover:text-accent/80 transition-colors"
          >
            <span className="text-3xl">✨</span>
            <span>BlogHub</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${isActive(link.href) ? "nav-link-active" : ""
                  }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth & Theme Section */}
          <div className="hidden md:flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>

            {/* Auth Buttons */}
            {isAuthenticated && user ? (
              <>
                <Link href="/admin/posts/create" className="nav-link">
                  Create Post
                </Link>
                <Link href="/profile" className="nav-link">
                  {user.name || user.email || "Profile"}
                </Link>
                <Button onClick={() => logout()} variant="outline" size="sm">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/register" className="nav-link">
                  Register
                </Link>
                <Button
                  onClick={() => navigate("/login")}
                  className="btn-primary"
                  size="sm"
                >
                  Login
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4">
            <div className="border-t border-border/50 pt-4 space-y-4">
              <div className="flex flex-col gap-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`block nav-link ${isActive(link.href) ? "nav-link-active" : ""
                      }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div className="border-t border-border/50 pt-4 flex flex-col gap-3">
                {isAuthenticated && user ? (
                  <>
                    <Link
                      href="/admin/posts/create"
                      className="nav-link block"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Create Post
                    </Link>
                    <Link
                      href="/profile"
                      className="nav-link block"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {user.name || user.email || "Profile"}
                    </Link>
                    <Button
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                      }}
                      variant="outline"
                      className="w-full"
                    >
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="nav-link block"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Register
                    </Link>
                    <Button
                      onClick={() => {
                        navigate("/login");
                        setMobileMenuOpen(false);
                      }}
                      className="btn-primary w-full"
                    >
                      Login
                    </Button>
                  </>
                )}
              </div>

              {/* Theme toggle for mobile */}
              <div className="border-t border-border/50 pt-4 flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  المظهر: {theme === "dark" ? "داكن" : "فاتح"}
                </span>
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg hover:bg-muted transition-colors"
                >
                  {theme === "dark" ? (
                    <Sun className="w-5 h-5" />
                  ) : (
                    <Moon className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}