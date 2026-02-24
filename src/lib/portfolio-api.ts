import { apiGet } from "@/lib/api"

export function getPortfolioById(portfolioId: number) {
    return apiGet<PortfolioResponse>(`/api/v1/portfolio/${portfolioId}`)
}