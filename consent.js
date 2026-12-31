/* Cookie consent + Meta pixel for Eternal City Jewelry.
   The Meta pixel loads ONLY after the visitor clicks "Accept". Before a choice, or after
   "Decline", no Meta script is loaded and no Meta cookie is set.
   Pages send events with window.ecjTrack(name, params, eventId); events sent before a
   choice wait in a queue and are dropped if the visitor declines.
   window.ecjConsentReset() shows the banner again (used by the link on the privacy page).
   Usage: <script defer src="consent.js"></script> */
(function () {
  var PIXEL_ID = '1813740926199365';
  var KEY = 'ecj_consent';            // {"v":"granted"|"denied","t":<ms>}
  var MAX_AGE = 180 * 24 * 3600 * 1000; // ask again after 6 months
  var queue = window.__ecjQ || [];
  var loaded = false;

  function readChoice() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (c && (c.v === 'granted' || c.v === 'denied') && Date.now() - c.t < MAX_AGE) return c.v;
    } catch (e) {}
    return null;
  }
  function saveChoice(v) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
  }

  function loadPixel() {
    if (loaded) return;
    loaded = true;
    /* Meta's standard base code */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
  }

  function send(name, params, eventId) {
    if (eventId) window.fbq('track', name, params || {}, { eventID: String(eventId) });
    else window.fbq('track', name, params || {});
  }

  function flush() {
    var q = queue; queue = [];
    for (var i = 0; i < q.length; i++) send(q[i][0], q[i][1], q[i][2]);
  }

  window.ecjTrack = function (name, params, eventId) {
    var c = readChoice();
    if (c === 'granted') { loadPixel(); send(name, params, eventId); }
    else if (c === null) queue.push([name, params, eventId]);
    /* denied: nothing is sent */
  };

  function grant() { saveChoice('granted'); hide(); loadPixel(); flush(); }
  function deny() { saveChoice('denied'); queue = []; hide(); }

  function hide() {
    var w = document.getElementById('ecj-privacy');
    if (!w) return;
    w.style.opacity = '0';
    setTimeout(function () { if (w.parentNode) w.parentNode.removeChild(w); }, 400);
  }

  function show() {
    if (document.getElementById('ecj-privacy')) return;
    var NV = window.ECJ_PALETTE !== 'gold';
    var fg = NV ? '#bcc2cd' : '#c9bfae', accent = NV ? '#cfd3da' : '#d4b572', line = NV ? '#2c3a57' : '#3a3122';
    var w = document.createElement('div');
    w.id = 'ecj-privacy';
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-label', 'Cookie choice');
    w.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;max-width:400px;' +
      'background:' + (NV ? 'rgba(14,21,36,.96)' : 'rgba(21,18,13,.96)') + ';border:1px solid ' + line + ';padding:14px 16px;' +
      'font:400 12.5px/1.55 Avenir,Nunito,system-ui,sans-serif;color:' + fg + ';' +
      'opacity:0;transform:translateY(6px);transition:opacity .4s,transform .4s;';
    w.innerHTML = '<div>We would like to use Meta\u2019s pixel to measure our ads and show them to people likely to love our pieces. ' +
      'It sets cookies only if you accept. Everything needed to place an order works either way. ' +
      '<a href="privacy-policy.html" style="color:' + accent + ';text-decoration:underline;text-underline-offset:2px;">Privacy</a></div>';
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:10px;margin-top:12px;';
    function btn(label, fn) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      /* same size and style for both choices: declining is as easy as accepting */
      b.style.cssText = 'flex:1;min-height:36px;background:transparent;border:1px solid ' + accent + ';color:' + accent + ';' +
        'font:500 11px/1 Avenir,Nunito,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;cursor:pointer;';
      b.onclick = fn;
      return b;
    }
    row.appendChild(btn('Decline', deny));
    row.appendChild(btn('Accept', grant));
    w.appendChild(row);
    (document.body || document.documentElement).appendChild(w);
    setTimeout(function () { w.style.opacity = '1'; w.style.transform = 'none'; }, 800);
  }

  window.ecjConsentReset = function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    show();
  };

  try { localStorage.removeItem('ecj_privacy_notice'); } catch (e) {} // old notice, no longer used

  var choice = readChoice();
  if (choice === 'granted') { loadPixel(); flush(); }
  else if (choice === 'denied') { queue = []; }
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
})();
