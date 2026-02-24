import { useQuery } from "@tanstack/react-query"
import { apiGet } from "@/lib/api"

export function useLatestPriceFrame(pollMs = 5000) {
    return useQuery({
        queryKey: ["market", "latest"],
        queryFn: () => apiGet<PriceFrameResponse>("/market/market/latest"),
        refetchInterval: pollMs,
        refetchIntervalInBackground: true,
        staleTime: Math.min(2000, pollMs),
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    })
}