import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { BookMarked, Calendar, Tag, Trash2, Wand2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Platform } from "../backend";
import { useDeleteListing, useUserListings } from "../hooks/useQueries";

const PLATFORM_COLORS: Record<Platform, string> = {
  [Platform.meesho]: "bg-pink-100 text-pink-700 border-pink-200",
  [Platform.amazon]: "bg-orange-100 text-orange-700 border-orange-200",
  [Platform.flipkart]: "bg-blue-100 text-blue-700 border-blue-200",
};

const PLATFORM_EMOJI: Record<Platform, string> = {
  [Platform.meesho]: "🛍️",
  [Platform.amazon]: "📦",
  [Platform.flipkart]: "🏪",
};

function formatDate(ns: bigint) {
  const ms = Number(ns) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function SavedLibrary() {
  const { data: listings, isLoading } = useUserListings();
  const deleteListing = useDeleteListing();

  function handleDelete(id: bigint) {
    deleteListing.mutate(id, {
      onSuccess: () => toast.success("Listing deleted"),
      onError: () => toast.error("Failed to delete listing"),
    });
  }

  return (
    <div className="p-8 max-w-5xl mx-auto" data-ocid="library.page">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-chart-3/15 flex items-center justify-center">
              <BookMarked className="w-5 h-5 text-chart-3" />
            </div>
            <div>
              <h1 className="font-display text-3xl font-700">Saved Library</h1>
              <p className="text-muted-foreground text-sm">
                {listings
                  ? `${listings.length} saved listing${listings.length !== 1 ? "s" : ""}`
                  : "Your saved product listings"}
              </p>
            </div>
          </div>
          <Link to="/listing">
            <Button
              size="sm"
              className="gap-2"
              data-ocid="library.create.primary_button"
            >
              <Wand2 className="w-4 h-4" /> New Listing
            </Button>
          </Link>
        </div>
      </motion.div>

      {isLoading && (
        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
          data-ocid="library.loading_state"
        >
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="shadow-card border-border">
              <CardContent className="pt-5 space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/4" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-3 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && listings?.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          data-ocid="library.empty_state"
        >
          <Card className="shadow-card border-border border-dashed">
            <CardContent className="py-20 flex flex-col items-center justify-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
                <BookMarked className="w-8 h-8 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="font-display font-600 text-lg text-foreground">
                  No saved listings yet
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Generate and save product listings to see them here.
                </p>
              </div>
              <Link to="/listing">
                <Button
                  className="gap-2"
                  data-ocid="library.goto_listing.primary_button"
                >
                  <Wand2 className="w-4 h-4" /> Create Your First Listing
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <AnimatePresence>
        {!isLoading && listings && listings.length > 0 && (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {listings.map((listing, i) => (
              <motion.div
                key={listing.id.toString()}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ delay: i * 0.05 }}
                data-ocid={`library.item.${Math.min(i + 1, 9) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}`}
              >
                <Card className="shadow-card border-border hover:shadow-md transition-shadow h-full">
                  <CardContent className="pt-5 pb-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <h3
                          className="font-display font-600 text-sm text-foreground truncate"
                          title={listing.title}
                        >
                          {listing.title}
                        </h3>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                            data-ocid={`library.delete_button.${Math.min(i + 1, 9) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent data-ocid="library.dialog">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="font-display">
                              Delete Listing?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete this listing from
                              your library. This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel data-ocid="library.cancel_button">
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(listing.id)}
                              className="bg-destructive hover:bg-destructive/90"
                              data-ocid="library.confirm_button"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <Badge
                        variant="outline"
                        className={`text-xs ${PLATFORM_COLORS[listing.platform]}`}
                      >
                        {PLATFORM_EMOJI[listing.platform]}{" "}
                        {listing.platform.charAt(0).toUpperCase() +
                          listing.platform.slice(1)}
                      </Badge>
                      {listing.category && (
                        <Badge variant="secondary" className="text-xs gap-1">
                          <Tag className="w-2.5 h-2.5" />
                          {listing.category}
                        </Badge>
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                      {listing.description}
                    </p>

                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDate(listing.createdAt)}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
