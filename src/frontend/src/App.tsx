import { Toaster } from "@/components/ui/sonner";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { createRootRoute, createRoute } from "@tanstack/react-router";
import Layout from "./components/Layout";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import ListingGenerator from "./pages/ListingGenerator";
import Pricing from "./pages/Pricing";
import ProfitCalculator from "./pages/ProfitCalculator";
import SavedLibrary from "./pages/SavedLibrary";

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { identity, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm font-body">
            Loading SellerPilot AI...
          </p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return <AuthPage />;
  }

  return <>{children}</>;
}

const rootRoute = createRootRoute({
  component: () => {
    return (
      <AuthGuard>
        <Layout />
      </AuthGuard>
    );
  },
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Dashboard,
});

const listingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/listing",
  component: ListingGenerator,
});

const calculatorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/calculator",
  component: ProfitCalculator,
});

const libraryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/library",
  component: SavedLibrary,
});

const pricingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pricing",
  component: Pricing,
});

const routeTree = rootRoute.addChildren([
  dashboardRoute,
  listingRoute,
  calculatorRoute,
  libraryRoute,
  pricingRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster richColors position="top-right" />
    </>
  );
}
