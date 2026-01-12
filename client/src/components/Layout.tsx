import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  FileText, 
  LogOut, 
  Fuel, 
  Settings, 
  Users, 
  Building2, 
  CheckSquare, 
  Menu,
  X,
  TrendingUp,
  ArrowRight
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export function Layout({ children, title }: LayoutProps) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Define navigation based on role
  const getNavItems = () => {
    if (!user) return [];
    
    if (user.role === "manager") {
      return [
        { href: "/station-dashboard", icon: LayoutDashboard, label: "Dashboard" },
        { href: "/create-report", icon: FileText, label: "Daily Entry" },
        { href: "/my-station", icon: Fuel, label: "My Station" },
      ];
    }
    
    if (user.role === "accountant") {
      return [
        { href: "/accountant-dashboard", icon: LayoutDashboard, label: "Overview" },
        { href: "/approvals", icon: CheckSquare, label: "Approvals" },
        { href: "/reports", icon: FileText, label: "Reports" },
      ];
    }
    
    if (["admin", "ceo"].includes(user.role)) {
      return [
        { href: "/admin-dashboard", icon: LayoutDashboard, label: "Global Overview" },
        { href: "/stations", icon: Building2, label: "Stations" },
        { href: "/users", icon: Users, label: "Team" },
        { href: "/reports", icon: FileText, label: "All Reports" },
      ];
    }
    
    return [];
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row hero-gradient">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2 text-primary">
          <Fuel className="h-6 w-6 stroke-[2.5]" />
          <span className="font-display font-black text-xl tracking-tighter uppercase text-primary">Expanse</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="h-10 w-10 flex items-center justify-center rounded-xl bg-secondary">
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-sidebar border-r border-sidebar-border/50 transform transition-transform duration-500 md:translate-x-0 md:static
        ${mobileMenuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-8 border-b border-sidebar-border/30 hidden md:flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/40 rotate-3">
              <Fuel className="h-7 w-7 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="font-display font-black text-2xl leading-none uppercase tracking-tighter text-sidebar-foreground">Expanse</h1>
              <p className="text-[10px] font-bold text-sidebar-foreground/50 mt-1 uppercase tracking-widest">Inventory Control</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="mb-10 p-4 bg-sidebar-accent/50 rounded-2xl border border-sidebar-border/20">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-black text-xl shadow-inner">
                  {user?.name.charAt(0)}
                </div>
                <div className="overflow-hidden">
                  <p className="font-black text-sidebar-foreground tracking-tight truncate uppercase">{user?.name}</p>
                  <p className="text-[10px] font-bold text-sidebar-foreground/40 uppercase tracking-widest mt-0.5">{user?.role}</p>
                </div>
              </div>
            </div>

            <nav className="space-y-2">
              <p className="text-[10px] font-black text-sidebar-foreground/30 uppercase tracking-[0.2em] mb-4 ml-4">Main Navigation</p>
              {navItems.map((item) => {
                const isActive = location === item.href;
                return (
                  <Link key={item.href} href={item.href}>
                    <div className={`
                      flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-black uppercase tracking-wider transition-all duration-300 cursor-pointer group
                      ${isActive 
                        ? "bg-primary text-primary-foreground shadow-xl shadow-primary/30 scale-[1.02]" 
                        : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                      }
                    `}>
                      <item.icon className={`h-5 w-5 transition-transform duration-300 group-hover:scale-110 ${isActive ? "" : "opacity-50"}`} />
                      {item.label}
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="p-6 border-t border-sidebar-border/30">
            <button 
              onClick={() => logout.mutate()}
              className="flex items-center gap-4 px-5 py-4 w-full rounded-2xl text-sm font-black uppercase tracking-wider text-destructive hover:bg-destructive/10 transition-all duration-300 group"
            >
              <LogOut className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-[calc(100vh-72px)] md:h-screen scroll-smooth">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-300"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}
