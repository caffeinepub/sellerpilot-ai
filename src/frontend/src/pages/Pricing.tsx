import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Check, Crown, Loader2, Sparkles, Zap } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Plan } from "../backend";
import { useUpgradeToPro, useUserStats } from "../hooks/useQueries";

const FREE_FEATURES = [
  "5 AI-generated listings per month",
  "Profit calculator (unlimited)",
  "Save up to 10 listings",
  "Meesho, Amazon & Flipkart support",
  "Basic email support",
];

const PRO_FEATURES = [
  "Unlimited AI listing generations",
  "Profit calculator (unlimited)",
  "Unlimited saved listings",
  "Meesho, Amazon & Flipkart support",
  "Priority customer support",
  "Bulk listing generation",
  "Advanced keyword optimization",
  "Export listings to CSV",
];

export default function Pricing() {
  const { data: stats, isLoading } = useUserStats();
  const upgradeToPro = useUpgradeToPro();

  const isPro = stats?.plan === Plan.pro;

  function handleUpgrade() {
    upgradeToPro.mutate(undefined, {
      onSuccess: () =>
        toast.success("🎉 Welcome to Pro! Enjoy unlimited access."),
      onError: () => toast.error("Upgrade failed. Please try again."),
    });
  }

  return (
    <div className="p-8 max-w-4xl mx-auto" data-ocid="pricing.page">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="w-10 h-10 rounded-xl bg-yellow-400/15 flex items-center justify-center mx-auto mb-3">
          <Zap className="w-5 h-5 text-yellow-500" />
        </div>
        <h1 className="font-display text-4xl font-700 mb-2">
          Simple, Transparent Pricing
        </h1>
        <p className="text-muted-foreground text-lg">
          Start free, upgrade when you're ready to scale your marketplace
          business.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Free Plan */}
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card
            className={cn(
              "shadow-card border-border h-full flex flex-col relative overflow-hidden",
              !isPro && "ring-2 ring-primary/30",
            )}
            data-ocid="pricing.free.card"
          >
            {!isPro && (
              <div className="absolute top-4 right-4">
                <Badge className="bg-primary text-primary-foreground font-display">
                  Current Plan
                </Badge>
              </div>
            )}
            <CardHeader className="pb-4">
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center mb-3">
                <Sparkles className="w-5 h-5 text-muted-foreground" />
              </div>
              <CardTitle className="font-display text-xl">Free</CardTitle>
              <CardDescription>Perfect for getting started</CardDescription>
              <div className="mt-3">
                <span className="font-display text-4xl font-700">₹0</span>
                <span className="text-muted-foreground text-sm">/month</span>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <ul className="space-y-3 flex-1">
                {FREE_FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <Check className="w-4 h-4 text-success shrink-0 mt-0.5" />
                    <span className="text-foreground">{f}</span>
                  </li>
                ))}
              </ul>
              <Separator className="my-5" />
              <Button
                variant="outline"
                className="w-full"
                disabled
                data-ocid="pricing.free.button"
              >
                {isPro ? "Downgrade" : "Current Plan"}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Pro Plan */}
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Card
            className={cn(
              "shadow-card h-full flex flex-col relative overflow-hidden",
              "border-primary/40 bg-gradient-to-b from-primary/5 to-transparent",
              isPro && "ring-2 ring-yellow-400/50",
            )}
            data-ocid="pricing.pro.card"
          >
            {isPro && (
              <div className="absolute top-4 right-4">
                <Badge className="bg-yellow-400 text-yellow-900 font-display gap-1">
                  <Crown className="w-3 h-3" /> Current Plan
                </Badge>
              </div>
            )}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary via-primary/80 to-chart-2" />
            <CardHeader className="pb-4">
              <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center mb-3">
                <Crown className="w-5 h-5 text-primary" />
              </div>
              <CardTitle className="font-display text-xl">Pro</CardTitle>
              <CardDescription>For serious marketplace sellers</CardDescription>
              <div className="mt-3">
                <span className="font-display text-4xl font-700">₹999</span>
                <span className="text-muted-foreground text-sm">/month</span>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <ul className="space-y-3 flex-1">
                {PRO_FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span className="text-foreground">{f}</span>
                  </li>
                ))}
              </ul>
              <Separator className="my-5" />
              {isPro ? (
                <Button
                  className="w-full gap-2 primary-glow"
                  disabled
                  data-ocid="pricing.pro.button"
                >
                  <Crown className="w-4 h-4" /> You're on Pro!
                </Button>
              ) : (
                <Button
                  onClick={handleUpgrade}
                  disabled={upgradeToPro.isPending || isLoading}
                  className="w-full gap-2 primary-glow"
                  data-ocid="pricing.upgrade.primary_button"
                >
                  {upgradeToPro.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Upgrading...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" /> Upgrade to Pro
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* FAQ or note */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-10 text-center"
      >
        <p className="text-sm text-muted-foreground">
          All prices are in Indian Rupees (INR). Plans renew monthly. Cancel
          anytime.
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          Questions? Contact us at{" "}
          <a
            href="mailto:support@sellerpilot.ai"
            className="text-primary hover:underline"
          >
            support@sellerpilot.ai
          </a>
        </p>
      </motion.div>

      <footer className="mt-10 pt-6 border-t border-border text-center">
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
