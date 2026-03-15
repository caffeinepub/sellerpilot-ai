import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, ShieldCheck, Sparkles, TrendingUp, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function AuthPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  const features = [
    {
      icon: Zap,
      title: "AI Listing Generator",
      desc: "Create optimized product listings for Meesho, Amazon & Flipkart",
    },
    {
      icon: TrendingUp,
      title: "Profit Calculator",
      desc: "Calculate real profits after platform fees & shipping",
    },
    {
      icon: ShieldCheck,
      title: "Saved Library",
      desc: "Store and manage all your product listings in one place",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-accent/20 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 sidebar-gradient p-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center primary-glow">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-sidebar-foreground font-display font-700 text-xl">
              SellerPilot AI
            </h1>
            <p className="text-sidebar-foreground/50 text-sm">
              Marketplace Seller Platform
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-sidebar-foreground font-display text-3xl font-700 leading-tight mb-3">
              Supercharge your
              <br />
              <span className="text-primary">marketplace sales</span>
            </h2>
            <p className="text-sidebar-foreground/60 text-base">
              AI-powered tools for Meesho, Amazon, and Flipkart sellers.
              Generate listings, track profits, and grow faster.
            </p>
          </motion.div>

          <div className="space-y-4">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-start gap-3 p-4 rounded-xl bg-sidebar-accent"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center shrink-0">
                  <f.icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sidebar-foreground font-display font-600 text-sm">
                    {f.title}
                  </p>
                  <p className="text-sidebar-foreground/55 text-xs mt-0.5">
                    {f.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <p className="text-sidebar-foreground/30 text-xs">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-sidebar-foreground/60"
          >
            caffeine.ai
          </a>
        </p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8 lg:hidden">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center primary-glow mx-auto mb-3">
              <Sparkles className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="font-display text-2xl font-700">SellerPilot AI</h1>
          </div>

          <Card className="shadow-card border-border">
            <CardHeader className="text-center pb-4">
              <CardTitle className="font-display text-2xl">
                Welcome Back
              </CardTitle>
              <CardDescription className="text-base">
                Sign in to your seller dashboard and start optimizing your
                listings.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={login}
                disabled={isLoggingIn}
                data-ocid="auth.submit_button"
                className="w-full h-12 text-base font-display font-600 primary-glow"
                size="lg"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />{" "}
                    Connecting...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5 mr-2" /> Sign In with
                    Internet Identity
                  </>
                )}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-card px-3 text-muted-foreground">
                    Secure & Decentralized
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                {["No Password", "No Email", "No Data Sold"].map((t) => (
                  <div key={t} className="p-2.5 rounded-lg bg-muted">
                    <p className="text-xs text-muted-foreground font-body">
                      {t}
                    </p>
                  </div>
                ))}
              </div>

              <p className="text-center text-xs text-muted-foreground">
                New to Internet Identity?{" "}
                <a
                  href="https://identity.ic0.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline font-medium"
                >
                  Create an identity →
                </a>
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
