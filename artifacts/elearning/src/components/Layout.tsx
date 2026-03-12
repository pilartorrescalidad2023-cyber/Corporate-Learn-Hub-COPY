import { Link, useLocation } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { motion } from "framer-motion";
import { 
  BookOpen, 
  LayoutDashboard, 
  LogOut, 
  ShieldCheck, 
  Settings,
  GraduationCap,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isAdminOrTutor = user?.role === "admin" || user?.role === "tutor";

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/courses", label: "Courses", icon: BookOpen },
    ...(isAdminOrTutor ? [{ href: "/admin", label: "Admin Panel", icon: ShieldCheck }] : []),
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-primary/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-50 w-64 bg-sidebar text-sidebar-foreground 
        flex flex-col shadow-2xl md:shadow-none transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border relative">
          <div className="flex items-center gap-2 text-accent">
            <GraduationCap className="h-8 w-8" />
            <span className="text-xl font-bold font-display text-white tracking-wide">VOI <span className="text-accent">Learn</span></span>
          </div>
          <button 
            className="md:hidden absolute right-4 text-sidebar-foreground/70 hover:text-white"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href || location.startsWith(`${item.href}/`);
            const Icon = item.icon;
            
            return (
              <Link 
                key={item.href} 
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                  ${isActive 
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-accent/20 font-medium" 
                    : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sidebar-foreground/80"}
                `}
              >
                <Icon className={`h-5 w-5 ${isActive ? "" : "group-hover:scale-110 transition-transform"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border bg-sidebar-accent/30">
          <div className="flex items-center gap-3 mb-4 px-2">
            {user?.profileImageUrl ? (
              <img src={user.profileImageUrl} alt={user.firstName || "User"} className="h-10 w-10 rounded-full border-2 border-sidebar-border object-cover" />
            ) : (
              <div className="h-10 w-10 rounded-full bg-accent/20 text-accent flex items-center justify-center font-bold font-display">
                {(user?.firstName?.[0] || user?.email?.[0] || "U").toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate text-white">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-sidebar-foreground/60 truncate capitalize">
                {user?.role || "Participant"}
              </p>
            </div>
          </div>
          <button 
            onClick={() => logout()}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-sidebar-foreground/80 hover:bg-destructive/10 hover:text-destructive-foreground transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-background h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden h-16 bg-card border-b flex items-center px-4 shrink-0 shadow-sm z-10">
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 -ml-2 text-foreground/70 hover:text-foreground hover:bg-muted rounded-lg transition-colors"
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex-1 flex justify-center text-primary font-display font-bold text-lg">
            VOI <span className="text-accent ml-1">Learn</span>
          </div>
          <div className="w-10"></div> {/* Spacer for centering */}
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-4 md:p-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
