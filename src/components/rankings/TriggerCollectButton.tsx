"use client";

/**
 * TriggerCollectButton
 *
 * Botón que dispara POST /api/metrics/collect y luego invalida el caché
 * usando revalidateTag('rankings') a través de un Server Action.
 *
 * Solo debería ser visible para administradores. Por ahora es visible
 * para todos — en producción podés protegerlo con middleware de auth.
 */

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { RefreshCw, CheckCircle, XCircle } from "lucide-react";
import { revalidateRankingsAction } from "@/app/actions";

type Status = "idle" | "loading" | "success" | "error";

export function TriggerCollectButton() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string>("");

  async function handleCollect() {
    setStatus("loading");
    setMessage("");
    try {
      const result = await revalidateRankingsAction();
      setStatus("success");
      setMessage(`${result.saved} canales guardados, ${result.failed} fallidos`);
      setTimeout(() => setStatus("idle"), 4000);
    } catch (err: any) {
      setStatus("error");
      setMessage(err.message ?? "Error desconocido");
      setTimeout(() => setStatus("idle"), 4000);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      {/* <Button
        variant="secondary"
        size="sm"
        loading={status === "loading"}
        onClick={handleCollect}
        aria-label="Recolectar métricas ahora"
        title="Dispara POST /api/metrics/collect y revalida el caché"
      >
        <RefreshCw size={13} />
        Recolectar ahora
      </Button> */}

      {status === "success" && (
        <div className="flex items-center gap-1.5 text-xs text-emerald-400 animate-fade-in">
          <CheckCircle size={12} />
          {message}
        </div>
      )}
      {status === "error" && (
        <div className="flex items-center gap-1.5 text-xs text-red-400 animate-fade-in">
          <XCircle size={12} />
          {message}
        </div>
      )}
    </div>
  );
}
