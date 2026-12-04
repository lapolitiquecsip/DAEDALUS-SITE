(function () {
  var C = window.DAEDALUS || {};

  // Informations à compléter
  document.querySelectorAll('[data-fill]').forEach(function (el) {
    var v = C[el.getAttribute('data-fill')];
    if (v) el.textContent = v;
  });
  document.querySelectorAll('[data-photo]').forEach(function (el) {
    var src = C['photo_' + el.getAttribute('data-photo')];
    if (src) {
      el.textContent = '';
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
      el.href = 'besoin.html';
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
})();
