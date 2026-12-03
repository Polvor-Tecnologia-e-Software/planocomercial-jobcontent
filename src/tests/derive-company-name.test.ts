import { describe, expect, it } from "vitest";

import { deriveCompanyName, FALLBACK_COMPANY_NAME } from "@/lib/derive-company-name";

describe("deriveCompanyName", () => {
  it.each([
    ["codebit.com.br", "Codebit"],
    ["https://www.minha-empresa.com.br/contato", "Minha Empresa"],
    ["WWW.Loja_Do_Joao.com", "Loja Do Joao"],
    ["  http://acme.io  ", "Acme"],
  ])("deriva o nome de %s -> %s", (website, expected) => {
    expect(deriveCompanyName(website)).toBe(expected);
  });

  it.each([undefined, null, "", "   "])("usa o nome padrão sem site (%s)", (website) => {
    expect(deriveCompanyName(website)).toBe(FALLBACK_COMPANY_NAME);
  });

  it("usa o nome padrão para domínio em punycode ou inválido", () => {
    expect(deriveCompanyName("xn--caf-dma.com.br")).toBe(FALLBACK_COMPANY_NAME);
    expect(deriveCompanyName("http://")).toBe(FALLBACK_COMPANY_NAME);
  });
});
