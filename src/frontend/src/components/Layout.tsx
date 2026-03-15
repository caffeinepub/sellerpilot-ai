import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  BookMarked,
  Calculator,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Sparkles,
  Wand2,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { Plan } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useUserStats } from "../hooks/useQueries";

const navItems = [
  {
    path: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    ocid: "nav.dashboard.link",
  },
  {
    path: "/listing",
    label: "AI Listing Generator",
    icon: Wand2,
    ocid: "nav.listing.link",
  },
  {
    path: "/calculator",
    label: "Profit Calculator",
    icon: Calculator,
    ocid: "nav.calculator.link",
  },
  {
    path: "/library",
    label: "Saved Library",
    icon: BookMarked,
    ocid: "nav.library.link",
  },
  {
    path: "/pricing",
    label: "Pricing & Upgrade",
    icon: Zap,
    ocid: "nav.pricing.link",
  },
];

export default function Layout() {
  const { clear, identity } = useInternetIdentity();
  const { data: stats } = useUserStats();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const isPro = stats?.plan === Plan.pro;

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 sidebar-gradient flex flex-col fixed h-full z-20">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center primary-glow">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-sidebar-foreground font-display font-700 text-base leading-tight">
                SellerPilot
              </h1>
              <p className="text-sidebar-foreground/50 text-xs font-body">
                AI Platform
              </p>
            </div>
          </div>
        </div>

        {/* Plan badge */}
        <div className="px-4 py-3 border-b border-sidebar-border">
          <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-sidebar-accent">
            <div
              className={cn(
                "w-2 h-2 rounded-full",
                isPro ? "bg-yellow-400" : "bg-emerald-400",
              )}
            />
            <span className="text-sidebar-foreground/80 text-xs font-body">
              {isPro ? "Pro Plan" : "Free Plan"}
            </span>
            {!isPro && (
              <Link to="/pricing" className="ml-auto">
                <Badge className="text-[10px] px-1.5 py-0 h-4 bg-primary/80 text-primary-foreground hover:bg-primary cursor-pointer">
                  Upgrade
                </Badge>
              </Link>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav
          className="flex-1 px-3 py-4 space-y-1"
          aria-label="Main navigation"
        >
          {navItems.map((item) => {
            const isActive = currentPath === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                data-ocid={item.ocid}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-body transition-all duration-150 group",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                )}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {isActive && <ChevronRight className="w-3 h-3" />}
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className="px-3 py-4 border-t border-sidebar-border">
          {identity && (
            <div className="px-3 py-2 rounded-lg mb-2 bg-sidebar-accent">
              <p className="text-sidebar-foreground/50 text-[10px] uppercase tracking-wider font-body mb-0.5">
                Logged in as
              </p>
              <p className="text-sidebar-foreground text-xs font-body truncate">
                {identity.getPrincipal().toString().slice(0, 20)}...
              </p>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={clear}
            data-ocid="nav.logout.button"
            className="w-full justify-start gap-2 text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent text-xs"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 min-h-screen">
        <motion.div
          key={currentPath}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="min-h-screen"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
