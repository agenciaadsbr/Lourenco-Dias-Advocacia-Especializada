/* Carrega GTM, GA4 e Meta Pixel somente se os IDs estiverem em config.js */
(function () {
  var C = window.LD_CONFIG || {};
  window.dataLayer = window.dataLayer || [];
  var area = document.documentElement.getAttribute('data-area') || '';

  function load(src) {
    var s = document.createElement('script'); s.async = true; s.src = src;
    document.head.appendChild(s);
  }

  if (C.gtmId) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    load('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(C.gtmId));
  }
  if (C.ga4Id) {
    load('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.ga4Id));
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', C.ga4Id, { area_juridica: area });
  }
  if (C.metaPixelId) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', C.metaPixelId);
    window.fbq('track', 'PageView');
  }

  /* API única de eventos, separada por área */
  window.ldTrack = function (name, params) {
    params = Object.assign({ area_juridica: area }, params || {});
    window.dataLayer.push(Object.assign({ event: name }, params));
    if (window.gtag && C.ga4Id) window.gtag('event', name, params);
    if (window.fbq && C.metaPixelId) {
      if (name === 'lead_submit') {
        window.fbq('track', 'Lead', { content_category: area });
        window.fbq('trackCustom', 'Lead_' + area, params);
      } else if (name === 'cta_click') {
        window.fbq('trackCustom', 'CTA_' + area, params);
      }
    }
  };

  /* Cliques nos CTAs */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-cta]');
    if (a) window.ldTrack('cta_click', { cta_local: a.getAttribute('data-cta') });
  });
})();
