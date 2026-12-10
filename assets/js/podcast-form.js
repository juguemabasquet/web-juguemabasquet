// Formulari «Vols participar?» de la secció del pòdcast (Netlify Forms, enviament AJAX)
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('podcast-form');
    if (!form) return;

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var t = (typeof TRANSLATIONS !== 'undefined' && typeof currentLang !== 'undefined' && TRANSLATIONS[currentLang]) || {};
      var btn = form.querySelector('.btn-submit');
      btn.textContent = t['podcast.f.enviant'] || 'Enviant…';
      btn.disabled = true;

      var controller = new AbortController();
      var timeoutId = setTimeout(function () { controller.abort(); }, 12000);

      try {
        var res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(new FormData(form)).toString(),
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        form.style.display = 'none';
        document.getElementById('podcast-success').style.display = 'block';
      } catch (err) {
        clearTimeout(timeoutId);
        btn.textContent = t['podcast.f.submit'] || 'Enviar →';
        btn.disabled = false;
        alert(err.name === 'AbortError'
          ? 'La connexió ha trigat massa. Escriu-nos a info@juguemabasquet.org'
          : 'Hi ha hagut un problema (' + err.message + '). Escriu-nos a info@juguemabasquet.org');
      }
    });
  });
})();
