import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plan, Platform } from "../backend";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useUserStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getUserStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserListings() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["userListings"],
    queryFn: async () => {
      if (!actor || !identity) return [];
      const principal = identity.getPrincipal();
      return actor.getUserListings(principal);
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useUserCalculations() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["userCalculations"],
    queryFn: async () => {
      if (!actor || !identity) return [];
      const principal = identity.getPrincipal();
      return actor.getUserCalculations(principal);
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useCreateListing() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      title: string;
      description: string;
      platform: Platform;
      category: string;
      keywords: string[];
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createListing(
        params.title,
        params.description,
        params.platform,
        params.category,
        params.keywords,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userListings"] });
      qc.invalidateQueries({ queryKey: ["userStats"] });
    },
  });
}

export function useDeleteListing() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteListing(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userListings"] });
      qc.invalidateQueries({ queryKey: ["userStats"] });
    },
  });
}

export function useSaveCalculation() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      productName: string;
      costPrice: number;
      sellingPrice: number;
      platformFee: number;
      shippingCost: number;
      netProfit: number;
      platform: Platform;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveCalculation(
        params.productName,
        params.costPrice,
        params.sellingPrice,
        params.platformFee,
        params.shippingCost,
        params.netProfit,
        params.platform,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userCalculations"] });
      qc.invalidateQueries({ queryKey: ["userStats"] });
    },
  });
}

export function useIncrementUsage() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.incrementUsage();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userStats"] });
    },
  });
}

export function useUpgradeToPro() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.upgradeToPro();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userStats"] });
    },
  });
}

export { Plan, Platform };
