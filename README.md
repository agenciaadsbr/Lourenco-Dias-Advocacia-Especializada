# LPs Lourenço Dias Advocacia Especializada

- `/` — LP Direito Trabalhista (site `lourenco-dias-trabalhista`) → `/redirect/`
- `/previdenciario/` — LP Direito Previdenciário (site `lourenco-dias-previdenciario`) → `/previdenciario/redirect/`
- `/dashboard/` — painel de leads (login Admin, Supabase Auth; leitura protegida por RLS via `lp_acessos`)

Visitas e leads: Supabase "ADS BR CLIENTES" (`lp_visits` / `lp_leads`). Configuração em `assets/js/config.js`
(número do WhatsApp, IDs de GTM/GA4/Pixel, política de privacidade). Detalhes em `docs/README.md`.
