/* Formulário (nome + WhatsApp) → registro do lead → /redirect da área → WhatsApp */
(function () {
  var C = window.LD_CONFIG || {};
  var KEY_UTM = 'ld_utm', KEY_LEAD = 'ld_lead';
  var area = document.documentElement.getAttribute('data-area') || '';
  var lastCta = 'formulario-final';

  /* 1. UTMs / click IDs da primeira visita da sessão */
  try {
    var p = new URLSearchParams(location.search), utm = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'].forEach(function (k) {
      if (p.get(k)) utm[k] = p.get(k);
    });
    if (Object.keys(utm).length) sessionStorage.setItem(KEY_UTM, JSON.stringify(utm));
  } catch (e) {}
  function getUtm() { try { return JSON.parse(sessionStorage.getItem(KEY_UTM) || '{}'); } catch (e) { return {}; } }

  function maskPhone(v) {
    v = v.replace(/\D/g, '').slice(0, 11);
    if (v.length > 6) return '(' + v.slice(0, 2) + ') ' + v.slice(2, v.length - 4) + '-' + v.slice(-4);
    if (v.length > 2) return '(' + v.slice(0, 2) + ') ' + v.slice(2);
    if (v.length) return '(' + v;
    return v;
  }

  var SITE = (C.sites || {})[area] || '';

  function sbInsert(table, row) {
    return fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/' + table, {
      method: 'POST', keepalive: true,
      headers: { apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + C.supabaseAnonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row)
    });
  }

  /* Origem do acesso (UTM, Google Ads, Meta ou site de referência) */
  try {
    var q = new URLSearchParams(location.search), o = '';
    if (q.get('utm_source')) o = q.get('utm_source') + (q.get('utm_campaign') ? ' / ' + q.get('utm_campaign') : '');
    else if (q.get('gclid') || q.get('gbraid') || q.get('wbraid')) o = 'google-ads';
    else if (q.get('fbclid')) o = 'meta';
    else if (document.referrer && document.referrer.indexOf(location.hostname) < 0) { try { o = new URL(document.referrer).hostname; } catch (e) {} }
    if (o) sessionStorage.setItem('ld_origem', o.slice(0, 120));
  } catch (e) {}
  function origem() { try { return sessionStorage.getItem('ld_origem') || 'direto'; } catch (e) { return 'direto'; } }

  /* 1 visita por carregamento de página */
  if (C.supabaseUrl && C.supabaseAnonKey && SITE) {
    try { sbInsert('lp_visits', { site: SITE, path: location.pathname, referrer: (document.referrer || '').slice(0, 500) || null }); } catch (e) {}
  }

  function send(payload) {
    if (!(C.supabaseUrl && C.supabaseAnonKey && SITE)) {
      console.warn('[LD] Supabase não configurado em config.js — envio simulado.');
      return Promise.resolve({ preview: true });
    }
    /* evita lead duplicado do mesmo número em 30 min */
    var key = 'ld_sent_' + SITE + '_' + payload.whatsapp, already = false;
    try { var t = +sessionStorage.getItem(key); already = t && (Date.now() - t < 30 * 60 * 1000); } catch (e) {}
    if (C.leadWebhookUrl) {
      try { fetch(C.leadWebhookUrl, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); } catch (e) {}
    }
    if (already) return Promise.resolve({ preview: false });
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = ctrl && setTimeout(function () { ctrl.abort(); }, 12000);
    return fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/lp_leads', {
      method: 'POST', signal: ctrl && ctrl.signal,
      headers: { apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + C.supabaseAnonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ site: SITE, nome: payload.nome.slice(0, 120), whatsapp: payload.whatsapp, origem: payload.origem })
    }).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      try { sessionStorage.setItem(key, String(Date.now())); } catch (e) {}
      return { preview: false };
    }, function (err) { if (timer) clearTimeout(timer); throw err; });
  }

  /* 2. Formulários */
  document.querySelectorAll('form[data-lead-form]').forEach(function (form) {
    var btn = form.querySelector('button[type=submit]');
    var btnLabel = btn.innerHTML;
    var errBox = form.querySelector('.form-error');
    var phone = form.querySelector('input[name=whatsapp]');
    var started = false;

    phone.addEventListener('input', function () { phone.value = maskPhone(phone.value); });
    form.addEventListener('input', function (e) {
      var f = e.target.closest('.field'); if (f) f.classList.remove('invalid');
      if (!started) { started = true; window.ldTrack && window.ldTrack('form_start', { cta_local: lastCta }); }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.dataset.busy) return;
      errBox.hidden = true;
      var firstBad = null;
      function mark(el, msg) {
        var f = el.closest('.field'); f.classList.add('invalid');
        f.querySelector('.field-msg').textContent = msg;
        firstBad = firstBad || el;
      }
      form.querySelectorAll('.field.invalid').forEach(function (f) { f.classList.remove('invalid'); });
      var nome = form.nome.value.trim().replace(/\s+/g, ' ');
      var digits = phone.value.replace(/\D/g, '');
      if (nome.length < 3) mark(form.nome, 'Informe seu nome.');
      if (!/^\d{2}9?\d{8}$/.test(digits)) mark(phone, 'Informe um WhatsApp válido com DDD.');
      if (firstBad) { firstBad.focus(); return; }

      var payload = {
        area: area,
        nome: nome,
        whatsapp: digits,
        origem: origem(),
        cta: form.closest('.form-modal') ? lastCta : 'formulario-final',
        utm: getUtm(),
        pagina: location.pathname,
        referrer: document.referrer || '',
        enviado_em: new Date().toISOString()
      };

      form.dataset.busy = '1';
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Enviando…';

      send(payload).then(function (res) {
        payload.preview = res.preview;
        try { sessionStorage.setItem(KEY_LEAD, JSON.stringify(payload)); } catch (e) {}
        window.ldTrack && window.ldTrack('lead_submit', { cta_local: payload.cta });
        location.href = form.getAttribute('data-redirect') + location.search;
      }).catch(function (err) {
        console.error('[LD] Falha no envio', err);
        delete form.dataset.busy;
        btn.disabled = false;
        btn.innerHTML = btnLabel;
        var wa = C.whatsappNumber ? ' <a href="https://wa.me/' + C.whatsappNumber + '" target="_top" rel="noopener">Ou fale com a equipe pelo WhatsApp.</a>' : '';
        errBox.innerHTML = 'Não conseguimos enviar agora. Verifique sua conexão e tente novamente.' + wa;
        errBox.hidden = false;
        window.ldTrack && window.ldTrack('lead_error', { motivo: String(err && err.message || err) });
      });
    });
  });

  /* 3. Todos os botões abrem o formulário (modal); sem suporte a <dialog>, rolam até o formulário final */
  var modal = document.getElementById('form-modal');
  var formSec = document.getElementById('formulario');
  function scrollToForm() {
    if (!formSec) return;
    var f = formSec.querySelector('form');
    var y = (f || formSec).getBoundingClientRect().top + window.pageYOffset - 90;
    window.scrollTo({ top: y, behavior: 'smooth' });
    if (f) { f.classList.remove('pulse'); void f.offsetWidth; f.classList.add('pulse'); }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-open-form], a[href="#formulario"]');
    if (!a) return;
    e.preventDefault();
    lastCta = a.getAttribute('data-cta') || 'cta';
    var navEl = document.querySelector('.site-nav');
    if (navEl) navEl.classList.remove('open');
    if (modal && typeof modal.showModal === 'function') {
      if (!modal.open) modal.showModal();
      var n = modal.querySelector('input[name=nome]');
      setTimeout(function () { n && n.focus(); }, 60);
      window.ldTrack && window.ldTrack('form_open', { cta_local: lastCta });
    } else {
      scrollToForm();
    }
  });
  if (modal) {
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
    var x = modal.querySelector('.modal-close');
    if (x) x.addEventListener('click', function () { modal.close(); });
  }

  /* 4. Barra de CTA fixa no mobile: some no topo e perto do formulário final */
  var bar = document.querySelector('.mobile-cta');
  if (bar && formSec && 'IntersectionObserver' in window) {
    var hero = document.querySelector('.hero, .hero2');
    var st = { hero: true, form: false };
    function upd() { bar.classList.toggle('show', !st.hero && !st.form); }
    new IntersectionObserver(function (en) { st.form = en[0].isIntersecting; upd(); }).observe(formSec);
    if (hero) new IntersectionObserver(function (en) { st.hero = en[0].isIntersecting; upd(); }).observe(hero);
  }

  /* 5. Aparição suave dos blocos */
  var rv = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* 6. Política de privacidade e menu mobile */
  document.querySelectorAll('[data-privacy]').forEach(function (a) { a.href = C.privacyUrl || '#'; });
  var tog = document.querySelector('.nav-toggle'), nav = document.querySelector('.site-nav');
  if (tog && nav) {
    tog.addEventListener('click', function () { var o = nav.classList.toggle('open'); tog.setAttribute('aria-expanded', o); });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { nav.classList.remove('open'); tog.setAttribute('aria-expanded', 'false'); } });
  }
})();
