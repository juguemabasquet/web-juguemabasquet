// Targetes automàtiques del bento d'inici:
// - Activitats (1×1): tria del timeline de #activitats.
// - Pòdcast (2×2): tria del timeline de #podcast.
// Per a cada timeline: l'element celebrat fa ≤ DIES_CELEBRADA dies, si n'hi ha; si no, el pròxim
// (ordenats per data-date); i si no n'hi ha cap de futur, l'últim celebrat. Els timelines són
// l'única font: només cal mantenir data-date i data-status. Les ajornades (data-status="postponed") no es destaquen.
// Per provar-ho amb una altra data: index.html?avui=2026-12-18
(function () {
  function avui() {
    var param = new URLSearchParams(window.location.search).get('avui');
    if (param && /^\d{4}-\d{2}-\d{2}$/.test(param)) return param;
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // Dies que una activitat ja celebrada es manté destacada abans de passar a la següent
  // (temps per penjar-ne les fotos i la crònica)
  var DIES_CELEBRADA = 3;

  function restaDies(iso, dies) {
    var p = iso.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2] - dies);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function tria(selector) {
    var items = Array.prototype.slice.call(document.querySelectorAll(selector + ' .acts-item[data-date]:not([data-status="postponed"])'));
    if (!items.length) return null;
    var hoy = avui();
    var passades = items.filter(function (el) { return el.dataset.date < hoy; })
      .sort(function (a, b) { return a.dataset.date < b.dataset.date ? 1 : -1; });
    if (passades.length && passades[0].dataset.date >= restaDies(hoy, DIES_CELEBRADA)) {
      return { item: passades[0], estat: 'celebrada' };
    }
    var futures = items.filter(function (el) { return el.dataset.date >= hoy; })
      .sort(function (a, b) { return a.dataset.date < b.dataset.date ? -1 : 1; });
    if (futures.length) return { item: futures[0], estat: 'proxima' };
    return passades.length ? { item: passades[0], estat: 'ultima' } : null;
  }

  var BADGES_ACTIVITATS = {
    proxima: { status: 'soon', key: 'act.badge.propera', text: 'Pròxima' },
    celebrada: { status: 'done', key: 'act.badge.celebrada', text: 'Celebrada' },
    ultima: { status: 'done', key: 'bento.destacat.ultima', text: 'Última activitat' }
  };
  // Al pòdcast, un episodi ja celebrat és sempre «l'últim episodi»
  var BADGES_PODCAST = {
    proxima: { status: 'soon', key: 'bento.podcast.proxim', text: 'Pròxim episodi' },
    celebrada: { status: 'done', key: 'bento.podcast.ultim', text: 'Últim episodi' },
    ultima: { status: 'done', key: 'bento.podcast.ultim', text: 'Últim episodi' }
  };

  function copiaText(desti, origen) {
    if (!desti || !origen) return;
    var key = origen.getAttribute('data-i18n');
    if (key) desti.setAttribute('data-i18n', key); else desti.removeAttribute('data-i18n');
    desti.innerHTML = origen.innerHTML;
  }

  function posaBadge(el, b) {
    if (!el) return;
    el.dataset.status = b.status;
    el.setAttribute('data-i18n', b.key);
    el.textContent = b.text;
  }

  function ompleActivitats() {
    var card = document.getElementById('bento-activitats');
    var t = tria('#activitats');
    if (!card || !t) return;
    posaBadge(card.querySelector('.bento-act-badge'), BADGES_ACTIVITATS[t.estat]);
    copiaText(card.querySelector('.bento-act-title'), t.item.querySelector('.acts-title'));
    copiaText(card.querySelector('.bento-act-meta'), t.item.querySelector('.acts-date'));
  }

  function omplePodcast() {
    var card = document.getElementById('bento-podcast');
    var t = tria('#podcast');
    if (!card || !t) return;
    posaBadge(card.querySelector('.bento-podcast-label'), BADGES_PODCAST[t.estat]);
    copiaText(card.querySelector('.bento-podcast-meta'), t.item.querySelector('.acts-date'));
    copiaText(card.querySelector('.bento-podcast-ep'), t.item.querySelector('.acts-title'));
  }

  // Obre la secció del pòdcast i baixa fins al formulari «Vols participar?»
  window.obrePodcastParticipa = function () {
    showSection('podcast');
    setTimeout(function () {
      var form = document.getElementById('podcast-participa');
      if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  document.addEventListener('DOMContentLoaded', function () {
    ompleActivitats();
    omplePodcast();
    ['bento-activitats', 'bento-podcast'].forEach(function (id) {
      var card = document.getElementById(id);
      if (!card) return;
      card.addEventListener('keydown', function (e) {
        if (e.target !== card) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
      });
    });
  });
})();
