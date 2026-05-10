"use server";

/**
 * app/actions.ts — Server Actions
 *
 * Estas funciones corren en el servidor. No importa que el componente
 * que las llame sea client-side; Next.js las serializa como RPC.
 *
 * revalidateRankingsAction:
 *  1. Dispara POST /api/metrics/collect al backend
 *  2. Invalida el caché de rankings con revalidateTag
 *  → El próximo request al usuario mostrará datos frescos
 */

import { revalidateTag } from "next/cache";
import { triggerMetricsCollection } from "@/lib/api";

export async function revalidateRankingsAction(): Promise<{
  saved: number;
  failed: number;
}> {
  // 1. Trigger collection en el backend
  const result = await triggerMetricsCollection();

  // 2. Invalidar caché de todos los períodos
  revalidateTag("rankings");
  revalidateTag("rankings-daily");
  revalidateTag("rankings-weekly");
  revalidateTag("rankings-monthly");
  revalidateTag("history");

  return result;
}
