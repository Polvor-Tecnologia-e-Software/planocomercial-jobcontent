# components/diagnostic

Componentes de interface das telas da jornada do diagnóstico.

Implementado até agora:

- `iceberg-illustration.tsx` — ilustração animada do iceberg (Vendas, Demanda, Conversão, Escala, gargalo e 30/60/90 dias), usada no hero da versão B.
- `capture-form.tsx` — primeira captura (empresa, site — com reforço de que é o campo mais importante — e palavras-chave). Versão B: sem nome, e-mail nem telefone.
- `site-analysis-confirmation.tsx` / `site-analysis-fallback.tsx` — confirmação/edição/rejeição da análise automática do site.
- `challenge-selection.tsx` — escolha do desafio principal.
- `adaptive-diagnostic-journey.tsx` — jornada adaptativa de perguntas.
- `diagnostic-journey.tsx` — tela inicial da versão B: hero (logo, headline e iceberg) com o formulário de captura ao lado, sem landing de promessa e sem cabeçalho.
