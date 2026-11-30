import { useQuery } from "@tanstack/react-query";

import { getReviewCounts } from "@/querries/review";

/**
 * Contadores da revisão unificada. A sidebar e a aba usam `total`, que é a
 * quantidade de itens pendentes (a mesma unidade mostrada na fila). Jobs e
 * sugestões aparecem separados no banner da importação.
 */
export function useReviewCounts(userId?: number, provider?: string) {
  const query = useQuery({
    queryKey: ["review", "counts", userId, provider ?? "all"],
    queryFn: () => getReviewCounts(userId!, provider),
    enabled: !!userId,
    refetchInterval: 300_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });

  const counts = query.data;
  return {
    manualReady: counts?.manualJobs ?? 0,
    syncPending: counts?.syncItems ?? 0,
    total: counts?.pending ?? 0,
    counts,
    isLoading: query.isLoading,
  };
}
