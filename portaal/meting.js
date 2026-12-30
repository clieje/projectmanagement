/* Clience: telt bezoeken aan pagina's met een formulier en verstuurde formulieren. Geen cookies, geen herkenning van bezoekers, niets van wat iemand invult.
   Tot het tabblad sluit onthoudt de browser alleen waar het bezoek vandaan kwam en welke pagina's al geteld zijn. */
(function () {
  var me = document.currentScript, site = me && me.getAttribute('data-site');
  if (!site || navigator.webdriver || /(^localhost$|\.webflow\.io$)/.test(location.hostname)) return;
  var to = (me.getAttribute('data-naar') || 'https://ftciapdwhxweniqgsabm.supabase.co') + '/functions/v1/aanvragen/site/' + site;
  var page = location.pathname.replace(/\/+$/, '') || '/', KEY = 'clience-meting', bare = function (h) { return h.replace(/^www\./, ''); };
  var visit = null;
  try { visit = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { /* mag niet: dan zonder */ }
  if (!visit || !visit.p) {
    var q = new URLSearchParams(location.search), from = '';
    try { from = document.referrer ? bare(new URL(document.referrer).hostname) : ''; } catch (e) { /* geen adres */ }
    visit = { p: [], h: from === bare(location.hostname) ? '?' : from, s: (q.get('utm_source') || '').slice(0, 60), m: (q.get('utm_medium') || '').slice(0, 60), a: q.has('gclid') || q.has('gbraid') || q.has('wbraid') ? 'google' : q.has('msclkid') ? 'bing' : '' };
  }
  var keep = function () { try { sessionStorage.setItem(KEY, JSON.stringify(visit)); } catch (e) { /* zie boven */ } };
  var name = function (f) { return f.getAttribute('data-name') || f.getAttribute('name') || ''; };
  var send = function (body) { try { body = JSON.stringify(body); if (!(navigator.sendBeacon && navigator.sendBeacon(to, body))) fetch(to, { method: 'POST', body: body, keepalive: true, mode: 'no-cors' }).catch(function () {}); } catch (e) { /* meten mag nooit iets stukmaken */ } };
  keep();
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f && f.closest && f.closest('.w-form')) send({ soort: 'verstuurd', pagina: page, formulier: name(f), bron: { h: visit.h, s: visit.s, m: visit.m, a: visit.a } });
  }, true);
  var count = function () {
    if (visit.p.indexOf(page) >= 0) return;
    var names = [].map.call(document.querySelectorAll('.w-form form'), name).filter(function (n, i, all) { return all.indexOf(n) === i; });
    if (!names.length) return;
    visit.p = visit.p.concat(page).slice(-100); keep();
    send({ soort: 'bezoek', pagina: page, formulieren: names.slice(0, 10) });
  };
  // Pas als iemand de pagina echt voor zich heeft.
  var wait = function () { if (document.visibilityState === 'visible') setTimeout(count, 1000); else document.addEventListener('visibilitychange', wait, { once: true }); };
  wait();
})();
