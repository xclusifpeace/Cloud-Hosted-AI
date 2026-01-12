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
  X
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
    
    const common = [];
    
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
    
    return common;
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center gap-2 text-primary">
          <Fuel className="h-6 w-6" />
          <span className="font-display font-bold text-lg">Expanse Limited</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-200 ease-in-out md:translate-x-0 md:static
        ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-border/50 hidden md:flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Fuel className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl leading-none">Expanse Limited</h1>
              <p className="text-xs text-muted-foreground mt-1">Inventory Management</p>
            </div>
          </div>

          <div className="p-4 md:p-6">
            <div className="flex items-center gap-3 mb-8 p-3 bg-secondary/50 rounded-lg">
              <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
                {user?.name.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <p className="font-medium truncate">{user?.name}</p>
                <p className="text-xs text-muted-foreground capitalize truncate">{user?.role}</p>
              </div>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = location === item.href;
                return (
                  <Link key={item.href} href={item.href}>
                    <div className={`
                      flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer
                      ${isActive 
                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      }
                    `}>
                      <item.icon className={`h-5 w-5 ${isActive ? "" : "opacity-70"}`} />
                      {item.label}
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto p-6 border-t border-border/50">
            <button 
              onClick={() => logout.mutate()}
              className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-[calc(100vh-64px)] md:h-screen bg-background/50">
        <div className="max-w-7xl mx-auto p-4 md:p-8">
          {title && (
            <header className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">{title}</h1>
                <p className="text-muted-foreground mt-1">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
              {/* Optional header actions can go here */}
            </header>
          )}
          {children}
        </div>
      </main>

      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}
