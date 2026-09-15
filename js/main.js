/* ══════════════════════════════════════════════════════════════════════════
   Tischlerei Wetteborn — Verhalten
   Reine Progressive Enhancement: ohne JS bleibt die Seite vollständig
   lesbar und bedienbar, die Telefonnummer erscheint als Text und das
   Formular sendet klassisch per POST.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var doc = document;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 1. Telefonlinks nur auf telefonfähigen Geräten ───────────────────────
     Der Auftrag verlangt: klickbar nur dort, wo tatsächlich telefoniert
     werden kann, sonst reine Textanzeige. Der sichere Zustand (Text) steht
     im HTML; hier wird nur aufgewertet. */

  function kannTelefonieren() {
    var uad = navigator.userAgentData;
    if (uad && typeof uad.mobile === 'boolean' && uad.mobile) return true;
    if (/Android|iPhone|iPod|Windows Phone|IEMobile|Opera Mini/i.test(navigator.userAgent)) return true;
    // Tablets und Telefone ohne UA-Kennung: grobe Zeigeeingabe ohne Hover.
    return window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  }

  function istPlatzhalter(nr) {
    // Alles, was keine Ziffer, kein Plus und kein Trennzeichen ist (z. B. das
    // X aus „+49XXXXXXXXX"), macht die Nummer zum Platzhalter.
    return /[^0-9+\s()\/.–‑-]/.test(nr);
  }

  function telefonAufwerten() {
    var felder = doc.querySelectorAll('.js-tel');
    var hinweise = doc.querySelectorAll('.js-tel-hint');
    var i;

    var rohNummer = felder.length ? (felder[0].getAttribute('data-tel') || '') : '';
    var aufwerten = kannTelefonieren() && rohNummer && !istPlatzhalter(rohNummer);

    if (!aufwerten) {
      // Kein Telefonweg per Klick: den Tipp-Hinweis entfernen, damit keine
      // Anleitung stehen bleibt, die hier nicht stimmt.
      for (i = 0; i < hinweise.length; i++) hinweise[i].hidden = true;
      if (rohNummer && istPlatzhalter(rohNummer)) {
        console.warn('[Tischlerei Wetteborn] Telefonnummer ist noch ein Platzhalter ' +
          '(data-tel="' + rohNummer + '"). Bis zum Austausch bleibt sie bewusst ' +
          'nicht klickbar. Siehe README.md.');
      }
      return;
    }

    for (i = 0; i < felder.length; i++) {
      var alt = felder[i];
      var nr = (alt.getAttribute('data-tel') || '').replace(/[^0-9+]/g, '');
      if (!nr) continue;

      var link = doc.createElement('a');
      link.href = 'tel:' + nr;
      link.className = alt.className;
      link.innerHTML = alt.innerHTML;
      link.setAttribute('aria-label', 'Anrufen: ' + (alt.textContent || '').trim());
      alt.parentNode.replaceChild(link, alt);
    }
  }

  telefonAufwerten();

  /* ── 2. Kopfzeile und Punktraster am Scroll ─────────────────────────────
     Ein gedrosselter Scroll-Handler bedient beides: die Haarlinie unter der
     Kopfzeile und den Versatz des Punktrasters. Der Versatz läuft modulo
     22px — der Rastergröße —, damit das Muster nie aus seinem Feld wandert,
     egal wie lang die Seite wird. */

  var head = doc.querySelector('.head');
  var wurzel = doc.documentElement;
  var geplant = false;

  function amScroll() {
    var y = window.scrollY;
    if (head) head.classList.toggle('is-stuck', y > 8);
    if (!reduced) wurzel.style.setProperty('--dots', (y * 0.05 % 22).toFixed(2) + 'px');

    geplant = false;
  }

  amScroll();
  window.addEventListener('scroll', function () {
    if (!geplant) { geplant = true; window.requestAnimationFrame(amScroll); }
  }, { passive: true });

  /* ── 3. Weiches Scrollen ────────────────────────────────────────────────
     Fängt nur das Mausrad ab und läuft dem Ziel nach. Tastatur, Scrollbalken
     und Sprungmarken bleiben unangetastet — sie setzen das Ziel einfach neu.
     Auf Berührungsgeräten bleibt die native Trägheit, die ist besser. */

  var feinerZeiger = window.matchMedia('(pointer: fine)').matches;

  if (feinerZeiger && !reduced) {
    // Eigenes Easing statt des nativen, sonst wird zweimal geglättet.
    wurzel.style.scrollBehavior = 'auto';

    var ziel = window.scrollY, wert = window.scrollY;
    var laeuft = false, selbst = -1;

    var grenze = function (v) {
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      return Math.max(0, Math.min(max, v));
    };

    var schritt = function () {
      wert += (ziel - wert) * 0.14;
      if (Math.abs(ziel - wert) < 0.4) { wert = ziel; laeuft = false; }
      selbst = Math.round(wert);
      window.scrollTo(0, wert);
      if (laeuft) window.requestAnimationFrame(schritt);
    };

    window.addEventListener('wheel', function (ev) {
      if (ev.ctrlKey) return;                          // Zoom nicht abfangen
      if (ev.target.closest && ev.target.closest('textarea, select')) return;

      ev.preventDefault();
      var weg = ev.deltaY * (ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? window.innerHeight : 1);
      ziel = grenze(ziel + weg);
      if (!laeuft) {
        laeuft = true;
        wert = window.scrollY;
        window.requestAnimationFrame(schritt);
      }
    }, { passive: false });

    // Kam die Bewegung von woanders her, wird das Ziel übernommen.
    window.addEventListener('scroll', function () {
      if (!laeuft && Math.abs(window.scrollY - selbst) > 2) ziel = window.scrollY;
    }, { passive: true });
  }

  /* ── 4. Kreis-Zeiger statt Mauspfeil ────────────────────────────────────
     Läuft dem Zeiger mit leichtem Nachlauf hinterher und wechselt über
     Bedienelementen in einen größeren, gefüllten Zustand. Der Ring ist
     doppelt gefaßt und trägt darum auf jedem Untergrund — der Untergrund
     muß nicht erkannt werden. */

  var zeiger = doc.querySelector('.zeiger');

  if (zeiger && feinerZeiger && !reduced) {
    wurzel.classList.add('zeiger-aktiv');

    var zx = 0, zy = 0, mx = 0, my = 0, sichtbar = false;

    var zeigerSchritt = function () {
      zx += (mx - zx) * 0.2;
      zy += (my - zy) * 0.2;
      zeiger.style.transform = 'translate3d(' + zx.toFixed(1) + 'px,' + zy.toFixed(1) + 'px,0)';
      window.requestAnimationFrame(zeigerSchritt);
    };
    window.requestAnimationFrame(zeigerSchritt);

    doc.addEventListener('pointermove', function (ev) {
      if (ev.pointerType !== 'mouse') return;
      mx = ev.clientX;
      my = ev.clientY;
      if (!sichtbar) { sichtbar = true; zx = mx; zy = my; zeiger.classList.add('is-an'); }

      var el = ev.target;
      if (!el || !el.closest) return;
      var feld = el.closest('input, textarea');
      zeiger.classList.toggle('is-text', !!feld);
      zeiger.classList.toggle('is-aktiv', !feld && !!el.closest('a, button, .js-tel, [data-hero-set]'));
    }, { passive: true });

    var verstecken = function () { sichtbar = false; zeiger.classList.remove('is-an'); };
    doc.addEventListener('pointerleave', verstecken);
    window.addEventListener('blur', verstecken);
  }

  /* ── 5. Entwurf: Umschalter für die beiden Hero-Varianten ────────────────
     Dieser Block gehört zum Entwurf und kann zusammen mit dem Umschalter
     im Markup entfernt werden, sobald eine Variante feststeht. */

  var schalter = doc.querySelectorAll('[data-hero-set]');

  function varianteSetzen(welche) {
    wurzel.dataset.hero = welche;
    try { localStorage.setItem('hero', welche); } catch (e) {}
    for (var i = 0; i < schalter.length; i++) {
      schalter[i].setAttribute('aria-pressed',
        schalter[i].getAttribute('data-hero-set') === welche ? 'true' : 'false');
    }
  }

  if (schalter.length) {
    varianteSetzen(wurzel.dataset.hero === 'b' ? 'b' : 'a');
    for (var v = 0; v < schalter.length; v++) {
      schalter[v].addEventListener('click', function () {
        varianteSetzen(this.getAttribute('data-hero-set'));
      });
    }
  }

  /* ── 6. Primärer Weg zum Formular: scrollen und Cursor setzen ──────────── */

  var scrollZiele = doc.querySelectorAll('[data-scroll]');
  for (var s = 0; s < scrollZiele.length; s++) {
    scrollZiele[s].addEventListener('click', function (ev) {
      var id = (this.getAttribute('href') || '').replace('#', '');
      var ziel = id ? doc.getElementById(id) : null;
      if (!ziel) return;

      ev.preventDefault();
      ziel.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });

      var erstes = ziel.querySelector('input, textarea');
      if (!erstes) return;
      window.setTimeout(function () {
        try { erstes.focus({ preventScroll: true }); } catch (e) { erstes.focus(); }
      }, reduced ? 0 : 520);
    });
  }

  /* ── 7. Platzhalter-Links neutralisieren ───────────────────────────────── */

  var platzLinks = doc.querySelectorAll('a[data-placeholder]');
  for (var p = 0; p < platzLinks.length; p++) {
    platzLinks[p].title = 'Diese Seite ist noch nicht angelegt — siehe README.md';
    platzLinks[p].addEventListener('click', function (ev) { ev.preventDefault(); });
  }

  /* ── 8. Anfrageformular ────────────────────────────────────────────────── */

  var form = doc.getElementById('anfrage');
  if (!form) return;

  var status = doc.getElementById('status');
  var knopf = doc.getElementById('send');
  var knopfText = form.querySelector('.js-send-label');
  var knopfWort = knopfText ? knopfText.textContent : 'Anfrage abschicken';

  var regeln = [
    {
      id: 'f-name', err: 'e-name',
      pruef: function (w) { return w.trim().length >= 2; },
      text: 'Bitte tragen Sie Ihren Namen ein, damit wir wissen, wen wir zurückrufen.'
    },
    {
      id: 'f-mail', err: 'e-mail',
      pruef: function (w) { return /^[^\s@]+@[^\s@.]+\.[^\s@]{2,}$/.test(w.trim()); },
      text: 'Diese E-Mail-Adresse ist unvollständig. Bitte im Format name@domain.de eintragen.'
    },
    {
      id: 'f-txt', err: 'e-txt',
      pruef: function (w) { return w.trim().length >= 10; },
      text: 'Bitte beschreiben Sie Ihr Vorhaben in einem Satz — ein Stichwort reicht für eine Einschätzung nicht.'
    }
  ];

  function meldung(art, text) {
    if (!status) return;
    status.hidden = false;
    status.className = 'status ' + (art === 'ok' ? 'is-ok' : 'is-bad');
    status.textContent = text;
  }

  function meldungWeg() {
    if (!status) return;
    status.hidden = true;
    status.className = 'status';
    status.textContent = '';
  }

  function feldFehler(regel, zeigen) {
    var feld = doc.getElementById(regel.id);
    var box = doc.getElementById(regel.err);
    if (!feld || !box) return;

    if (zeigen) {
      feld.setAttribute('aria-invalid', 'true');
      box.textContent = regel.text;
      box.hidden = false;
    } else {
      feld.removeAttribute('aria-invalid');
      box.textContent = '';
      box.hidden = true;
    }
  }

  // Fehler verschwindet, sobald das Feld in Ordnung ist — nicht erst beim
  // nächsten Absenden.
  regeln.forEach(function (regel) {
    var feld = doc.getElementById(regel.id);
    if (!feld) return;
    feld.addEventListener('input', function () {
      if (feld.getAttribute('aria-invalid') === 'true' && regel.pruef(feld.value)) {
        feldFehler(regel, false);
      }
    });
  });

  function pruefeAlles() {
    var erstesSchlecht = null;
    regeln.forEach(function (regel) {
      var feld = doc.getElementById(regel.id);
      if (!feld) return;
      var gut = regel.pruef(feld.value);
      feldFehler(regel, !gut);
      if (!gut && !erstesSchlecht) erstesSchlecht = feld;
    });
    return erstesSchlecht;
  }

  function sperre(an) {
    if (!knopf) return;
    knopf.disabled = an;
    if (knopfText) knopfText.textContent = an ? 'Wird gesendet …' : knopfWort;
  }

  form.addEventListener('submit', function (ev) {
    var schlecht = pruefeAlles();

    if (schlecht) {
      ev.preventDefault();
      meldung('bad', 'Bitte ergänzen Sie die markierten Felder — dann geht die Anfrage sofort raus.');
      schlecht.focus();
      return;
    }

    meldungWeg();

    // Endpoint noch nicht eingetragen: nicht ins Leere senden, sondern den
    // Anrufweg anbieten. Für die Betreiberin/den Betreiber zusätzlich ein
    // Hinweis in der Konsole.
    var ziel = form.getAttribute('action') || '';
    if (!ziel || /IHRE-FORMSPREE-ID/i.test(ziel)) {
      ev.preventDefault();
      console.warn('[Tischlerei Wetteborn] Das Formular hat noch keinen Endpoint. ' +
        'Bitte action="…" in index.html durch die eigene Formspree-URL ersetzen. ' +
        'Siehe README.md.');
      meldung('bad', 'Das Formular ist auf dieser Seite noch nicht freigeschaltet. ' +
        'Bitte rufen Sie uns an oder schreiben Sie direkt eine E-Mail — wir melden ' +
        'uns innerhalb von 24 Stunden.');
      return;
    }

    // Ohne fetch bleibt der klassische Formular-POST des Browsers stehen.
    if (!window.fetch || !window.FormData) return;

    ev.preventDefault();
    sperre(true);

    window.fetch(ziel, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    }).then(function (antwort) {
      if (!antwort.ok) throw new Error('HTTP ' + antwort.status);
      form.reset();
      regeln.forEach(function (regel) { feldFehler(regel, false); });
      meldung('ok', 'Danke — Ihre Anfrage ist angekommen. Wir melden uns innerhalb ' +
        'von 24 Stunden. Wenn es dringend ist, rufen Sie gern direkt an.');
    }).catch(function (fehler) {
      console.warn('[Tischlerei Wetteborn] Versand fehlgeschlagen:', fehler);
      meldung('bad', 'Die Anfrage konnte nicht gesendet werden. Bitte prüfen Sie Ihre ' +
        'Internetverbindung und versuchen es erneut — oder rufen Sie uns einfach an.');
    }).then(function () {
      sperre(false);
    });
  });
})();
