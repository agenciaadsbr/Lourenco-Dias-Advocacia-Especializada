/*
 * Lourenço Dias Advocacia Especializada — configuração das landing pages
 * ---------------------------------------------------------------------
 * Este é o ÚNICO arquivo que precisa ser editado quando o cliente enviar os
 * dados definitivos. Nenhum valor abaixo é inventado: campos vazios ficam
 * desativados até serem preenchidos.
 */
window.LD_CONFIG = {
  // WhatsApp Business dedicado à captação. Formato: 55 + DDD + número, só dígitos.
  // Ex.: '5535999999999'. Enquanto vazio, o /redirect não abre o WhatsApp.
  whatsappNumber: '5535999477445',

  // Registro de visitas e leads — Supabase "ADS BR CLIENTES" (tabelas lp_visits / lp_leads,
  // multi-tenant pela coluna `site`). A chave abaixo é a anon (pública); a leitura exige login (RLS).
  supabaseUrl: 'https://qxhnjzyhtllmtdrcyygi.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF4aG5qenlodGxsbXRkcmN5eWdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIyMzczNjgsImV4cCI6MjA5NzgxMzM2OH0.DWf4I_x9F--H7ZZHUt_n4V3B__Nlsf1jNZdUV0vNBLU',
  sites: { trabalhista: 'lourenco-dias-trabalhista', previdenciario: 'lourenco-dias-previdenciario' },

  // Opcional: webhook extra (Power Dash, n8n...) que também recebe o lead em POST JSON.
  leadWebhookUrl: '',

  // Rastreamento (deixe vazio para não carregar o script).
  gtmId: '',        // 'GTM-XXXXXXX'
  ga4Id: '',        // 'G-XXXXXXXXXX'
  metaPixelId: '',  // '123456789012345'

  // Página de política de privacidade do site do escritório.
  privacyUrl: '/politica-de-privacidade',

  // Tempo de espera no /redirect antes de abrir o WhatsApp (segundos).
  redirectDelay: 3
};
