import { useMutation } from "@tanstack/react-query"
import { apiPost } from "@/lib/api"

export function useStartRebalance() {
    return useMutation({
        mutationFn: (req: RebalanceStartRequest) =>
            apiPost<RebalanceStartResponse, RebalanceStartRequest>(
                "/rebalance/api/v1/rebalance/start",
                req
            ),
    })
}