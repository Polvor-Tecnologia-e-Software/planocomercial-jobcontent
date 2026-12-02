"use server";

import { after } from "next/server";

import { phoneSchema } from "@/lib/validation/phone";
import { saveLeadPhone } from "@/server/save-lead-phone";
import { sendRdStationCaptureConversion } from "@/server/send-rd-station-conversion";

export type SaveLeadPhoneActionResult = { ok: true } | { ok: false; fieldError?: string; formError?: string };

/**
 * Server Action da etapa de telefone (phone-gate.tsx). Valida, grava e dispara
 * a conversão de captura na RD (fora do caminho da resposta) —
 * a geração do plano é disparada pelo cliente logo depois, reaproveitando
 * generateCommercialPlanAction, para manter cada action com uma só
 * responsabilidade.
 */
export async function saveLeadPhoneAction(diagnosticId: string, phone: string): Promise<SaveLeadPhoneActionResult> {
  const parsed = phoneSchema.safeParse(typeof phone === "string" ? phone : "");
  if (!parsed.success) {
    return { ok: false, fieldError: parsed.error.issues[0]?.message ?? "Telefone inválido." };
  }

  try {
    const result = await saveLeadPhone(diagnosticId, parsed.data);
    if (result.status !== "saved") {
      return { ok: false, formError: "Não encontramos este diagnóstico." };
    }

    // Conversão "captura" na RD (versão B): é aqui que o lead passa a ser
    // identificável (telefone). Depois da resposta (after), para nunca
    // atrasar o fluxo nem quebrá-lo se a RD falhar.
    after(async () => {
      try {
        await sendRdStationCaptureConversion(diagnosticId);
      } catch (error) {
        console.error(
          "[save-lead-phone-action] Falha inesperada ao enviar conversão de captura à RD:",
          error instanceof Error ? error.message : error,
        );
      }
    });

    return { ok: true };
  } catch (error) {
    console.error(
      "[save-lead-phone-action] Falha ao salvar telefone:",
      error instanceof Error ? error.message : error,
    );
    return { ok: false, formError: "Não conseguimos salvar seu telefone agora. Tente novamente em instantes." };
  }
}
