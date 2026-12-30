/* iSchool B2G Demo Hub — simple per-demo password gate.
   NOTE: this is a client-side lock for sharing demos with the right people.
   It keeps casual visitors out; it is not real security (the site is static). */
(function () {
  'use strict';
  // SHA-256 of "b2g:" + the exact password supplied in the password workbook.
  var HASHES = {"reports-gen": "6d4dad0fa0fd7094917b6fd97bc1ece4bc7a669c98035f783a0a368695b9f560", "sessions-groups": "4b074951110b791300d8c7d3a99a3bd94491091053d4a6358d875fa95e5d8a55", "sessions-conclusion": "fc32d288138903fc06117e4750279256b512d0d3e434508b93bad931bf6b17be", "ischool-pedia": "a584805f4407c048013c0b58f0083a4ec3467411b71cca50ef08663339f840f2", "session-cover-bot": "5b30690d0af34d1879dea0df8e5c7cbe87418a1d809b4ef6e66d3de23521d1e8", "hr-policy-engine": "7a3c83d68f60ce2f17c33cc0c08a9b6113ee704581fa44c147d70ebb4d44c95b", "cs-ticketing-dashboard": "f768bcb879a0a03834240a67b24448e68f3622a0aec653031d315b467e8ba668", "live-monitoring": "c2f66a8e2d7ec4e06d3bf8f9ebe5b21382212be10303a3999f9698295daf0701", "student-profile-contact": "6cf3c3191e958ba94f73f41eb43ff21b79a24816feca80b565b03f26e6185558", "student-profile-v2": "a185e25a5e5775669b13f32618e92092febc2110f99fef624709ddd1d9b2ce9c", "ischool-pedia-v5": "7e981cac23c68bdb76fa3e1f14ed8312182e804a086723809727d7748ed57810", "manage-groups": "c2a47eaef82e7db302769aace5c9fae1b92c47dae12a9565148f73154885c2ba", "ticket-labels": "b623a3224e1f816e7006a141e245306327a0a51bdcf5abc9f438e5630879a4a9", "b2g-ai-bot": "1a614acaf0183e55de4a6c7af59cd5f92e380f268965ff777aea30d1c84c4c71", "ai-bot-student": "f7339a52f25424991680ba0ab04553a8e57f5d3298d9bc8d07dbc1a769f5fc11", "selfpaced-student": "aa3a640e2000ca48f1c6f41ada63616d1121d0548fac920dc455cc378586f81e", "selfpaced-student-v2": "40e670f01159e5d708061950e5b5bca21a1ffc1677fd10659ceccccfa956c40d", "selfpaced-admin": "107a02ec35b09fb321bcf1941c25822bac8f9883692ce8851fcfe9b7c91d4291", "selfpaced-deci-dashboard": "60f098e53a7e6c2715a4dc6815b2e3590826cf2bf48ca9fe2c304f0f6cab0f87", "startup-teen-dcc": "3bb4b5bc170790d6b87c50e825d5227c5356fea9544f648584ca13bee1f7a5bb", "cs-ischool-connect": "bdfc765c9adddeef19219d3dc72c15620c284c44f563690c5ecb6bd428d9210f"};
  var NAMES = {"reports-gen": "Student Reports Generator", "sessions-groups": "Sessions Bulk Actions \u2013 Groups", "sessions-conclusion": "Sessions Conclusion Report", "ischool-pedia": "iSchool-Pedia Prototype V2", "session-cover-bot": "Session Cover Bot", "hr-policy-engine": "B2G HR Policy Engine", "cs-ticketing-dashboard": "iSchool CS Ticketing Dashboard", "live-monitoring": "iSchool Live Monitoring", "student-profile-contact": "Student Profile \u2013 Contact Change Request", "student-profile-v2": "Student Profile \u2013 Redesigned V2", "ischool-pedia-v5": "iSchool-Pedia Prototype V5", "manage-groups": "Manage Groups", "ticket-labels": "Support Ticket Labels", "b2g-ai-bot": "iSchool B2G AI Bot", "ai-bot-student": "iSchool AI Bot - Student Demo", "selfpaced-student": "DECI Self-paced \u2013 Student Account", "selfpaced-student-v2": "DECI Self-Learning \u2013 Student V2", "selfpaced-admin": "DECI Self-Learning \u2013 Admin", "selfpaced-deci-dashboard": "DECI Self-Learning \u2013 DECI Dashboard", "startup-teen-dcc": "Startup Teen \u2013 Dubai CommerCity Edition", "cs-ischool-connect": "CS iSchool Connect"};
  HASHES['cs-management'] = 'ff65c5c2aa524764bbefb1a4a5bd1aca9d56a4614286b8f234aad4580bd1320e';
  NAMES['cs-management'] = 'iSchool CS Management';
  HASHES['tot algeria'] = '7bc83c10c9520b49004410434bb29fa12607c04cc3024d00cdc72fed1ecc7ce3';
  NAMES['tot algeria'] = 'ToT Algeria';
  var KEY_PREFIX = 'b2g-gate:';
  var memory = {};
  var activeGate = null;

  function sha(text) {
    var data = new TextEncoder().encode(text);
    return crypto.subtle.digest('SHA-256', data).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }
  function demoFromUrl(url) { var m = String(url).match(/\/demos\/([^\/?#]+)/) || String(url).match(/^\.?\/?demos\/([^\/?#]+)/); return m ? decodeURIComponent(m[1]) : null; }
  function unlocked(demo) { if (!HASHES[demo] || memory[demo]) return true; try { return localStorage.getItem(KEY_PREFIX + demo) === HASHES[demo]; } catch (e) { return false; } }
  function remember(demo) { memory[demo] = true; try { localStorage.setItem(KEY_PREFIX + demo, HASHES[demo]); } catch (e) { } }

  var CSS = '.b2g-gate{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;overflow:auto;padding:16px;box-sizing:border-box;background:rgba(10,20,55,.55);backdrop-filter:blur(6px);font-family:"Somar Rounded","Segoe UI",system-ui,sans-serif;visibility:visible!important;direction:ltr;color-scheme:light}' +
    '.b2g-gate.full{background:linear-gradient(135deg,#0B2A6F,#056FEC)}' +
    '.b2g-gate .bx{box-sizing:border-box;background:#fff;border:0;border-radius:20px;padding:28px 28px 22px;width:min(380px,100%);box-shadow:0 20px 60px rgba(0,0,0,.25);text-align:center;color:#16215B}' +
    '.b2g-gate .lk{width:56px;height:56px;border-radius:50%;background:#EAF2FE;display:grid;place-items:center;margin:0 auto 10px;font-size:26px}' +
    '.b2g-gate h3{margin:0 0 4px;font-size:19px}.b2g-gate p{margin:0 0 16px;color:#5B6789;font-size:13.5px}' +
    '.b2g-gate input{width:100%;box-sizing:border-box;border:1.5px solid #C9D7EE;border-radius:12px;padding:11px 14px;font-size:15px;font-family:inherit;text-align:center;letter-spacing:.04em;outline:none}' +
    '.b2g-gate input:focus{border-color:#056FEC}.b2g-gate .er{color:#D23434;font-size:12.5px;min-height:18px;margin:6px 0 4px}' +
    '.b2g-gate .row{display:flex;gap:8px}.b2g-gate button{flex:1;border:0;border-radius:12px;padding:11px;font-size:14.5px;font-weight:600;font-family:inherit;cursor:pointer}' +
    '.b2g-gate .ok{background:#056FEC;color:#fff}.b2g-gate .cn{background:#EEF2F8;color:#16215B}' +
    '.b2g-gate .sh{animation:b2gsh .35s}@keyframes b2gsh{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}';
  function addStyle(txt, id) { var s = document.createElement('style'); if (id) s.id = id; s.textContent = txt; (document.head || document.documentElement).appendChild(s); return s; }

  function ask(demo, opts) {
    opts = opts || {};
    if (activeGate) { activeGate.querySelector('input').focus(); return; }
    if (!document.getElementById('b2g-gate-css')) addStyle(CSS, 'b2g-gate-css');
    var g = document.createElement('div'); g.className = 'b2g-gate' + (opts.full ? ' full' : '');
    g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'b2g-gate-title');
    g.innerHTML = '<form class="bx" autocomplete="off"><div class="lk" aria-hidden="true">&#128274;</div><h3 id="b2g-gate-title"></h3><p>Enter the password to open this demo.</p>' +
      '<input type="password" placeholder="Password" aria-label="Password" aria-describedby="b2g-gate-error" autocomplete="current-password" required autofocus><div class="er" id="b2g-gate-error" role="status" aria-live="polite"></div><div class="row">' +
      (opts.full ? '' : '<button type="button" class="cn">Cancel</button>') + '<button type="submit" class="ok">Open demo</button></div></form>';
    g.querySelector('h3').textContent = NAMES[demo] || 'Protected demo';
    var previousFocus = document.activeElement;
    var wasInert = document.body.inert;
    document.body.inert = true;
    activeGate = g;
    document.documentElement.appendChild(g); // outside <body>, so apps that rewrite the body can’t remove it
    // Legacy bundled demos replace the whole <html> element while unpacking.
    // Restore the gate and its styles before the replacement can be painted.
    var observer = new MutationObserver(function () {
      if (!document.getElementById('b2g-gate-css')) addStyle(CSS, 'b2g-gate-css');
      if (opts.full && hide && !hide.isConnected) (document.head || document.documentElement).appendChild(hide);
      if (!g.isConnected) document.documentElement.appendChild(g);
      if (document.body && !document.body.inert) document.body.inert = true;
    });
    observer.observe(document, { childList: true, subtree: true });
    var form = g.querySelector('form'), inp = g.querySelector('input'), er = g.querySelector('.er');
    setTimeout(function () { inp.focus(); }, 30);
    function close() {
      observer.disconnect();
      g.remove(); activeGate = null; document.body.inert = wasInert;
      if (previousFocus && previousFocus.focus) previousFocus.focus();
    }
    function cancel() { close(); if (opts.onCancel) opts.onCancel(); }
    var cn = g.querySelector('.cn'); if (cn) cn.onclick = cancel;
    if (!opts.full) g.addEventListener('click', function (e) { if (e.target === g) cancel(); });
    g.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !opts.full) { e.preventDefault(); e.stopPropagation(); cancel(); }
      if (e.key === 'Tab') {
        var fields = g.querySelectorAll('input, button');
        var first = fields[0], last = fields[fields.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var pending = false;
    form.onsubmit = function (e) {
      e.preventDefault();
      if (pending) return;
      if (!window.crypto || !window.crypto.subtle) { er.textContent = 'Use HTTPS or localhost to unlock this demo.'; return; }
      pending = true;
      sha('b2g:' + inp.value).then(function (h) {
        pending = false;
        if (h === HASHES[demo]) { remember(demo); close(); opts.onOk && opts.onOk(); }
        else { er.textContent = 'Wrong password — try again.'; inp.setAttribute('aria-invalid', 'true'); form.classList.remove('sh'); void form.offsetWidth; form.classList.add('sh'); inp.select(); }
      }).catch(function () {
        pending = false;
        er.textContent = 'Unable to check the password. Please try again.';
      });
    };
  }

  window.DemoGate = { ask: ask, unlocked: unlocked, demoFromUrl: demoFromUrl };

  // 1) Inside a demo page: lock the page until the password is entered (once per browser).
  var here = demoFromUrl(location.pathname);
  if (here && HASHES[here] && !unlocked(here)) {
    var hide = addStyle('body,body *{visibility:hidden!important}', 'b2g-gate-hide');
    var show = function () { ask(here, { full: true, onOk: function () { hide.remove(); } }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
  }

  // 2) On the hub: ask when a demo’s “Open Demo” or “Preview” button is clicked.
  if (!here) {
    document.addEventListener('click', function (e) {
      var el = e.target.closest && e.target.closest('a[href*="demos/"], .btn-modal');
      if (!el) return;
      var url = el.getAttribute('data-url') || el.getAttribute('href');
      var demo = demoFromUrl(url);
      if (!demo || unlocked(demo)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      ask(demo, {
        onOk: function () {
          if (el.classList.contains('btn-modal')) el.click();
          else if (el.target === '_blank') {
            var tab = window.open(el.href, '_blank');
            if (tab) tab.opener = null;
            else location.href = el.href;
          } else location.href = el.href;
        }
      });
    }, true);
  }
})();
