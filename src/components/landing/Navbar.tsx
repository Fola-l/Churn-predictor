import { useState } from "react";
import { BrainCircuit, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

interface Props {
  onOpenAuth: (tab: "login" | "register") => void;
}

export function Navbar({ onOpenAuth }: Props) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { label: "About", href: "#about" },
    { label: "Features", href: "#features" },
    { label: "How it Works", href: "#how-it-works" },
    { label: "Contact", href: "#contact" },
  ];

  const scrollTo = (href: string) => {
    setMenuOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 border-b border-slate-800/60"
      style={{ background: "rgba(2,6,23,0.85)", backdropFilter: "blur(12px)" }}>
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <div className="p-1.5 rounded-lg bg-blue-500/20 border border-blue-500/30">
            <BrainCircuit className="w-5 h-5 text-blue-400" />
          </div>
          <span className="font-bold text-white font-mono tracking-tight text-lg">ChurnLab</span>
          <span className="hidden sm:inline-flex items-center rounded-full bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 text-[10px] font-mono text-blue-400">
            v1.0
          </span>
        </div>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((l) => (
            <button
              key={l.href}
              onClick={() => scrollTo(l.href)}
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <span className="text-xs text-slate-500 truncate max-w-[160px]">{user.email}</span>
              <Button size="sm" onClick={() => navigate("/app")}
                className="bg-blue-600 hover:bg-blue-500 text-white gap-1.5">
                Open App
              </Button>
              <Button size="sm" variant="ghost" onClick={signOut}
                className="text-slate-400 hover:text-white">
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Button size="sm" variant="outline" onClick={() => onOpenAuth("login")}
                className="border-slate-500 text-white hover:bg-slate-800 hover:border-slate-400 bg-transparent">
                Sign in
              </Button>
              <Button size="sm" onClick={() => onOpenAuth("register")}
                className="bg-blue-600 hover:bg-blue-500 text-white">
                Get started
              </Button>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 py-4 space-y-3">
          {navLinks.map((l) => (
            <button key={l.href} onClick={() => scrollTo(l.href)}
              className="block w-full text-left text-sm text-slate-400 hover:text-white py-1.5">
              {l.label}
            </button>
          ))}
          <div className="pt-2 flex flex-col gap-2">
            {user ? (
              <>
                <Button size="sm" onClick={() => { setMenuOpen(false); navigate("/app"); }}
                  className="bg-blue-600 hover:bg-blue-500 text-white w-full">Open App</Button>
                <Button size="sm" variant="outline" onClick={signOut} className="w-full">Sign out</Button>
              </>
            ) : (
              <>
                <Button size="sm" onClick={() => { setMenuOpen(false); onOpenAuth("login"); }}
                  className="bg-blue-600 hover:bg-blue-500 text-white w-full">Sign in</Button>
                <Button size="sm" variant="outline" onClick={() => { setMenuOpen(false); onOpenAuth("register"); }}
                  className="w-full">Register</Button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
