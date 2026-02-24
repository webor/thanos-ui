import { useQuery } from "@tanstack/react-query"
import { getPortfolioById } from "@/lib/portfolio-api"

export function usePortfolioDetail(portfolioId: number | undefined) {
    return useQuery<PortfolioResponse>({
        queryKey: ["portfolio", portfolioId],
        enabled: Number.isFinite(portfolioId),
        queryFn: () => getPortfolioById(portfolioId!),
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false,
    })
}