"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { startDiagnosticAction } from "@/server/actions/start-diagnostic-action";
import { initialStartDiagnosticState } from "@/server/actions/start-diagnostic-initial-state";

/**
 * Botão de envio isolado em um componente próprio porque useFormStatus()
 * só enxerga o estado de pending do <form> mais próximo — precisa estar
 * dentro do <form>, não no componente pai que o renderiza.
 */
function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className="promise-cta-button w-full!"
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? "Iniciando seu diagnóstico..." : "Fazer meu diagnóstico gratuito"}
    </button>
  );
}

/**
 * Tela 2 (parte 1) — primeira captura da jornada: empresa, site e
 * palavras-chave do negócio (seção 4 do BRD; na versão B, sem nome e e-mail). Ao enviar,
 * cria company + lead parcial + diagnostic (status "started") e
 * redireciona para a próxima etapa.
 *
 * Usa useActionState (React 19) em vez de gerenciar loading/erro
 * manualmente: o próprio estado da Server Action já cobre "estados de
 * carregamento" e "mensagens de erro compreensíveis" pedidos nesta etapa,
 * e useFormStatus desabilita o botão automaticamente durante o envio —
 * o que impede envio duplicado por duplo clique.
 *
 * Os campos são controlados (useState) de propósito: o React 19 reseta os
 * campos não controlados de um <form action={...}> sempre que a action
 * termina — inclusive quando ela retorna um erro de validação, não só em
 * caso de sucesso. Sem controlar o valor aqui, uma validação que falha
 * (ex.: menos de 5 palavras-chave) apagaria tudo que a pessoa já tinha
 * preenchido nos outros campos.
 */
export function CaptureForm() {
  const [state, formAction] = useActionState(
    startDiagnosticAction,
    initialStartDiagnosticState,
  );
  const searchParams = useSearchParams();

  const [companyName, setCompanyName] = useState("");
  const [website, setWebsite] = useState("");
  const [keywords, setKeywords] = useState("");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex flex-col"
    >
      <Card>
        <CardHeader className="gap-2">
          <CardTitle className="text-xl sm:text-2xl">
            Faça um diagnóstico gratuito
          </CardTitle>
          <CardDescription>
            Identifique possíveis gargalos que estão prejudicando a geração de
            oportunidades e as vendas da sua empresa. Leva poucos minutos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} noValidate className="flex flex-col gap-5">
            {/* UTMs capturados da URL de origem (seção 4 do BRD). Campos
                ocultos: viajam junto com o restante do formulário sem
                aparecer para a pessoa preenchendo. */}
            <input
              type="hidden"
              name="utm_source"
              value={searchParams.get("utm_source") ?? ""}
            />
            <input
              type="hidden"
              name="utm_medium"
              value={searchParams.get("utm_medium") ?? ""}
            />
            <input
              type="hidden"
              name="utm_campaign"
              value={searchParams.get("utm_campaign") ?? ""}
            />
            <input
              type="hidden"
              name="utm_content"
              value={searchParams.get("utm_content") ?? ""}
            />
            <input
              type="hidden"
              name="utm_term"
              value={searchParams.get("utm_term") ?? ""}
            />

            <div className="flex flex-col gap-2">
              <Label htmlFor="companyName">Nome da empresa</Label>
              <Input
                id="companyName"
                name="companyName"
                placeholder="Ex.: CodeBit Tecnologia"
                autoComplete="organization"
                required
                value={companyName}
                onChange={(event) => setCompanyName(event.target.value)}
                aria-invalid={Boolean(state.fieldErrors?.companyName)}
                aria-describedby={
                  state.fieldErrors?.companyName ? "companyName-error" : undefined
                }
              />
              {state.fieldErrors?.companyName ? (
                <p
                  id="companyName-error"
                  role="alert"
                  className="text-destructive text-sm"
                >
                  {state.fieldErrors.companyName}
                </p>
              ) : null}
            </div>

            <div className="border-brand-blue/30 bg-brand-blue/5 flex flex-col gap-2 rounded-md border p-4">
              <Label htmlFor="website" className="text-base font-bold">
                Site da empresa
              </Label>
              <p id="website-importance" className="text-foreground text-sm">
                <strong>Este é o campo mais importante.</strong> Analisamos o seu site
                para identificar automaticamente seus gargalos e preencher boa parte do
                diagnóstico por você. Com o site, o resultado é muito mais preciso.
              </p>
              <Input
                id="website"
                name="website"
                placeholder="suaempresa.com.br"
                autoComplete="url"
                inputMode="url"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
                aria-invalid={Boolean(state.fieldErrors?.website)}
                aria-describedby={
                  state.fieldErrors?.website
                    ? "website-error website-importance"
                    : "website-importance website-hint"
                }
              />
              {state.fieldErrors?.website ? (
                <p id="website-error" role="alert" className="text-destructive text-sm">
                  {state.fieldErrors.website}
                </p>
              ) : (
                <p id="website-hint" className="text-muted-foreground text-xs">
                  Não tem site? Sem problema — você pode continuar sem informar.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="keywords">Palavras-chave do negócio</Label>
              <Textarea
                id="keywords"
                name="keywords"
                placeholder="Ex.: consultoria financeira, planejamento tributário, abertura de empresa..."
                required
                value={keywords}
                onChange={(event) => setKeywords(event.target.value)}
                aria-invalid={Boolean(state.fieldErrors?.keywords)}
                aria-describedby={
                  state.fieldErrors?.keywords ? "keywords-error" : "keywords-hint"
                }
              />
              {state.fieldErrors?.keywords ? (
                <p id="keywords-error" role="alert" className="text-destructive text-sm">
                  {state.fieldErrors.keywords}
                </p>
              ) : (
                <p id="keywords-hint" className="text-muted-foreground text-xs">
                  Liste de 5 a 10 palavras que resumem seu negócio, separadas por vírgula
                  ou uma por linha. Usamos elas para mostrar oportunidades de SEO no seu
                  plano.
                </p>
              )}
            </div>

            {state.formError ? (
              <p role="alert" className="text-destructive text-sm">
                {state.formError}
              </p>
            ) : null}

            {/* Consentimento LGPD implícito (sem checkbox separado): ao
                enviar o formulário, a pessoa concorda com este texto — ver
                LGPD_CONSENT_VERSION em src/server/start-diagnostic.ts. */}
            <p className="text-muted-foreground text-xs">
              Ao continuar, você concorda em receber este diagnóstico e contato comercial
              da Job Content sobre o Plano Comercial Inteligente em 90 Dias™.
              Tratamos seus dados conforme a LGPD.
            </p>

            <SubmitButton />
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
