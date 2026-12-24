(function () {
  var C = window.DAEDALUS || {};

  // Informations à compléter
  document.querySelectorAll('[data-fill]').forEach(function (el) {
    var v = C[el.getAttribute('data-fill')];
    if (v) el.textContent = v;
  });
  // Une information vide est masquée, avec son libellé
  document.querySelectorAll('[data-si]').forEach(function (el) { if (!C[el.getAttribute('data-si')]) el.hidden = true; });
  document.querySelectorAll('[data-email]').forEach(function (el) { if (C.email) { el.href = 'mailto:' + C.email; el.textContent = C.email; } });
  document.querySelectorAll('[data-photo]').forEach(function (el) {
    var src = C['photo_' + el.getAttribute('data-photo')];
    if (src) {
      el.textContent = ''; el.removeAttribute('aria-hidden');
      var img = document.createElement('img');
      img.src = src;
      img.alt = 'Photo de ' + el.getAttribute('data-photo').replace(/^./, function (c) { return c.toUpperCase(); });
      el.appendChild(img);
    }
  });
  document.querySelectorAll('[data-whatsapp]').forEach(function (el) {
    if (C.whatsapp) {
      el.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent('Bonjour, je souhaite échanger avec vous sur une automatisation.');
      el.target = '_blank';
      el.rel = 'noopener';
    } else {
      el.hidden = true; // pas de numéro : pas de bouton
    }
  });

  // Menu
  var menu = document.getElementById('menu');
  var ouvrir = document.querySelector('[data-menu-ouvrir]');
  function fermerMenu() {
    if (!menu) return;
    menu.classList.remove('ouvert');
    document.body.style.overflow = '';
    if (ouvrir) { ouvrir.setAttribute('aria-expanded', 'false'); ouvrir.focus(); }
  }
  if (menu && ouvrir) {
    ouvrir.addEventListener('click', function () {
      menu.classList.add('ouvert');
      document.body.style.overflow = 'hidden';
      ouvrir.setAttribute('aria-expanded', 'true');
      var f = menu.querySelector('[data-menu-fermer]');
      if (f) f.focus();
    });
    menu.querySelectorAll('[data-menu-fermer],[data-menu-lien]').forEach(function (b) { b.addEventListener('click', fermerMenu); });
    menu.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermerMenu(); });
  }

  // Calculateur
  var calc = document.querySelector('[data-calculateur]');
  if (calc) {
    var s = { minutes: 15, fois: 12 };
    var pas = { minutes: 5, fois: 1 };
    var min = { minutes: 5, fois: 1 };
    var lien = calc.querySelector('[data-joindre-calcul]');
    var rendre = function () {
      var h = Math.round(s.minutes * s.fois * 45 / 60);
      calc.querySelector('[data-val="minutes"]').textContent = s.minutes;
      calc.querySelector('[data-val="fois"]').textContent = s.fois;
      calc.querySelector('[data-val="heures"]').textContent = h;
      calc.querySelector('[data-val="jours"]').textContent = Math.round(h / 7);
      if (lien) lien.href = 'besoin.html?minutes=' + s.minutes + '&fois=' + s.fois;
    };
    calc.querySelectorAll('[data-plus]').forEach(function (b) {
      b.addEventListener('click', function () { var k = b.getAttribute('data-plus'); s[k] += pas[k]; rendre(); });
    });
    calc.querySelectorAll('[data-moins]').forEach(function (b) {
      b.addEventListener('click', function () { var k = b.getAttribute('data-moins'); s[k] = Math.max(min[k], s[k] - pas[k]); rendre(); });
    });
    rendre();
  }

  /* Animation d'arrivée : les tâches s'automatisent une par une, puis le compteur d'heures monte */
  var intro = document.documentElement.classList.contains('intro');
  var fil = document.querySelectorAll('.hero .activite li');
  if (intro && fil.length && 'IntersectionObserver' in window) {
    fil.forEach(function (li) { li.classList.add('attente'); });
    var hz = document.querySelector('[data-calculateur] [data-val="heures"]'), jz = document.querySelector('[data-calculateur] [data-val="jours"]');
    var vraiesValeurs = hz && jz ? [hz.textContent, jz.textContent] : null;
    if (vraiesValeurs) { hz.textContent = '0'; jz.textContent = '0'; }
    var lance = false;
    var demarrer = function () {
      if (lance) return; lance = true;
      fil.forEach(function (li, i) {
        var etat = li.querySelector('.etat'), texte = etat ? etat.textContent : '', perso = li.classList.contains('focus');
        setTimeout(function () {
          li.classList.remove('attente');
          if (!etat) return;
          if (perso) { etat.classList.add('etat--appel'); return; }
          etat.classList.add('etat--encours'); etat.textContent = 'En cours';
          setTimeout(function () {
            etat.classList.remove('etat--encours'); etat.textContent = texte; etat.classList.add('etat--fait');
            setTimeout(function () { etat.classList.remove('etat--fait'); }, 900);
          }, 650);
        }, i * 650);
      });
      var h = document.querySelector('[data-calculateur] [data-val="heures"]'), j = document.querySelector('[data-calculateur] [data-val="jours"]');
      if (h && j) {
        var cibleH = parseInt(vraiesValeurs[0], 10) || 0, cibleJ = parseInt(vraiesValeurs[1], 10) || 0, t0 = null;
        var pas = function (t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3);
          if (h.getAttribute('data-touche')) return;
          h.textContent = Math.round(cibleH * e); j.textContent = Math.round(cibleJ * e);
          if (p < 1) requestAnimationFrame(pas);
        };
        setTimeout(function () { requestAnimationFrame(pas); }, fil.length * 650);
        document.querySelectorAll('[data-calculateur] button').forEach(function (b) { b.addEventListener('click', function () { h.setAttribute('data-touche', '1'); }); });
      }
    };
    var obs = new IntersectionObserver(function (entrees) {
      if (entrees.some(function (e) { return e.isIntersecting; })) { setTimeout(demarrer, Math.max(0, 1500 - performance.now())); obs.disconnect(); }
    }, { threshold: 0.35 });
    obs.observe(document.querySelector('.hero .tableau'));
  }
})();
