import { useMutation } from "@tanstack/react-query"
import { apiPost } from "@/lib/api"

export function useComputeDrift() {
    return useMutation({
        mutationFn: (req: DriftRequest) =>
            apiPost<DriftApiResponse, DriftRequest>("/drift/drift", req),
    })
}