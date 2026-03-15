import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  Check,
  Copy,
  Crown,
  Loader2,
  Save,
  Sparkles,
  Wand2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Plan, Platform } from "../backend";
import {
  useCreateListing,
  useIncrementUsage,
  useUserStats,
} from "../hooks/useQueries";

const FREE_LIMIT = 5;

const PLATFORM_TIPS: Record<string, string> = {
  meesho:
    "Focus on affordability & value for money. Meesho buyers are price-sensitive.",
  amazon:
    "Highlight quality & brand trust. Amazon customers expect detailed specs.",
  flipkart:
    "Emphasize deals & offers. Flipkart buyers love discounts and EMI options.",
};

function generateListing(
  productName: string,
  category: string,
  features: string,
  platform: string,
) {
  const platformMap: Record<string, string> = {
    meesho: "Meesho",
    amazon: "Amazon",
    flipkart: "Flipkart",
  };
  const platformName = platformMap[platform] || platform;
  const featureList = features.split("\n").filter(Boolean);
  const topFeatures = featureList.slice(0, 3).join(", ");

  const titleTemplates = [
    `${productName} | Premium ${category} | Best Quality ${topFeatures ? `– ${topFeatures}` : ""} | ${platformName} Exclusive`,
    `✅ ${productName} – Top-Rated ${category} with ${topFeatures || "Premium Features"} | Fast Delivery`,
    `${productName} for ${category} | ${platformName} Seller Certified | ${topFeatures || "High Quality"} Product`,
  ];

  const title =
    titleTemplates[Math.floor(Math.random() * titleTemplates.length)];

  const description = `🌟 Introducing ${productName} — the perfect choice in ${category}!

${featureList.length > 0 ? `✨ Key Features:\n${featureList.map((f) => `• ${f.trim()}`).join("\n")}\n\n` : ""}🛒 Why Buy on ${platformName}?
• Hassle-free returns & easy refund policy
• Fast & reliable delivery nationwide
• Genuine product with quality guarantee
• 24/7 customer support

📦 What's in the Box:
• 1x ${productName}
• User manual (if applicable)
• Warranty card

💡 Perfect for ${category} enthusiasts looking for quality and value. Don't miss this deal — limited stock available!

#${productName.replace(/\s/g, "")} #${category.replace(/\s/g, "")} #${platformName}Deals`;

  const keywords = [
    productName.toLowerCase(),
    category.toLowerCase(),
    platform,
    ...featureList.slice(0, 3).map((f) => f.toLowerCase().split(" ")[0]),
    "buy online",
    "best price",
  ].filter(Boolean);

  return { title, description, keywords };
}

export default function ListingGenerator() {
  const { data: stats, isLoading: statsLoading } = useUserStats();
  const createListing = useCreateListing();
  const incrementUsage = useIncrementUsage();

  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("");
  const [features, setFeatures] = useState("");
  const [platform, setPlatform] = useState<Platform | "">("");
  const [generated, setGenerated] = useState<{
    title: string;
    description: string;
    keywords: string[];
  } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState<"title" | "desc" | null>(null);

  const isPro = stats?.plan === Plan.pro;
  const usageCount = Number(stats?.usageCount ?? 0);
  const isLimitReached = !isPro && usageCount >= FREE_LIMIT;

  async function handleGenerate() {
    if (!productName || !category || !platform) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (isLimitReached) return;

    setIsGenerating(true);
    await new Promise((r) => setTimeout(r, 1200)); // simulate AI
    const result = generateListing(productName, category, features, platform);
    setGenerated(result);

    // Increment usage
    incrementUsage.mutate();
    setIsGenerating(false);
    toast.success("Listing generated successfully!");
  }

  async function handleSave() {
    if (!generated || !platform) return;
    createListing.mutate(
      {
        title: generated.title,
        description: generated.description,
        platform: platform as Platform,
        category,
        keywords: generated.keywords,
      },
      {
        onSuccess: () => toast.success("Listing saved to library!"),
        onError: () => toast.error("Failed to save listing"),
      },
    );
  }

  function handleCopy(type: "title" | "desc") {
    const text = type === "title" ? generated?.title : generated?.description;
    if (text) {
      navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
      toast.success("Copied to clipboard!");
    }
  }

  return (
    <div className="p-8 max-w-5xl mx-auto" data-ocid="listing.page">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Wand2 className="w-5 h-5 text-primary" />
          </div>
          <h1 className="font-display text-3xl font-700">
            AI Listing Generator
          </h1>
        </div>
        <p className="text-muted-foreground">
          Generate optimized product listings for any marketplace platform.
        </p>
      </motion.div>

      {/* Freemium gate */}
      <AnimatePresence>
        {isLimitReached && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6"
          >
            <Card
              className="border-destructive/30 bg-destructive/5"
              data-ocid="listing.error_state"
            >
              <CardContent className="pt-5 pb-5">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-display font-600 text-foreground">
                      Free Plan Limit Reached
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      You've used all {FREE_LIMIT} free generations this month.
                      Upgrade to Pro for unlimited listings.
                    </p>
                  </div>
                  <Link to="/pricing">
                    <Button
                      size="sm"
                      className="shrink-0 gap-1"
                      data-ocid="listing.upgrade.primary_button"
                    >
                      <Crown className="w-3.5 h-3.5" /> Upgrade
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <Card className="shadow-card border-border">
          <CardHeader>
            <CardTitle className="font-display text-lg">
              Product Details
            </CardTitle>
            <CardDescription>
              Fill in the details to generate an optimized listing.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="productName" className="font-body font-500">
                Product Name *
              </Label>
              <Input
                id="productName"
                placeholder="e.g., Wireless Bluetooth Earbuds"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                data-ocid="listing.input"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category" className="font-body font-500">
                Category *
              </Label>
              <Input
                id="category"
                placeholder="e.g., Electronics, Fashion, Home Decor"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                data-ocid="listing.category.input"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="features" className="font-body font-500">
                Key Features
              </Label>
              <Textarea
                id="features"
                placeholder="Enter each feature on a new line:\nBluetooth 5.0\n30hr battery life\nIPX5 water resistant"
                value={features}
                onChange={(e) => setFeatures(e.target.value)}
                rows={5}
                className="resize-none font-body"
                data-ocid="listing.textarea"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="font-body font-500">Target Platform *</Label>
              <Select
                value={platform}
                onValueChange={(v) => setPlatform(v as Platform)}
              >
                <SelectTrigger data-ocid="listing.select">
                  <SelectValue placeholder="Select marketplace" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={Platform.meesho}>🛍️ Meesho</SelectItem>
                  <SelectItem value={Platform.amazon}>📦 Amazon</SelectItem>
                  <SelectItem value={Platform.flipkart}>🏪 Flipkart</SelectItem>
                </SelectContent>
              </Select>
              {platform && (
                <p className="text-xs text-muted-foreground mt-1">
                  💡 {PLATFORM_TIPS[platform]}
                </p>
              )}
            </div>

            {!isPro && !statsLoading && (
              <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                <span>
                  Generations used: {usageCount}/{FREE_LIMIT}
                </span>
                {usageCount >= FREE_LIMIT - 1 && usageCount < FREE_LIMIT && (
                  <span className="text-warning-foreground">⚠️ 1 remaining</span>
                )}
              </div>
            )}

            <Button
              onClick={handleGenerate}
              disabled={
                isGenerating ||
                isLimitReached ||
                !productName ||
                !category ||
                !platform
              }
              className="w-full gap-2 primary-glow"
              data-ocid="listing.submit_button"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Generate Listing
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Preview */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {isGenerating && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card
                  className="shadow-card border-border"
                  data-ocid="listing.loading_state"
                >
                  <CardContent className="pt-6 space-y-3">
                    <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                    <div className="h-4 bg-muted rounded animate-pulse w-full" />
                    <div className="h-4 bg-muted rounded animate-pulse w-5/6" />
                    <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
                    <div className="h-16 bg-muted rounded animate-pulse w-full mt-2" />
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {generated && !isGenerating && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
                data-ocid="listing.success_state"
              >
                <Card className="shadow-card border-primary/20 bg-primary/5">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="font-display text-sm text-primary">
                        Generated Title
                      </CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy("title")}
                        className="h-7 px-2 text-xs"
                        data-ocid="listing.copy.secondary_button"
                      >
                        {copied === "title" ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="font-body text-sm leading-relaxed text-foreground">
                      {generated.title}
                    </p>
                  </CardContent>
                </Card>

                <Card className="shadow-card border-border">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="font-display text-sm">
                        Generated Description
                      </CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy("desc")}
                        className="h-7 px-2 text-xs"
                        data-ocid="listing.copy_desc.secondary_button"
                      >
                        {copied === "desc" ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <pre className="font-body text-xs leading-relaxed text-foreground whitespace-pre-wrap">
                      {generated.description}
                    </pre>
                  </CardContent>
                </Card>

                <div className="flex gap-2">
                  <Button
                    onClick={handleSave}
                    disabled={createListing.isPending}
                    className="flex-1 gap-2"
                    data-ocid="listing.save.primary_button"
                  >
                    {createListing.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" /> Save to Library
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleGenerate}
                    disabled={isLimitReached}
                    className="gap-2"
                    data-ocid="listing.regenerate.secondary_button"
                  >
                    <Wand2 className="w-4 h-4" /> Regenerate
                  </Button>
                </div>
              </motion.div>
            )}

            {!generated && !isGenerating && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Card
                  className="shadow-card border-border border-dashed"
                  data-ocid="listing.empty_state"
                >
                  <CardContent className="py-16 flex flex-col items-center justify-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
                      <Sparkles className="w-7 h-7 text-muted-foreground" />
                    </div>
                    <div className="text-center">
                      <p className="font-display font-600 text-foreground">
                        No listing generated yet
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Fill in the form and click Generate
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
