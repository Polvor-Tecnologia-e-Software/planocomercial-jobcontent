/** Nome usado quando a pessoa não informa o site (e, portanto, não há de onde derivar um nome). */
export const FALLBACK_COMPANY_NAME = "Sua empresa";

/**
 * Nome provisório da empresa, derivado do site — a versão B não pergunta
 * o nome da empresa no formulário, mas companies.company_name é
 * obrigatório e o nome aparece na tela de resultado, no PDF e na RD.
 *
 * "https://www.minha-empresa.com.br/contato" -> "Minha Empresa". Pega só o
 * primeiro rótulo do domínio (sem "www."), troca hífen/underscore por
 * espaço e põe cada palavra em maiúscula inicial. Sem site, ou com um
 * domínio sem rótulo aproveitável (ex.: IDN em punycode), usa
 * FALLBACK_COMPANY_NAME.
 */
export function deriveCompanyName(website: string | undefined | null): string {
  const trimmed = website?.trim();
  if (!trimmed) return FALLBACK_COMPANY_NAME;

  const withProtocol = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let hostname: string;
  try {
    hostname = new URL(withProtocol).hostname;
  } catch {
    return FALLBACK_COMPANY_NAME;
  }

  const label = hostname.replace(/^www\./i, "").split(".")[0] ?? "";
  if (label === "" || label.startsWith("xn--")) return FALLBACK_COMPANY_NAME;

  const words = label
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());

  return words.length > 0 ? words.join(" ") : FALLBACK_COMPANY_NAME;
}
