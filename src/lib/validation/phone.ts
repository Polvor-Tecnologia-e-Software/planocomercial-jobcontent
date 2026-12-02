import { z } from "zod";

/**
 * Número nacional brasileiro, só dígitos (sem +55): DDD de 2 dígitos (11–99,
 * nenhum começa nem termina em 0) + 8 dígitos (fixo, não começa com 0 ou 1)
 * ou 9 dígitos (celular, começa com 9). É o que garante que o telefone vire
 * um E.164 aceito pela RD (+55DDDNÚMERO) — ver toRdPhone em
 * src/lib/rd-station/payload.ts.
 */
export function isBrazilianNationalNumber(digits: string): boolean {
  return /^[1-9][1-9](?:9\d{8}|[2-9]\d{7})$/.test(digits);
}

/**
 * Telefone brasileiro (obrigatório na etapa que libera o diagnóstico — ver
 * src/components/result/phone-gate.tsx). Tolerante a máscara: remove tudo
 * que não é número e confere DDD válido + 10 (fixo) ou 11 (celular) dígitos.
 * A máscara é aplicada no cliente por formatBrazilianPhone.
 */
export const phoneSchema = z
  .string()
  .trim()
  .min(1, "Informe seu telefone com DDD.")
  .max(20, "Esse telefone está muito longo.")
  .refine(
    (value) => isBrazilianNationalNumber(value.replace(/\D/g, "")),
    "Informe um telefone válido com DDD (ex.: (11) 98765-4321).",
  );

/**
 * Máscara progressiva enquanto a pessoa digita: (XX) XXXX-XXXX (fixo) ou
 * (XX) XXXXX-XXXX (celular). Sempre reextrai os dígitos do valor atual, o
 * que funciona tanto para digitar quanto para apagar.
 */
export function formatBrazilianPhone(rawValue: string): string {
  const digits = rawValue.replace(/\D/g, "").slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}
