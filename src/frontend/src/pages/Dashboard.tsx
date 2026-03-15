import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookMarked,
  Calculator,
  Crown,
  Sparkles,
  TrendingUp,
  Wand2,
} from "lucide-react";
import { motion } from "motion/react";
import { Plan } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useUserStats } from "../hooks/useQueries";

const FREE_LIMIT = 5;

export default function Dashboard() {
  const { data: stats, isLoading } = useUserStats();
  const { identity } = useInternetIdentity();
  const isPro = stats?.plan === Plan.pro;
  const usageCount = Number(stats?.usageCount ?? 0);
  const usagePercent = isPro
    ? 100
    : Math.min((usageCount / FREE_LIMIT) * 100, 100);

  const principal = identity?.getPrincipal().toString() ?? "";
  const shortPrincipal = principal ? `${principal.slice(0, 8)}...` : "Seller";

  const statCards = [
    {
      label: "Saved Listings",
      value: Number(stats?.listingCount ?? 0),
      icon: BookMarked,
      color: "text-chart-1",
      bg: "bg-chart-1/10",
    },
    {
      label: "Calculations Done",
      value: Number(stats?.calculationCount ?? 0),
      icon: Calculator,
      color: "text-chart-2",
      bg: "bg-chart-2/10",
    },
    {
      label: isPro
        ? "Generations Used"
        : `Generations Used (${usageCount}/${FREE_LIMIT})`,
      value: isPro
        ? Number(stats?.usageCount ?? 0)
        : `${usageCount}/${FREE_LIMIT}`,
      icon: Wand2,
      color: "text-chart-3",
      bg: "bg-chart-3/10",
    },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto" data-ocid="dashboard.page">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-display text-3xl font-700 text-foreground">
              Welcome back, {shortPrincipal} 👋
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's an overview of your seller activity.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isPro ? (
              <Badge className="bg-yellow-400/15 text-yellow-600 border-yellow-400/30 font-display gap-1">
                <Crown className="w-3 h-3" /> Pro Plan
              </Badge>
            ) : (
              <Badge variant="outline" className="font-display gap-1">
                <Sparkles className="w-3 h-3" /> Free Plan
              </Badge>
            )}
          </div>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card
              className="shadow-card border-border hover:shadow-md transition-shadow"
              data-ocid={`dashboard.stat.card.${(i + 1) as 1 | 2 | 3}`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground font-body">
                    {card.label}
                  </p>
                  <div
                    className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}
                  >
                    <card.icon className={`w-4 h-4 ${card.color}`} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton
                    className="h-8 w-16"
                    data-ocid="dashboard.loading_state"
                  />
                ) : (
                  <p className="font-display text-3xl font-700 text-foreground">
                    {card.value}
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Usage bar for free plan */}
      {!isPro && !isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="shadow-card border-border mb-8">
            <CardContent className="pt-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-display font-600 text-sm text-foreground">
                    Monthly Generation Quota
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Free plan: {FREE_LIMIT} AI generations/month
                  </p>
                </div>
                <Badge
                  variant={
                    usageCount >= FREE_LIMIT ? "destructive" : "secondary"
                  }
                >
                  {usageCount}/{FREE_LIMIT} used
                </Badge>
              </div>
              <Progress value={usagePercent} className="h-2" />
              {usageCount >= FREE_LIMIT && (
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-xs text-destructive">
                    Generation limit reached
                  </p>
                  <Link to="/pricing">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs h-7"
                      data-ocid="dashboard.upgrade.button"
                    >
                      Upgrade to Pro <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
      >
        <h2 className="font-display text-lg font-600 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="shadow-card border-border hover:shadow-primary-glow transition-all duration-200 cursor-pointer group">
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Wand2 className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display font-600 text-foreground">
                    AI Listing Generator
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Create optimized product listings
                  </p>
                </div>
                <Link to="/listing">
                  <Button
                    size="sm"
                    data-ocid="dashboard.listing.primary_button"
                  >
                    Start <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card border-border hover:shadow-primary-glow transition-all duration-200 cursor-pointer group">
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-chart-2/10 flex items-center justify-center group-hover:bg-chart-2/20 transition-colors">
                  <TrendingUp className="w-6 h-6 text-chart-2" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display font-600 text-foreground">
                    Profit Calculator
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Calculate net profit & margins
                  </p>
                </div>
                <Link to="/calculator">
                  <Button
                    size="sm"
                    variant="outline"
                    data-ocid="dashboard.calculator.secondary_button"
                  >
                    Open <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* Footer */}
      <footer className="mt-12 pt-6 border-t border-border text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
