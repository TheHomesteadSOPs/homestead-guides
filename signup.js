/* Cloudflare Web Analytics fallback: every page should carry the beacon tag
   before </body>; this adds it to any page that is missing it. */
(function () {
  if (document.querySelector('script[src*="cloudflareinsights.com/beacon"]')) return;
  var c = document.createElement("script");
  c.defer = true;
  c.src = "https://static.cloudflareinsights.com/beacon.min.js";
  c.setAttribute("data-cf-beacon", '{"token": "75e7aeb0c8584f6683b40a43ce9f6621"}');
  document.body.appendChild(c);
})();
/* Printables nav link fallback: every page's top menu should end with
   "Printables" (/printables.html); this adds it to any page that lacks it. */
(function () {
  var nav = document.querySelector(".topnav-inner");
  if (!nav || nav.querySelector('a[href="/printables.html"]')) return;
  var a = document.createElement("a");
  a.href = "/printables.html";
  a.className = "tools";
  a.textContent = "Printables";
  nav.appendChild(a);
})();
/* Homestead Guides - email signup block.
   Modes (first one filled in wins):
     mlAccount + mlForm : MailerLite embedded form (current)
     formAction         : a plain HTML form POST endpoint
     signupUrl          : hosted signup page (a button links there)
*/
(function () {
  var CONFIG = {
    mlAccount: "2672943",
    mlForm: "2c9hBw",
    formAction: "",
    signupUrl: "",
    emailField: "email",
    heading: "Get our free homestead printables",
    text: "The Homestead Starter Pack, a first hard freeze checklist, monthly homestead to-do checklists and printable gift cards. Free when you join our email list: you go straight to the download page.",
    successUrl: "/thanks.html"
  };
  var useML = CONFIG.mlAccount && CONFIG.mlForm;
  if (!useML && !CONFIG.formAction && !CONFIG.signupUrl) return;

  function loadML() {
    if (window.ml) return;
    (function (w, d, e, u, f, l, n) {
      w[f] = w[f] || function () { (w[f].q = w[f].q || []).push(arguments); };
      l = d.createElement(e); l.async = 1; l.src = u;
      n = d.getElementsByTagName(e)[0]; n.parentNode.insertBefore(l, n);
    })(window, document, "script", "https://assets.mailerlite.com/js/universal.js", "ml");
    window.ml("account", CONFIG.mlAccount);
  }

  function build(compact) {
    var box = document.createElement("div");
    box.className = "signup-box";
    if (!compact) {
      var h = document.createElement("h3");
      h.textContent = CONFIG.heading;
      var p = document.createElement("p");
      p.textContent = CONFIG.text;
      box.appendChild(h);
      box.appendChild(p);
    }
    if (useML) {
      var d = document.createElement("div");
      d.className = "ml-embedded";
      d.setAttribute("data-form", CONFIG.mlForm);
      box.appendChild(d);
    } else if (CONFIG.formAction) {
      var f = document.createElement("form");
      f.method = "post";
      f.action = CONFIG.formAction;
      var i = document.createElement("input");
      i.type = "email";
      i.name = CONFIG.emailField;
      i.required = true;
      i.placeholder = "Your email address";
      i.setAttribute("aria-label", "Email address");
      var b = document.createElement("button");
      b.type = "submit";
      b.className = "btn";
      b.textContent = "Send me the free pack";
      f.appendChild(i);
      f.appendChild(b);
      box.appendChild(f);
    } else {
      var a = document.createElement("a");
      a.className = "btn";
      a.href = CONFIG.signupUrl;
      a.textContent = "Get the free pack";
      box.appendChild(a);
    }
    var s = document.createElement("p");
    s.className = "signup-fine";
    s.innerHTML = 'We only email about new guides and printables. Unsubscribe any time. <a href="/privacy.html">Privacy</a>';
    box.appendChild(s);
    return box;
  }

  /* After a successful MailerLite signup, send the new subscriber to the
     free printables library (thanks.html), whatever the form's own settings. */
  function watchSuccess() {
    var t0 = Date.now();
    var iv = setInterval(function () {
      var done = [].some.call(document.querySelectorAll(".signup-box .ml-form-successBody, .signup-box .row-success"), function (e) {
        return e.offsetHeight > 0;
      });
      if (done) {
        clearInterval(iv);
        setTimeout(function () { window.location.href = CONFIG.successUrl; }, 1500);
      } else if (Date.now() - t0 > 3600000) clearInterval(iv);
    }, 700);
  }

  function mount() {
    var inline = document.getElementById("signup-inline");
    /* one form per page: a page with an inline (gated download) form skips the footer box */
    var slot = inline ? null : document.getElementById("signup-slot");
    if (slot) slot.appendChild(build(false));
    if (inline) inline.appendChild(build(inline.getAttribute("data-compact") === "1"));
    if (useML && (slot || inline)) { loadML(); if (CONFIG.successUrl) watchSuccess(); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
