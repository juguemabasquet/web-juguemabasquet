/* ============================================================
   BOTIGA · localStorage cart + Netlify order form
   No backend / no DB. Cart lives in localStorage and is
   serialized into a single hidden field before native submit.
   Loaded AFTER i18n.js, so it reuses global `currentLang`,
   `TRANSLATIONS` and `setLang`.
   ============================================================ */
(function () {
  'use strict';

  /* ---- Config ---- */
  var PRERESERVA_ACTIVE = false;              // toggle the pre-reservation campaign
  var PRERESERVA_DEPOSIT = 5;                 // deposit (€) for the shirt
  var BIZUM_NUMBER = '614 936 429';
  var STORAGE_KEY = 'jab-cart';
  var LAST_ORDER_KEY = 'jab-last-order';

  var PRODUCTS = {
    camiseta: { id: 'camiseta', price: 25, sizes: ['S', 'M', 'L', 'XL', 'XXL'], nameKey: 'botiga.prod.camiseta.name' },
    clauer:   { id: 'clauer',   price: 5,  sizes: null,                          nameKey: 'botiga.prod.clauer.name' }
  };

  /* ---- i18n helper ---- */
  function t(key) {
    var lang = (typeof currentLang !== 'undefined') ? currentLang : 'ca';
    var val = (typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS[lang] && TRANSLATIONS[lang][key]);
    if (!val && typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS.ca) val = TRANSLATIONS.ca[key];
    return val || key;
  }

  /* ---- Cart persistence ---- */
  function loadCart() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveCart(cart) { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); }

  function lineKey(productId, size, type) {
    return [type || 'buy', productId, size || ''].join('|');
  }

  function addToCart(productId, size, qty, type) {
    qty = Math.max(1, parseInt(qty, 10) || 1);
    var cart = loadCart();
    var isPre = type === 'prereserva';
    var price = isPre ? PRERESERVA_DEPOSIT : PRODUCTS[productId].price;
    var key = lineKey(productId, size, type);
    var existing = cart.filter(function (l) { return l.key === key; })[0];
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ key: key, productId: productId, size: size || '', qty: qty, price: price, type: isPre ? 'prereserva' : 'buy' });
    }
    saveCart(cart);
    renderCart();
    openCart();
  }

  function changeLineQty(key, delta) {
    var cart = loadCart();
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].key === key) {
        cart[i].qty += delta;
        if (cart[i].qty <= 0) { cart.splice(i, 1); }
        break;
      }
    }
    saveCart(cart);
    renderCart();
  }

  function removeLine(key) {
    saveCart(loadCart().filter(function (l) { return l.key !== key; }));
    renderCart();
  }

  function cartCount() { return loadCart().reduce(function (n, l) { return n + l.qty; }, 0); }
  function cartTotal() { return loadCart().reduce(function (s, l) { return s + l.price * l.qty; }, 0); }

  function lineName(line) {
    var base = t(PRODUCTS[line.productId].nameKey);
    if (line.type === 'prereserva') base = t('botiga.prereserva.name');
    return base;
  }

  /* ---- Rendering ---- */
  // Build an element with an optional class and text. Values from localStorage or the URL
  // always go through textContent, never innerHTML.
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function button(className, text, onClick) {
    var b = el('button', className, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  function renderCart() {
    var cart = loadCart();
    var count = cartCount();
    var total = cartTotal();

    // FAB
    var fab = document.getElementById('cart-fab');
    if (fab) {
      fab.classList.toggle('show', count > 0);
      var c = fab.querySelector('.cart-count');
      if (c) c.textContent = count;
    }

    // Drawer lines
    var body = document.getElementById('cart-lines');
    if (body) {
      body.textContent = '';
      if (!cart.length) {
        var empty = el('div', 'cart-empty', t('botiga.cart.empty'));
        empty.setAttribute('data-i18n', 'botiga.cart.empty');
        body.appendChild(empty);
      } else {
        cart.forEach(function (l) {
          var meta = [];
          if (l.size) meta.push(t('botiga.cart.size') + ' ' + l.size);
          if (l.type === 'prereserva') meta.unshift(t('botiga.prereserva.tag'));

          var stepper = el('div', 'qty-stepper');
          stepper.appendChild(button('', '−', function () { changeLineQty(l.key, -1); }));
          stepper.appendChild(el('span', 'qty-val', l.qty));
          stepper.appendChild(button('', '+', function () { changeLineQty(l.key, 1); }));

          var bottom = el('div', 'cart-line-bottom');
          bottom.appendChild(stepper);
          bottom.appendChild(el('span', 'cart-line-price', (l.price * l.qty) + '€'));

          var info = el('div', 'cart-line-info');
          info.appendChild(el('div', 'cart-line-name', lineName(l)));
          if (meta.length) info.appendChild(el('div', 'cart-line-meta', meta.join(' · ')));
          info.appendChild(bottom);
          info.appendChild(button('cart-line-remove', t('botiga.cart.remove'), function () { removeLine(l.key); }));

          var line = el('div', 'cart-line');
          line.appendChild(info);
          body.appendChild(line);
        });
      }
    }

    // Totals
    var totalEl = document.getElementById('cart-total-val');
    if (totalEl) totalEl.textContent = total + '€';
    var checkoutBtn = document.getElementById('cart-checkout-btn');
    if (checkoutBtn) checkoutBtn.disabled = count === 0;

    renderCheckoutSummary();
  }

  function renderCheckoutSummary() {
    var wrap = document.getElementById('checkout-summary');
    if (!wrap) return;
    wrap.textContent = '';
    loadCart().forEach(function (l) {
      var label = lineName(l) + (l.size ? ' · ' + t('botiga.cart.size') + ' ' + l.size : '') + ' ×' + l.qty;
      var row = el('div', 'cs-line');
      row.appendChild(el('span', '', label));
      row.appendChild(el('span', '', (l.price * l.qty) + '€'));
      wrap.appendChild(row);
    });
    var totalRow = el('div', 'cs-line cs-total');
    totalRow.appendChild(el('span', '', t('botiga.checkout.total')));
    totalRow.appendChild(el('span', 'cs-amount', cartTotal() + '€'));
    wrap.appendChild(totalRow);
    updateDeliveryVisibility();
  }

  /* ---- Delivery block only matters when there's something to ship/pick up now.
     A cart with only pre-reservation deposits ships nothing yet, so hide it. ---- */
  function cartHasBuy() {
    return loadCart().some(function (l) { return l.type !== 'prereserva'; });
  }
  function updateDeliveryVisibility() {
    var group = document.getElementById('delivery-group');
    var addr = document.getElementById('shipping-address-group');
    var addrInput = document.getElementById('shipping-address');
    var hasBuy = cartHasBuy();
    if (group) group.style.display = hasBuy ? '' : 'none';
    if (hasBuy) {
      onDeliveryChange();
    } else {
      var rec = document.querySelector('input[name="entrega"][value="recollida"]');
      if (rec) rec.checked = true;
      if (addr) addr.style.display = 'none';
      if (addrInput) addrInput.required = false;
    }
  }

  /* ---- Order number ---- */
  function pad(n, len) { n = String(n); while (n.length < len) n = '0' + n; return n; }
  function genOrderNumber() {
    var d = new Date();
    var ymd = '' + d.getFullYear() + pad(d.getMonth() + 1, 2) + pad(d.getDate(), 2);
    var rnd = pad(Math.floor(Math.random() * 10000), 4);
    var hasPre = loadCart().some(function (l) { return l.type === 'prereserva'; });
    return (hasPre ? 'JAB-PRE-' : 'JAB-') + ymd + '-' + rnd;
  }
  // Only numbers with the shape genOrderNumber produces are accepted from the URL or
  // localStorage.
  var ORDER_NUM_RE = /^JAB-(PRE-)?\d{8}-\d{4}$/;
  function isValidOrderNum(num) { return typeof num === 'string' && ORDER_NUM_RE.test(num); }

  /* ---- Serialize cart for the email ---- */
  function serializeCart() {
    return loadCart().map(function (l) {
      var parts = [lineName(l)];
      if (l.type === 'prereserva') parts.unshift('[PRE-RESERVA]');
      if (l.size) parts.push('Talla ' + l.size);
      parts.push('x' + l.qty);
      parts.push('= ' + (l.price * l.qty) + '€');
      return parts.join(' · ');
    }).join('\n');
  }

  /* ---- Drawer open/close ---- */
  function openCart() {
    var d = document.getElementById('cart-drawer'), o = document.getElementById('cart-overlay');
    if (d) d.classList.add('open');
    if (o) o.classList.add('open');
  }
  function closeCart() {
    var d = document.getElementById('cart-drawer'), o = document.getElementById('cart-overlay');
    if (d) d.classList.remove('open');
    if (o) o.classList.remove('open');
  }

  /* ---- Product card interactions ---- */
  function swapImage(btn) {
    var card = btn.closest('.product-card');
    var main = card.querySelector('.product-media img');
    var thumbImg = btn.querySelector('img');
    if (main && thumbImg) main.src = thumbImg.src;
    card.querySelectorAll('.product-thumb').forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active');
  }
  function zoom(mediaEl) {
    var card = mediaEl.closest('.product-card');
    var photos = [];
    var startIdx = 0;
    var thumbs = card.querySelectorAll('.product-thumb');
    if (thumbs.length) {
      thumbs.forEach(function (b, i) {
        var im = b.querySelector('img');
        if (im) photos.push({ src: im.src, alt: im.alt });
        if (b.classList.contains('active')) startIdx = i;
      });
    } else {
      var main = mediaEl.querySelector('img');
      if (main) photos.push({ src: main.src, alt: main.alt });
    }
    if (window.JABLightbox && photos.length) window.JABLightbox.open(photos, startIdx);
  }
  function selectSize(btn) {
    var card = btn.closest('.product-card');
    card.querySelectorAll('.size-btn').forEach(function (b) { b.classList.remove('selected'); });
    btn.classList.add('selected');
    card.dataset.size = btn.dataset.size;
  }
  function stepQty(btn, delta) {
    var card = btn.closest('.product-card');
    var q = Math.max(1, (parseInt(card.dataset.qty, 10) || 1) + delta);
    card.dataset.qty = q;
    card.querySelector('.qty-val').textContent = q;
  }
  function addFromCard(btn, type) {
    var card = btn.closest('.product-card');
    var productId = card.dataset.product;
    var needsSize = !!PRODUCTS[productId].sizes;
    var size = card.dataset.size || '';
    if (needsSize && !size) {
      var sr = card.querySelector('.size-row');
      if (sr) { sr.style.outline = '2px solid #ef4444'; sr.style.outlineOffset = '6px'; sr.style.borderRadius = '8px'; setTimeout(function () { sr.style.outline = ''; }, 1500); }
      var msg = card.querySelector('.size-error');
      if (msg) msg.style.display = 'block';
      return;
    }
    addToCart(productId, size, card.dataset.qty || 1, type);
  }

  /* ---- Checkout: go from drawer to order form ---- */
  function goToCheckout() {
    if (!cartCount()) return;
    closeCart();
    // The checkout form lives inside the #merch page-section, which is hidden
    // (display:none) when the user is on any other section (e.g. the home page).
    // Make sure the shop section is active before scrolling to the form.
    if (typeof showSection === 'function') showSection('merch');
    requestAnimationFrame(function () {
      var el = document.getElementById('checkout');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---- Delivery mode toggle ---- */
  function onDeliveryChange() {
    var form = document.getElementById('form-botiga');
    if (!form) return;
    var selected = form.querySelector('input[name="entrega"]:checked');
    form.querySelectorAll('.delivery-opt').forEach(function (o) { o.classList.remove('selected'); });
    var addr = document.getElementById('shipping-address-group');
    var addrInput = document.getElementById('shipping-address');
    if (selected) {
      selected.closest('.delivery-opt').classList.add('selected');
      var ship = selected.value === 'enviament';
      if (addr) addr.style.display = ship ? '' : 'none';
      if (addrInput) addrInput.required = ship;
    }
  }

  /* ---- Form submit (native, so Netlify reCAPTCHA works) ---- */
  function onSubmit(e) {
    var form = e.target;

    if (!cartCount()) {
      e.preventDefault();
      alert(t('botiga.cart.empty'));
      return;
    }

    // Basic required validation
    var valid = true, firstInvalid = null;
    form.querySelectorAll('[required]').forEach(function (el) {
      el.style.borderColor = '';
      var bad = (el.type === 'checkbox') ? !el.checked : !el.value.trim();
      if (bad) { el.style.borderColor = '#ef4444'; valid = false; if (!firstInvalid) firstInvalid = el; }
    });
    if (!valid) {
      e.preventDefault();
      if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // reCAPTCHA gate. Netlify validates the captcha server-side, but we also block
    // here to avoid a native submit (and Netlify's generic error page) when it isn't
    // solved. Only enforced when the widget is actually loaded (i.e. on the deployed
    // Netlify site); locally grecaptcha is absent so this is skipped.
    if (window.grecaptcha && typeof window.grecaptcha.getResponse === 'function') {
      var resp = '';
      try { resp = window.grecaptcha.getResponse(); } catch (err) { resp = ''; }
      if (!resp) {
        e.preventDefault();
        alert(t('botiga.captcha.required'));
        var cap = document.querySelector('.g-recaptcha') || document.getElementById('checkout');
        if (cap) cap.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }

    // Fill hidden fields
    var orderNum = genOrderNumber();
    form.querySelector('[name="order-number"]').value = orderNum;
    form.querySelector('[name="comanda"]').value = serializeCart();
    form.querySelector('[name="total"]').value = cartTotal() + '€';

    // Persist the order locally so the customer keeps the reference (order number +
    // amount) for the Bizum even after leaving the shop / closing the success screen.
    // No backend: this lives only in this browser. Saved at submit because after the
    // Netlify redirect the cart is already cleared and only the number is in the URL.
    try {
      addLastOrder({ num: orderNum, items: serializeCart(), total: cartTotal() + '€', date: new Date().toISOString() });
    } catch (err) { /* ignore quota/private-mode errors */ }

    // Pass order number in the redirect URL so we can show it after reload
    form.setAttribute('action', '/?ok=1&num=' + encodeURIComponent(orderNum) + '#merch');
    // Native submit proceeds → Netlify handles reCAPTCHA + email
  }

  /* ---- On load: show success after Netlify redirect ---- */
  var orderJustShown = false;

  function resetBotigaView() {
    var checkout = document.getElementById('checkout');
    var success = document.getElementById('botiga-success');
    var catalog = document.getElementById('botiga-catalog');
    if (success) success.style.display = 'none';
    if (catalog) catalog.style.display = '';
    if (checkout) checkout.style.display = '';
    orderJustShown = false;
  }

  function handleSuccessRedirect() {
    var params = new URLSearchParams(window.location.search);
    if (params.get('ok') === '1') {
      localStorage.removeItem(STORAGE_KEY);   // clear cart (storage)
      renderCart();                           // refresh cart UI (FAB badge, drawer, checkout summary)
      closeCart();                            // close the drawer if it was left open
      var num = params.get('num') || '';
      if (!isValidOrderNum(num)) num = '';
      // Make sure the number Netlify redirected back with is in the pending list
      // (covers the case where localStorage was unavailable at submit time).
      if (num) addLastOrder({ num: num, items: '', total: '', date: new Date().toISOString() });
      var checkout = document.getElementById('checkout');
      var success = document.getElementById('botiga-success');
      var catalog = document.getElementById('botiga-catalog');
      if (checkout) checkout.style.display = 'none';
      if (catalog) catalog.style.display = 'none';
      if (success) {
        var pill = success.querySelector('.bs-num .order-num-pill');
        if (pill) pill.textContent = num;
        success.style.display = 'block';
      }
      orderJustShown = true;
      if (typeof showSection === 'function') showSection('merch');
      // Clean the URL: drop the ?ok/num query so it isn't kept forever, a refresh
      // doesn't re-show the success screen, and the browser doesn't warn about resending
      // the form (client-side Post/Redirect/Get — after replaceState a reload is a GET).
      if (window.history && window.history.replaceState) {
        try { window.history.replaceState(null, '', window.location.pathname + '#merch'); }
        catch (e) { /* ignore */ }
      }
    }
    renderLastOrder();
  }

  /* ---- Persistent "orders pending payment" reminder (localStorage) ----
     Stored as an array so several unpaid orders can be shown at once. Old builds
     stored a single object; loadLastOrders() migrates it transparently. */
  function loadLastOrders() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(LAST_ORDER_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw) return [];
    if (!Array.isArray(raw)) raw = [raw];   // migrate legacy single-object format
    var list = raw.filter(function (o) { return o && isValidOrderNum(o.num); });
    // Drop anything that isn't a real order number, so bad entries don't stay stored.
    if (list.length !== raw.length) saveLastOrders(list);
    return list;
  }

  function saveLastOrders(list) {
    try { localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
  }

  function addLastOrder(order) {
    if (!order || !isValidOrderNum(order.num)) return;
    var list = loadLastOrders();
    var exists = list.some(function (o) { return o.num === order.num; });
    if (!exists) { list.push(order); saveLastOrders(list); }
  }

  function renderLastOrder() {
    var box = document.getElementById('botiga-last-order');
    if (!box) return;
    var listEl = document.getElementById('botiga-last-order-list');
    var list = loadLastOrders();
    if (listEl) listEl.textContent = '';
    if (!list.length) {
      box.style.display = 'none';
      return;
    }
    if (listEl) {
      list.forEach(function (o) {
        var info = el('div', 'lon-item-info');
        info.appendChild(el('span', 'lon-numlabel', t('botiga.lastorder.num')));
        info.appendChild(document.createTextNode(' '));
        info.appendChild(el('b', 'lon-num', o.num));
        if (o.total) {
          info.appendChild(document.createTextNode(' · '));
          info.appendChild(el('b', 'lon-total', o.total));
        }
        var item = el('div', 'lon-item');
        item.appendChild(info);
        item.appendChild(button('lon-dismiss', t('botiga.lastorder.paid'), function () { clearLastOrder(o.num); }));
        listEl.appendChild(item);
      });
    }
    box.style.display = '';
  }

  // Remove one pending order by number, or all when called with no argument.
  function clearLastOrder(num) {
    var list = loadLastOrders();
    if (num) list = list.filter(function (o) { return o.num !== num; });
    else list = [];
    saveLastOrders(list);
    renderLastOrder();
  }


  /* ---- reCAPTCHA gate: keep the submit button disabled until the captcha is solved ----
     The reCAPTCHA widget is only injected/loaded on the deployed Netlify site, not in
     local dev. We wait for `grecaptcha` to become available; if it never loads (local),
     we leave the button enabled so local testing isn't blocked. Once loaded, we poll the
     response so the button reflects solve/expiry (Netlify manages the widget, so we can't
     attach data-callback directly). */
  function setupCaptchaGate() {
    var form = document.getElementById('form-botiga');
    if (!form) return;
    var btn = form.querySelector('.btn-submit');
    if (!btn) return;

    function captchaSolved() {
      try { return !!(window.grecaptcha && window.grecaptcha.getResponse()); }
      catch (e) { return false; }
    }
    function sync() { btn.disabled = !captchaSolved(); }

    var tries = 0;
    var waitId = setInterval(function () {
      tries++;
      if (window.grecaptcha && typeof window.grecaptcha.getResponse === 'function') {
        clearInterval(waitId);
        btn.disabled = true;      // lock until solved
        sync();
        setInterval(sync, 500);   // reflect solve / expiry
      } else if (tries > 30) {    // ~15s: no captcha (local/dev) → leave enabled
        clearInterval(waitId);
      }
    }, 500);
  }

  /* ---- Init ---- */
  function init() {
    renderCart();
    handleSuccessRedirect();
    // Toggle the pre-reservation campaign UI.
    // While the campaign is active we ONLY allow pre-reserving the shirt:
    // hide the normal "buy / add to cart" action (`.js-buy`). When it ends,
    // hide the campaign elements (`.js-prereserva`) and restore normal sale.
    if (PRERESERVA_ACTIVE) {
      document.querySelectorAll('.js-buy').forEach(function (el) { el.style.display = 'none'; });
    } else {
      document.querySelectorAll('.js-prereserva').forEach(function (el) { el.style.display = 'none'; });
    }
    var form = document.getElementById('form-botiga');
    if (form) {
      form.addEventListener('submit', onSubmit);
      form.querySelectorAll('input[name="entrega"]').forEach(function (r) { r.addEventListener('change', onDeliveryChange); });
      onDeliveryChange();
      setupCaptchaGate();
    }
    // Re-render dynamic cart text when language changes
    if (typeof window.setLang === 'function') {
      var orig = window.setLang;
      window.setLang = function (l) { orig(l); renderCart(); renderLastOrder(); };
    }
    // Reset the success screen back to the catalog when the user LEAVES the shop after
    // an order (the success screen persists in the DOM for the rest of the SPA session).
    // We reset on leaving — not on entering — so the initial post-order render (and the
    // hash-based showSection('merch') navigation.js fires on load) keeps showing success.
    if (typeof window.showSection === 'function') {
      var origShow = window.showSection;
      window.showSection = function (id) {
        if (id !== 'merch' && orderJustShown) resetBotigaView();
        return origShow.apply(this, arguments);
      };
    }
    if (typeof window.showHome === 'function') {
      var origHome = window.showHome;
      window.showHome = function () {
        if (orderJustShown) resetBotigaView();
        return origHome.apply(this, arguments);
      };
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ---- Public API (for inline onclick) ---- */
  window.JABotiga = {
    swapImage: swapImage,
    zoom: zoom,
    selectSize: selectSize,
    stepQty: stepQty,
    add: addFromCard,
    inc: function (key) { changeLineQty(key, 1); },
    dec: function (key) { changeLineQty(key, -1); },
    remove: removeLine,
    open: openCart,
    close: closeCart,
    checkout: goToCheckout,
    backToShop: resetBotigaView,
    clearLastOrder: clearLastOrder
  };
})();
