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
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  Calculator,
  Loader2,
  Save,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Platform } from "../backend";
import { useSaveCalculation } from "../hooks/useQueries";

const PLATFORM_FEES: Record<Platform, number> = {
  [Platform.meesho]: 0.15,
  [Platform.amazon]: 0.12,
  [Platform.flipkart]: 0.1,
};

const PLATFORM_LABELS: Record<Platform, string> = {
  [Platform.meesho]: "🛍️ Meesho (15%)",
  [Platform.amazon]: "📦 Amazon (12%)",
  [Platform.flipkart]: "🏪 Flipkart (10%)",
};

export default function ProfitCalculator() {
  const saveCalc = useSaveCalculation();

  const [productName, setProductName] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [platform, setPlatform] = useState<Platform | "">("");
  const [shippingCost, setShippingCost] = useState("");

  const calculation = useMemo(() => {
    const cost = Number.parseFloat(costPrice) || 0;
    const sell = Number.parseFloat(sellingPrice) || 0;
    const ship = Number.parseFloat(shippingCost) || 0;
    const feeRate = platform ? PLATFORM_FEES[platform as Platform] : 0;

    const platformFeeAmt = sell * feeRate;
    const netProfit = sell - cost - ship - platformFeeAmt;
    const profitMargin = sell > 0 ? (netProfit / sell) * 100 : 0;

    return { platformFeeAmt, netProfit, profitMargin, feeRate };
  }, [costPrice, sellingPrice, shippingCost, platform]);

  const isValid = productName && costPrice && sellingPrice && platform;
  const isProfitable = calculation.netProfit > 0;

  async function handleSave() {
    if (!isValid) return;
    saveCalc.mutate(
      {
        productName,
        costPrice: Number.parseFloat(costPrice),
        sellingPrice: Number.parseFloat(sellingPrice),
        platformFee: calculation.platformFeeAmt,
        shippingCost: Number.parseFloat(shippingCost) || 0,
        netProfit: calculation.netProfit,
        platform: platform as Platform,
      },
      {
        onSuccess: () => toast.success("Calculation saved!"),
        onError: () => toast.error("Failed to save calculation"),
      },
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto" data-ocid="calculator.page">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-xl bg-chart-2/15 flex items-center justify-center">
            <Calculator className="w-5 h-5 text-chart-2" />
          </div>
          <h1 className="font-display text-3xl font-700">Profit Calculator</h1>
        </div>
        <p className="text-muted-foreground">
          Calculate your real profit after platform fees and shipping costs.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <Card className="shadow-card border-border">
          <CardHeader>
            <CardTitle className="font-display text-lg">
              Product Details
            </CardTitle>
            <CardDescription>Enter your pricing details below.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="prodName" className="font-body font-500">
                Product Name *
              </Label>
              <Input
                id="prodName"
                placeholder="e.g., Cotton Kurti Set"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                data-ocid="calculator.input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="costPrice" className="font-body font-500">
                  Cost Price (₹) *
                </Label>
                <Input
                  id="costPrice"
                  type="number"
                  placeholder="250"
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  data-ocid="calculator.cost.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sellPrice" className="font-body font-500">
                  Selling Price (₹) *
                </Label>
                <Input
                  id="sellPrice"
                  type="number"
                  placeholder="599"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  data-ocid="calculator.sell.input"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="shipping" className="font-body font-500">
                Shipping Cost (₹)
              </Label>
              <Input
                id="shipping"
                type="number"
                placeholder="0"
                value={shippingCost}
                onChange={(e) => setShippingCost(e.target.value)}
                data-ocid="calculator.shipping.input"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="font-body font-500">Platform *</Label>
              <Select
                value={platform}
                onValueChange={(v) => setPlatform(v as Platform)}
              >
                <SelectTrigger data-ocid="calculator.select">
                  <SelectValue placeholder="Select marketplace" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={Platform.meesho}>
                    {PLATFORM_LABELS[Platform.meesho]}
                  </SelectItem>
                  <SelectItem value={Platform.amazon}>
                    {PLATFORM_LABELS[Platform.amazon]}
                  </SelectItem>
                  <SelectItem value={Platform.flipkart}>
                    {PLATFORM_LABELS[Platform.flipkart]}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleSave}
              disabled={!isValid || saveCalc.isPending}
              className="w-full gap-2"
              variant="outline"
              data-ocid="calculator.save.submit_button"
            >
              {saveCalc.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Calculation
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="space-y-4">
          <motion.div
            animate={{ opacity: isValid ? 1 : 0.5 }}
            transition={{ duration: 0.2 }}
          >
            <Card
              className={cn(
                "shadow-card border-border",
                isValid && isProfitable && "border-success/30",
                isValid && !isProfitable && "border-destructive/30",
              )}
              data-ocid="calculator.result.card"
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="font-display text-lg">
                    Profit Breakdown
                  </CardTitle>
                  {isValid && (
                    <div
                      className={cn(
                        "flex items-center gap-1.5 text-sm font-display font-600",
                        isProfitable ? "text-success" : "text-destructive",
                      )}
                    >
                      {isProfitable ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      {isProfitable ? "Profitable" : "Loss"}
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Input summary */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Selling Price</span>
                    <span className="font-body font-500">
                      ₹{Number.parseFloat(sellingPrice || "0").toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Cost Price</span>
                    <span className="font-body font-500">
                      - ₹{Number.parseFloat(costPrice || "0").toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping Cost</span>
                    <span className="font-body font-500">
                      - ₹{Number.parseFloat(shippingCost || "0").toFixed(2)}
                    </span>
                  </div>
                  {platform && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Platform Fee (
                        {(PLATFORM_FEES[platform as Platform] * 100).toFixed(0)}
                        %)
                      </span>
                      <span className="font-body font-500 text-destructive">
                        - ₹{calculation.platformFeeAmt.toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-muted">
                    <p className="text-xs text-muted-foreground mb-1">
                      Net Profit
                    </p>
                    <p
                      className={cn(
                        "font-display text-2xl font-700",
                        isProfitable ? "text-success" : "text-destructive",
                      )}
                    >
                      ₹{calculation.netProfit.toFixed(2)}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-muted">
                    <p className="text-xs text-muted-foreground mb-1">
                      Profit Margin
                    </p>
                    <p
                      className={cn(
                        "font-display text-2xl font-700",
                        calculation.profitMargin > 0
                          ? "text-success"
                          : "text-destructive",
                      )}
                    >
                      {calculation.profitMargin.toFixed(1)}%
                    </p>
                  </div>
                </div>

                {isValid && calculation.netProfit < 0 && (
                  <div
                    className="flex items-start gap-2 p-3 rounded-lg bg-destructive/5 border border-destructive/20"
                    data-ocid="calculator.error_state"
                  >
                    <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                    <p className="text-xs text-destructive">
                      You're selling at a loss! Consider increasing the selling
                      price or reducing costs.
                    </p>
                  </div>
                )}

                {!isValid && (
                  <div
                    className="text-center py-4"
                    data-ocid="calculator.empty_state"
                  >
                    <p className="text-sm text-muted-foreground">
                      Fill in the form to see your profit breakdown
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Platform fee info */}
          <Card className="shadow-card border-border">
            <CardContent className="pt-5 pb-5">
              <p className="font-display font-600 text-sm mb-3">
                Platform Commission Rates
              </p>
              <div className="space-y-2">
                {Object.entries(PLATFORM_LABELS).map(([p, label]) => (
                  <div
                    key={p}
                    className={cn(
                      "flex items-center justify-between text-sm px-3 py-2 rounded-lg",
                      platform === p
                        ? "bg-primary/10 border border-primary/20"
                        : "bg-muted",
                    )}
                  >
                    <span>{label.split(" (")[0]}</span>
                    <span className="font-body font-600">
                      {(PLATFORM_FEES[p as Platform] * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
