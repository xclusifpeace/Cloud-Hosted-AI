import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useDashboardStats(stationId?: number) {
  const queryKey = [api.dashboard.stats.path, stationId];
  return useQuery({
    queryKey,
    queryFn: async () => {
      const url = stationId 
        ? `${api.dashboard.stats.path}?stationId=${stationId}`
        : api.dashboard.stats.path;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch dashboard stats");
      return api.dashboard.stats.responses[200].parse(await res.json());
    },
  });
}
