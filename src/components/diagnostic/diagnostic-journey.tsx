import { Suspense } from "react";

import { TrackJourneyStep } from "@/components/analytics/track-journey-step";
import { CaptureForm } from "@/components/diagnostic/capture-form";
import { IcebergIllustration } from "@/components/diagnostic/iceberg-illustration";
import { Logo } from "@/components/layout/logo";
import { SiteFooter } from "@/components/layout/site-footer";

/**
 * Versão B da jornada: não existe mais a landing de promessa — o quiz
 * começa direto nesta tela, que junta o hero (headline + iceberg) com o
 * formulário de captura ao lado. Sem SiteHeader/barra de progresso aqui
 * de propósito: a logo (um pouco maior) já fica dentro do hero. Ao enviar,
 * a Server Action redireciona para /diagnostico/[id].
 *
 * Layout: no desktop, headline + iceberg na coluna da esquerda e o
 * formulário na da direita; no celular, a ordem é headline → formulário →
 * iceberg, para o formulário aparecer sem precisar rolar muito.
 * Fonte Montserrat escopada pela classe "promise-screen" (globals.css).
 */
export function DiagnosticJourney() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <TrackJourneyStep step="form" />
      <main className="promise-screen flex flex-1 flex-col">
        <section className="bg-gradient-promise-hero relative flex-1 overflow-hidden text-white">
          <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-16">
            <div className="py-5">
              <Logo variant="light" size="md" />
            </div>

            <div className="grid grid-cols-1 gap-x-12 gap-y-8 pt-4 pb-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:pb-16">
              <h1
                className="promise-reveal max-w-[640px] text-[28px] leading-[1.15] font-extrabold tracking-tight sm:text-[44px] lg:col-start-1 lg:row-start-1 lg:self-end"
                data-delay="1"
              >
                Os leads diminuíram? Descubra o que está acontecendo.
              </h1>

              <div
                className="promise-reveal lg:col-start-2 lg:row-span-2 lg:row-start-1"
                data-delay="2"
              >
                {/* useSearchParams() (usado dentro de CaptureForm para ler os
                    UTMs) exige um Suspense boundary ao redor de quem o chama. */}
                <Suspense fallback={null}>
                  <CaptureForm />
                </Suspense>
              </div>

              <div className="flex justify-center lg:col-start-1 lg:row-start-2 lg:justify-start lg:self-start">
                <IcebergIllustration className="w-full max-w-[320px] sm:max-w-[520px]" />
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
