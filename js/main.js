/* ══════════════════════════════════════════════════════════════════════════
   Tischlerei Wetteborn: Verhalten
   Reine Progressive Enhancement: ohne JS bleibt die Seite vollständig
   lesbar und bedienbar, die Telefonnummer erscheint als Text und das
   Formular sendet klassisch per POST.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var doc = document;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 1. Telefonnummer als Wähl-Link ──────────────────────────────────────
     Auf Wunsch des Auftraggebers (10.12.2026) ist jede Telefonnummer auf
     jedem Gerät ein tel:-Link, der direkt wählt; auf dem Rechner öffnet er
     die Telefon-App (FaceTime, Teams, Handy-Verknüpfung). Früher galt: nur
     auf Geräten mit Telefonfunktion. Im HTML steht die Nummer als Text, hier
     wird sie aufgewertet. */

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
    var aufwerten = rohNummer && !istPlatzhalter(rohNummer);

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
     22px, der Rastergröße, damit das Muster nie aus seinem Feld wandert,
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

  /* Gescrollt wird nativ. Eine eigene Mausrad-Glättung würde die
     Scroll-Einstellungen des Betriebssystems überschreiben. */

  /* ── 3. Kreis-Zeiger statt Mauspfeil ────────────────────────────────────
     Läuft dem Zeiger mit leichtem Nachlauf hinterher und wechselt über
     Bedienelementen in einen größeren, gefüllten Zustand. Der Ring ist
     doppelt gefaßt und trägt darum auf jedem Untergrund, der Untergrund
     muß nicht erkannt werden. Die Bildschleife läuft nur, solange der Kreis
     seinem Ziel nachläuft; steht die Maus still, ruht auch die Schleife. */

  var feinerZeiger = window.matchMedia('(pointer: fine)').matches;
  var zeiger = doc.querySelector('.zeiger');

  if (zeiger && feinerZeiger && !reduced) {
    wurzel.classList.add('zeiger-aktiv');

    var zx = 0, zy = 0, mx = 0, my = 0, sichtbar = false, zeigerLaeuft = false;

    var zeigerSchritt = function () {
      zx += (mx - zx) * 0.2;
      zy += (my - zy) * 0.2;
      if (Math.abs(mx - zx) < 0.1 && Math.abs(my - zy) < 0.1) { zx = mx; zy = my; zeigerLaeuft = false; }
      zeiger.style.transform = 'translate3d(' + zx.toFixed(1) + 'px,' + zy.toFixed(1) + 'px,0)';
      if (zeigerLaeuft) window.requestAnimationFrame(zeigerSchritt);
    };

    doc.addEventListener('pointermove', function (ev) {
      if (ev.pointerType !== 'mouse') return;
      mx = ev.clientX;
      my = ev.clientY;
      if (!sichtbar) { sichtbar = true; zx = mx; zy = my; zeiger.classList.add('is-an'); }
      if (!zeigerLaeuft) { zeigerLaeuft = true; window.requestAnimationFrame(zeigerSchritt); }

      var el = ev.target;
      if (!el || !el.closest) return;
      var feld = el.closest('input, textarea');
      zeiger.classList.toggle('is-text', !!feld);
      // Nur echte Bedienelemente. Eine nicht aufgewertete Nummer (<span>) ist
      // Text und darf keinen Klick versprechen.
      // Im Farbwahl-Feld (Vorschau-Werkzeug) bleibt der Kreis klein, damit er
      // die Farbknöpfe nicht verdeckt.
      zeiger.classList.toggle('is-aktiv', !feld && !!el.closest('a[href], button, select') && !el.closest('.farbwahl'));
    }, { passive: true });

    var verstecken = function () { sichtbar = false; zeiger.classList.remove('is-an'); };
    doc.addEventListener('pointerleave', verstecken);
    window.addEventListener('blur', verstecken);
  }

  /* ── 4. Primärer Weg zum Formular: scrollen und Cursor setzen ──────────── */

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

  /* ── 5. Karte erst auf Klick laden ───────────────────────────────────────
     Ein fest eingebundener Kartenrahmen überträgt bei jedem Seitenaufruf die
     IP des Besuchers an den Kartenanbieter und wäre damit
     einwilligungspflichtig. Der Rahmen wird darum erst auf Klick erzeugt.
     Ohne JavaScript bleibt im Markup der Link auf die Karte stehen, es geht
     also nichts verloren. */

  var karte = doc.getElementById('karte');
  var karteKnopf = karte ? karte.querySelector('[data-karte-laden]') : null;

  if (karte && karteKnopf && karte.getAttribute('data-karte')) {
    karteKnopf.addEventListener('click', function () {
      // Den Direktlink aus dem Markup übernehmen, er bleibt unter der Karte
      // stehen: falls OpenStreetMap nicht antwortet, ist er der Ausweg.
      var direkt = karte.querySelector('a[href*="openstreetmap.org"]');

      var rahmen = doc.createElement('iframe');
      rahmen.title = 'Karte mit dem Standort der Tischlerei Wetteborn in Freden';
      rahmen.referrerPolicy = 'no-referrer';

      var stand = doc.createElement('p');
      stand.className = 'karte__status';
      stand.setAttribute('role', 'status');
      stand.textContent = 'Karte wird von OpenStreetMap geladen …';

      var frist = window.setTimeout(function () {
        stand.textContent = 'Die Karte lädt gerade nicht. Über den Link darunter ' +
          'öffnen Sie sie direkt bei OpenStreetMap.';
      }, 12000);

      // src vor dem Einhängen setzen: ein leeres iframe meldet sonst sofort
      // "load" für about:blank, und der Ladehinweis verschwindet zu früh.
      rahmen.src = karte.getAttribute('data-karte');
      rahmen.addEventListener('load', function () {
        window.clearTimeout(frist);
        stand.hidden = true;
      });

      karte.textContent = '';
      karte.appendChild(rahmen);
      karte.appendChild(stand);
      if (direkt) {
        var zeile = doc.createElement('p');
        zeile.className = 'karte__alt';
        direkt.textContent = 'Karte bei OpenStreetMap öffnen';
        zeile.appendChild(direkt);
        karte.appendChild(zeile);
      }

      // Der Knopf ist weg; der Fokus geht an die Karte statt an den
      // Seitenanfang.
      try { rahmen.focus({ preventScroll: true }); } catch (e) { rahmen.focus(); }
    });
  }

  /* ── Farbwahl (Vorschau-Werkzeug, VOR DEM LIVEGANG ENTFERNEN) ─────────────
     Zum Ausprobieren der Akzentfarbe durch den Auftraggeber. Solange die
     Seite nicht veröffentlicht ist, erscheint das Feld auf jeder Seite
     (FARBWAHL_IMMER). Auf dem Handy startet es eingeklappt.
     ?akzent=RRGGBB setzt eine Farbe. Die Wahl wandert über die Adresse von
     Seite zu Seite (interne Links bekommen den Parameter angehängt); im
     Browser wird nichts gespeichert, wie es die Datenschutzerklärung zusagt.
     Die Schrift auf dem Akzent wird automatisch weiß oder dunkel, je
     nachdem, was den höheren Kontrast hat. Siehe README.md. */

  var FARBWAHL_IMMER = true;

  (function farbwahl() {
    var params = new URLSearchParams(window.location.search);
    var aktiv = FARBWAHL_IMMER || params.has('farbwahl');
    var start = (params.get('akzent') || '').replace(/[^0-9a-f]/gi, '');
    if (!aktiv && !start) return;

    var DUNKEL = '#1F2A2B';
    var farben = [
      ['Bernstein (aktuell)', '#E9A23B'],
      ['Senfgelb', '#D9A21E'],
      ['Ocker', '#C8912A'],
      ['Gold', '#D4AF37'],
      ['Terrakotta', '#B85A35'],
      ['Gebranntes Orange', '#C2571A'],
      ['Koralle', '#E9765B'],
      ['Kupfer', '#A6561A'],
      ['Logo-Rot', '#E31C22'],
      ['Nur Petrol', '#004249']
    ];

    function lum(hex) {
      var c = [0, 2, 4].map(function (i) {
        var x = parseInt(hex.slice(1 + i, 3 + i), 16) / 255;
        return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    }
    function kontrast(a, b) {
      var x = lum(a), y = lum(b);
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    }
    // Hover-Ton: dieselbe Farbe, 12 % dunkler.
    function dunkler(hex) {
      return '#' + [0, 2, 4].map(function (i) {
        var v = Math.round(parseInt(hex.slice(1 + i, 3 + i), 16) * 0.88);
        return ('0' + v.toString(16)).slice(-2);
      }).join('');
    }

    var anzeige = null;
    function setze(hex) {
      hex = hex.toUpperCase();
      var kWeiss = kontrast(hex, '#FFFFFF'), kDunkel = kontrast(hex, DUNKEL);
      var schrift = kWeiss >= kDunkel ? '#FFFFFF' : DUNKEL;
      var k = Math.max(kWeiss, kDunkel);
      var root = doc.documentElement.style;
      root.setProperty('--akzent', hex);
      root.setProperty('--akzent-tief', dunkler(hex));
      root.setProperty('--auf-akzent', schrift);
      if (anzeige) {
        anzeige.textContent = hex + ' · Schrift ' + (schrift === '#FFFFFF' ? 'weiß' : 'dunkel') +
          ' · Kontrast ' + k.toFixed(1).replace('.', ',') + ':1' + (k < 4.5 ? ' (zu schwach)' : '');
      }
      var knoepfe = doc.querySelectorAll('.farbwahl__f');
      for (var i = 0; i < knoepfe.length; i++) {
        knoepfe[i].setAttribute('aria-pressed', knoepfe[i].getAttribute('data-hex') === hex ? 'true' : 'false');
      }
      // Wahl über die Adresse an alle internen Links weitergeben.
      var links = doc.querySelectorAll('a[href*=".html"]');
      for (var j = 0; j < links.length; j++) {
        var url = new URL(links[j].getAttribute('href'), window.location.href);
        if (url.origin !== window.location.origin) continue;
        if (aktiv && !FARBWAHL_IMMER) url.searchParams.set('farbwahl', '');
        url.searchParams.set('akzent', hex.slice(1));
        links[j].setAttribute('href', url.pathname.split('/').pop() + url.search.replace('farbwahl=', 'farbwahl') + url.hash);
      }
      if (window.history && window.history.replaceState) {
        var hier = new URL(window.location.href);
        hier.searchParams.set('akzent', hex.slice(1));
        window.history.replaceState(null, '', hier.pathname + hier.search.replace('farbwahl=', 'farbwahl') + hier.hash);
      }
    }

    if (aktiv) {
      var stil = doc.createElement('style');
      stil.textContent =
        // z-index unter dem Kreis-Zeiger (9999), sonst verschwindet der Zeiger über dem Feld.
        '.farbwahl{position:fixed;right:16px;bottom:16px;z-index:9990;width:min(320px,calc(100vw - 32px));' +
        'padding:14px 16px 16px;background:#fff;border:1px solid var(--linie-kraft);border-radius:3px;' +
        'box-shadow:0 8px 24px -12px rgba(0,66,73,.45);font:400 .875rem/1.4 var(--sans);color:var(--text)}' +
        '.farbwahl__kopf{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}' +
        '.farbwahl__t{font-weight:700;color:var(--petrol-tief)}' +
        '.farbwahl__raster{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}' +
        '.farbwahl__f{height:44px;border:1px solid var(--linie-kraft);border-radius:2px;cursor:pointer}' +
        '.farbwahl__f[aria-pressed=true]{outline:2px solid var(--petrol-nacht);outline-offset:2px}' +
        '.farbwahl__name{margin-top:10px;min-height:1.4em;font-weight:600}' +
        '.farbwahl__info{color:var(--text-mut);font-size:.8125rem}' +
        '.farbwahl__frei{display:flex;align-items:center;gap:8px;margin-top:10px}' +
        '.farbwahl__frei input{width:44px;height:44px;padding:0;border:1px solid var(--linie-kraft);background:none;cursor:pointer}' +
        '.farbwahl__x{min-height:44px;padding:0 10px;font:600 .8125rem var(--sans);color:var(--petrol-tief);' +
        'background:none;border:1px solid var(--linie-kraft);border-radius:2px;cursor:pointer}' +
        '.farbwahl.is-zu{padding-bottom:14px}' +
        '.farbwahl.is-zu .farbwahl__kopf{margin-bottom:0}' +
        '.farbwahl.is-zu .farbwahl__inhalt{display:none}';
      doc.head.appendChild(stil);

      var feld = doc.createElement('section');
      feld.className = 'farbwahl';
      feld.setAttribute('aria-label', 'Akzentfarbe testen');
      feld.innerHTML =
        '<div class="farbwahl__kopf"><span class="farbwahl__t">Akzentfarbe testen</span>' +
        '<button type="button" class="farbwahl__x" data-zu aria-expanded="true">Einklappen</button></div>' +
        '<div class="farbwahl__inhalt" id="farbwahl-inhalt">' +
        '<div class="farbwahl__raster"></div>' +
        '<p class="farbwahl__name" aria-live="polite"></p>' +
        '<p class="farbwahl__info"></p>' +
        '<div class="farbwahl__frei"><input type="color" aria-label="Eigene Farbe wählen">' +
        '<span>Eigene Farbe</span></div></div>';
      var raster = feld.querySelector('.farbwahl__raster');
      var name = feld.querySelector('.farbwahl__name');
      anzeige = feld.querySelector('.farbwahl__info');
      var frei = feld.querySelector('input[type=color]');

      farben.forEach(function (f) {
        var b = doc.createElement('button');
        b.type = 'button';
        b.className = 'farbwahl__f';
        b.style.background = f[1];
        b.title = f[0] + ' ' + f[1];
        b.setAttribute('aria-label', f[0] + ' ' + f[1]);
        b.setAttribute('data-hex', f[1]);
        b.addEventListener('click', function () { name.textContent = f[0]; frei.value = f[1].toLowerCase(); setze(f[1]); });
        raster.appendChild(b);
      });
      frei.addEventListener('input', function () { name.textContent = 'Eigene Farbe'; setze(frei.value); });
      // Einklappen statt Schließen: das Feld bleibt als kleine Leiste stehen
      // und lässt sich jederzeit wieder öffnen.
      var umschalter = feld.querySelector('[data-zu]');
      umschalter.setAttribute('aria-controls', 'farbwahl-inhalt');
      var klappe = function (zu) {
        feld.classList.toggle('is-zu', zu);
        umschalter.setAttribute('aria-expanded', zu ? 'false' : 'true');
        umschalter.textContent = zu ? 'Öffnen' : 'Einklappen';
      };
      umschalter.addEventListener('click', function () { klappe(!feld.classList.contains('is-zu')); });
      // Auf dem Handy startet es eingeklappt, damit es keinen Inhalt verdeckt.
      if (window.matchMedia('(max-width: 699px)').matches) klappe(true);
      doc.body.appendChild(feld);

      var startHex = start ? '#' + start.toUpperCase() : '#E9A23B';
      var bekannt = farben.filter(function (f) { return f[1] === startHex; })[0];
      name.textContent = bekannt ? bekannt[0] : 'Eigene Farbe';
      frei.value = startHex.toLowerCase();
      setze(startHex);
    } else if (/^[0-9a-f]{6}$/i.test(start)) {
      setze('#' + start);
    }
  })();

  /* ── 6. Anfrageformular ────────────────────────────────────────────────── */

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
      text: 'Bitte tragen Sie Ihren Namen ein, damit wir wissen, mit wem wir sprechen.'
    },
    {
      id: 'f-mail', err: 'e-mail',
      pruef: function (w) { return /^[^\s@]+@[^\s@.]+\.[^\s@]{2,}$/.test(w.trim()); },
      text: 'Diese E-Mail-Adresse ist unvollständig. Bitte tragen Sie sie im Format name@beispiel.de ein.'
    },
    {
      id: 'f-thema', err: 'e-thema',
      // Auswahlliste: leer heißt „Bitte wählen …" steht noch.
      pruef: function (w) { return w.trim().length > 0; },
      text: 'Bitte wählen Sie aus, worum es geht. Passt nichts, nehmen Sie „Etwas anderes".'
    },
    {
      id: 'f-txt', err: 'e-txt',
      pruef: function (w) { return w.trim().length >= 10; },
      text: 'Bitte beschreiben Sie Ihr Vorhaben in einem Satz. Ein Stichwort reicht für eine Einschätzung nicht.'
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

  // Fehler verschwindet, sobald das Feld in Ordnung ist, nicht erst beim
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
      meldung('bad', 'Bitte ergänzen Sie die markierten Felder. Dann können Sie die Anfrage abschicken.');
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
        'Bitte action="…" in index.html UND kontakt.html durch die eigene ' +
        'Formspree-URL ersetzen. Siehe README.md.');
      meldung('bad', 'Das Formular ist auf dieser Seite noch nicht freigeschaltet. ' +
        'Bitte rufen Sie uns an unter 05184 / 359 oder schreiben Sie direkt an ' +
        'info@tischlereiwetteborn.de.');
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
      meldung('ok', 'Danke, Ihre Anfrage ist angekommen. Wir melden uns bei Ihnen. ' +
        'Wenn es dringend ist, rufen Sie gern direkt an.');
    }).catch(function (fehler) {
      console.warn('[Tischlerei Wetteborn] Versand fehlgeschlagen:', fehler);
      meldung('bad', 'Die Anfrage konnte nicht gesendet werden. Bitte prüfen Sie Ihre ' +
        'Internetverbindung und versuchen es erneut, oder rufen Sie uns einfach an.');
    }).then(function () {
      sperre(false);
    });
  });
})();
