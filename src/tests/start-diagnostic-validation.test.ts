import { describe, expect, it } from "vitest";

import { startDiagnosticSchema } from "@/lib/validation/start-diagnostic";

const baseInput = {
  companyName: "CodeBit Tecnologia",
  website: "",
  keywords: "consultoria financeira, planejamento tributário, abertura de empresa, contabilidade, assessoria fiscal",
  utmSource: "",
  utmMedium: "",
  utmCampaign: "",
  utmContent: "",
  utmTerm: "",
};

describe("startDiagnosticSchema", () => {
  it("aceita um envio válido sem site", () => {
    const result = startDiagnosticSchema.safeParse(baseInput);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.website).toBeUndefined();
    }
  });

  it.each(["codebit.com.br", "www.codebit.com.br", "https://codebit.com.br"])(
    "aceita o site em formatos diferentes: %s",
    (website) => {
      const result = startDiagnosticSchema.safeParse({ ...baseInput, website });
      expect(result.success).toBe(true);
    },
  );

  it("rejeita um texto que não parece um site", () => {
    const result = startDiagnosticSchema.safeParse({
      ...baseInput,
      website: "não é um site",
    });
    expect(result.success).toBe(false);
  });

  it("rejeita nome de empresa muito curto", () => {
    const result = startDiagnosticSchema.safeParse({ ...baseInput, companyName: "A" });
    expect(result.success).toBe(false);
  });

  it("rejeita nome de empresa ausente", () => {
    const result = startDiagnosticSchema.safeParse({
      ...baseInput,
      companyName: undefined,
    });
    expect(result.success).toBe(false);
  });

  it("não exige nome nem e-mail (versão B) e ignora os que vierem", () => {
    const result = startDiagnosticSchema.safeParse({
      ...baseInput,
      name: "Maria Souza",
      email: "maria@codebit.com.br",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).not.toHaveProperty("name");
      expect(result.data).not.toHaveProperty("email");
    }
  });

  it("ignora um campo de telefone, mesmo se enviado (não faz mais parte do formulário)", () => {
    const result = startDiagnosticSchema.safeParse({ ...baseInput, phone: "(11) 98765-4321" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).not.toHaveProperty("phone");
  });

  it("captura os UTMs quando presentes e os omite quando ausentes", () => {
    const withUtm = startDiagnosticSchema.safeParse({
      ...baseInput,
      utmSource: "google",
      utmMedium: "cpc",
    });

    expect(withUtm.success).toBe(true);
    if (withUtm.success) {
      expect(withUtm.data.utmSource).toBe("google");
      expect(withUtm.data.utmMedium).toBe("cpc");
      expect(withUtm.data.utmCampaign).toBeUndefined();
    }
  });

  it("apara espaços em branco do nome da empresa", () => {
    const result = startDiagnosticSchema.safeParse({
      ...baseInput,
      companyName: "  CodeBit  ",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.companyName).toBe("CodeBit");
    }
  });

  describe("keywords", () => {
    it("aceita palavras-chave separadas por vírgula, aparando espaços", () => {
      const result = startDiagnosticSchema.safeParse({
        ...baseInput,
        keywords: "  contabilidade , planejamento tributário ,abertura de empresa, consultoria, assessoria",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.keywords).toEqual([
          "contabilidade",
          "planejamento tributário",
          "abertura de empresa",
          "consultoria",
          "assessoria",
        ]);
      }
    });

    it("aceita palavras-chave separadas por linha", () => {
      const result = startDiagnosticSchema.safeParse({
        ...baseInput,
        keywords: "contabilidade\nplanejamento tributário\nabertura de empresa\nconsultoria\nassessoria",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.keywords).toHaveLength(5);
      }
    });

    it("remove duplicatas (sem diferenciar maiúsculas/minúsculas)", () => {
      const result = startDiagnosticSchema.safeParse({
        ...baseInput,
        keywords: "Contabilidade, contabilidade, planejamento tributário, abertura de empresa, consultoria, assessoria",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.keywords).toHaveLength(5);
      }
    });

    it("rejeita menos de 5 palavras-chave", () => {
      const result = startDiagnosticSchema.safeParse({
        ...baseInput,
        keywords: "contabilidade, consultoria, abertura de empresa",
      });
      expect(result.success).toBe(false);
    });

    it("rejeita mais de 10 palavras-chave", () => {
      const keywords = Array.from({ length: 11 }, (_, i) => `palavra${i}`).join(", ");
      const result = startDiagnosticSchema.safeParse({ ...baseInput, keywords });
      expect(result.success).toBe(false);
    });

    it("rejeita ausência de palavras-chave", () => {
      const result = startDiagnosticSchema.safeParse({ ...baseInput, keywords: "" });
      expect(result.success).toBe(false);
    });

    it("rejeita uma palavra-chave individual muito longa", () => {
      const longKeyword = "a".repeat(61);
      const result = startDiagnosticSchema.safeParse({
        ...baseInput,
        keywords: `${longKeyword}, contabilidade, consultoria, abertura de empresa, assessoria`,
      });
      expect(result.success).toBe(false);
    });
  });
});
