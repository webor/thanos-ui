import { useQuery } from "@tanstack/react-query"
import { apiGet } from "@/lib/api"

export function useRmPortfolios(rmId: string | undefined) {
    return useQuery({
        queryKey: ["rm-portfolios", rmId],
        enabled: !!rmId, // don't run until rmId exists
        queryFn: () => apiGet<PortfolioResponse[]>(`/api/v1/portfolio/rm/${rmId}`),
        staleTime: 30_000,
    })
}