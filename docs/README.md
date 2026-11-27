# LPs Lourenço Dias Advocacia Especializada

> Hospedagem atual: Vercel (projeto `lourenco-dias-advocacia`, time ADS BR), deploy automático a cada push na `main`
> do repositório `agenciaadsbr/Lourenco-Dias-Advocacia-Especializada`. Painel de leads em `/dashboard/`
> (usuário `Admin`, senha `12345` → `admin@lourenco-dias.adsbr.internal` no Supabase "ADS BR CLIENTES",
> acesso aos sites `lourenco-dias-trabalhista` e `lourenco-dias-previdenciario` via `lp_acessos`).

Páginas estáticas (HTML + CSS + JS puro, sem build), prontas para subir no site do escritório na Hostinger.

## Estrutura

```
assets/
  css/base.css            sistema visual compartilhado (azul-marinho + dourado da marca, tokens no :root)
  css/trabalhista.css     direção de arte da página trabalhista
  css/previdenciario.css  direção de arte da página previdenciária
  js/config.js            ÚNICO arquivo de configuração (WhatsApp, envio de leads, IDs de rastreamento)
  js/tracking.js          GTM / GA4 / Meta Pixel (só carregam se houver ID) + eventos por área
  js/lead.js              modal do formulário (todos os botões), validação, envio, erro e ida para o redirect da área
  img/                    logo oficial (logo.png, logo-horizontal.png), favicon e fotos em WebP
index.html                          → /  (LP trabalhista)
redirect/index.html                 → /redirect  (redirect da trabalhista)
previdenciario/index.html           → /previdenciario  (LP previdenciária)
previdenciario/redirect/index.html  → /previdenciario/redirect  (redirect da previdenciária)
docs/                     este README, SQL da tabela de leads, lista de imagens
```

## Publicação na Hostinger

1. Antes de subir: conferir no hPanel qual tecnologia o site usa e se já existe página inicial (`index`), as rotas `/previdenciario`, `/redirect` ou uma pasta `assets` na raiz.
   - **Site em arquivos (HTML/PHP/WordPress)**: enviar `index.html` e as pastas `redirect`, `previdenciario` e `assets` para `public_html/` pelo Gerenciador de Arquivos. **Atenção:** o `index.html` da raiz substitui a página inicial atual do domínio — fazer backup do index existente antes. Se já existir uma pasta `assets`, renomear a nossa para `ld-assets` e ajustar os caminhos nos quatro HTML.
   - **WordPress**: as pastas físicas têm prioridade sobre as páginas do WP; confirme que não há página com os mesmos slugs.
   - **Hostinger Website Builder** (sem acesso a arquivos): hospedar as páginas na Vercel e criar as páginas no builder com embed em tela cheia (mesmo fluxo da skill `adsbr-lp-wordpress-iframe`; o /redirect já abre o WhatsApp em `window.top`).
2. Trocar `DOMINIO` pelo domínio real nas tags `canonical` e `og:*` das duas páginas.
3. Testar `https://DOMINIO/?utm_source=teste` e `https://DOMINIO/previdenciario/?utm_source=teste` no celular.

## Conversões

Cada área tem seu próprio redirect, então dá para criar conversões separadas por URL: `/redirect` = lead trabalhista, `/previdenciario/redirect` = lead previdenciário (Meta: conversão personalizada por URL contém; Google Ads: snippet de conversão só no `<head>` do redirect correspondente).

## Pendências do cliente (nada disso foi inventado)

| Item | Onde entra |
|---|---|
| Logo em vetor (SVG/PNG em alta) | hoje a logo foi extraída do post enviado; trocar `logo.png` e `logo-horizontal.png` mantendo os nomes |
| Fotos do Dr. Cleber e do Dr. Matheus | `.lawyer-photo` nas duas páginas (comentário no HTML indica o trecho) |
| Fotos de banco em alta resolução | ver `docs/IMAGENS.md` |
| Número do WhatsApp Business de captação | `whatsappNumber` em `config.js` |
| Destino dos leads (webhook do CRM/Power Dash ou Supabase) | `leadWebhookUrl` ou `supabaseUrl` + `supabaseAnonKey` em `config.js` |
| IDs de GTM, GA4 e Meta Pixel | `config.js` |
| URL da política de privacidade | `privacyUrl` em `config.js` |
| Lista de cidades da campanha trabalhista | só segmentação de anúncio; a página fala em "cidades selecionadas do Sul de Minas" |
| Domínio | `canonical` e `og:*` |

Enquanto `whatsappNumber` estiver vazio, o /redirect mostra apenas "em breve a equipe entrará em contato". Enquanto não houver destino de leads, o envio é **simulado** (aviso no console) — não publicar com anúncios ativos nesse estado.

## Eventos de rastreamento

Todos vão para o `dataLayer` com `area_juridica` = `trabalhista` ou `previdenciario`:

- `cta_click` (com `cta_local`), `form_open`, `form_start`, `lead_submit`, `lead_error`, `redirect_view`, `whatsapp_open`
- Meta Pixel: `Lead` padrão (com `content_category` = área) + `Lead_trabalhista` / `Lead_previdenciario` customizados
- GA4: os mesmos nomes de evento; marcar `lead_submit` como conversão e segmentar por `area_juridica`

## Payload enviado

O formulário tem só **nome e WhatsApp**. Todos os botões da página abrem esse formulário em uma janela (modal); há também o formulário fixo no fim da página.

```json
{ "area": "trabalhista", "nome": "...", "whatsapp": "55DDDNUMERO", "cta": "hero",
  "utm": { "utm_source": "...", "fbclid": "..." }, "pagina": "/", "referrer": "", "enviado_em": "ISO" }
```

`cta` indica qual botão abriu o formulário (hero, menu, sit-acidente, bpc, formulario-final…). A mensagem do WhatsApp já vai com a área e o nome.
