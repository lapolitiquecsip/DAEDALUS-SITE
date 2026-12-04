(function () {
  var C = window.DAEDALUS || {};
  var CLE = 'daedalus-besoin';
  var form = document.getElementById('questionnaire');
  var zone = document.getElementById('q-contenu');
  var erreur = document.getElementById('q-erreur');
  var btnRetour = document.getElementById('q-retour');
  var btnSuivant = document.getElementById('q-suivant');
  var nav = document.getElementById('q-nav');

  var d = { etape: 0, pour: '', activite: '', taches: [], description: '', minutes: 15, fois: 12, outils: [], outils_autre: '',
            prenom: '', nom: '', email: '', entreprise: '', telephone: '', consentement: false, envoye: false };
  try { Object.assign(d, JSON.parse(localStorage.getItem(CLE) || '{}')); } catch (e) {}
  var params = new URLSearchParams(location.search);
  if (params.get('minutes')) d.minutes = Math.max(5, parseInt(params.get('minutes'), 10) || 15);
  if (params.get('fois')) d.fois = Math.max(1, parseInt(params.get('fois'), 10) || 12);
  if (d.envoye) d.etape = 7;

  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ico(id) { return '<span class="tuile"><svg class="ico"><use href="#' + id + '"/></svg></span>'; }
  function option(type, name, val, titre, sous, icone, coche) {
    return '<label class="option"><input type="' + type + '" name="' + name + '" value="' + esc(val) + '"' + (coche ? ' checked' : '') + '>' +
      (icone ? ico(icone) : '') + '<span class="option__txt"><strong>' + esc(titre) + '</strong>' + (sous ? '<span>' + esc(sous) + '</span>' : '') + '</span></label>';
  }
  function heures() { return Math.round(d.minutes * d.fois * 45 / 60); }

  var ACT_PRO = [['Commerce', 'Boutique, vente'], ['Restauration', 'Restaurant, café, traiteur'], ['Artisanat et BTP', 'Travaux, réparation'],
    ['Immobilier', 'Agence, gestion'], ['Beauté et bien-être', 'Salon, institut'], ['Services aux entreprises', 'Conseil, comptabilité'], ['Autre', '']];
  var ACT_PERSO = [['E-mails et administratif', ''], ['Factures et budget', ''], ['Agenda et rendez-vous', ''], ['Autre', '']];
  var TACHES = [['Relancer des devis', 'i-send'], ['Traiter les factures', 'i-receipt'], ['Trier les demandes clients', 'i-inbox'],
    ['Gérer les rendez-vous', 'i-calendar'], ['Recopier des données', 'i-sheet'], ['Autre', 'i-dots']];
  var OUTILS = [['Gmail', 'i-mail'], ['Outlook', 'i-mail'], ['Google Agenda', 'i-calendar'], ['Excel', 'i-sheet'], ['Google Sheets', 'i-sheet'],
    ['Notion', 'i-file'], ['WhatsApp', 'i-wa'], ['Logiciel de caisse', 'i-receipt'], ['Logiciel de facturation', 'i-receipt']];

  var etapes = [
    { titre: 'C’est pour qui ?', aide: 'Pour adapter les questions suivantes.', rendu: function () {
        return '<div class="choix">' + option('radio', 'pour', 'entreprise', 'Mon entreprise', 'Commerce, TPE, indépendant', 'i-building', d.pour === 'entreprise') +
          option('radio', 'pour', 'particulier', 'Moi, à titre personnel', 'Vie quotidienne, administratif', 'i-user', d.pour === 'particulier') + '</div>';
      }, lire: function () { var r = form.querySelector('input[name=pour]:checked'); d.pour = r ? r.value : ''; return d.pour ? '' : 'Choisissez une réponse.'; } },
    { titre: function () { return d.pour === 'particulier' ? 'Qu’aimeriez-vous automatiser ?' : 'Quelle est votre activité ?'; }, aide: 'Une seule réponse.', rendu: function () {
        var l = d.pour === 'particulier' ? ACT_PERSO : ACT_PRO;
        return '<div class="choix">' + l.map(function (a) { return option('radio', 'activite', a[0], a[0], a[1], '', d.activite === a[0]); }).join('') + '</div>';
      }, lire: function () { var r = form.querySelector('input[name=activite]:checked'); d.activite = r ? r.value : ''; return d.activite ? '' : 'Choisissez une réponse.'; } },
    { titre: 'Quelles tâches vous prennent du temps ?', aide: 'Plusieurs réponses possibles.', rendu: function () {
        return '<div class="choix">' + TACHES.map(function (t) { return option('checkbox', 'taches', t[0], t[0], '', t[1], d.taches.indexOf(t[0]) > -1); }).join('') + '</div>';
      }, lire: function () { d.taches = [].map.call(form.querySelectorAll('input[name=taches]:checked'), function (i) { return i.value; }); return d.taches.length ? '' : 'Choisissez au moins une tâche.'; } },
    { titre: 'Racontez-nous la tâche', aide: 'Comme vous l’expliqueriez à un nouveau collègue : qui fait quoi, avec quel outil, à quel moment.', rendu: function () {
        return '<div class="champ"><label for="description">Description</label><textarea id="description" name="description" placeholder="Chaque lundi, je reprends les devis de la semaine dans Excel et je relance ceux qui n’ont pas répondu…">' + esc(d.description) + '</textarea></div>';
      }, lire: function () { d.description = form.description.value.trim(); return d.description.length >= 15 ? '' : 'Quelques phrases suffisent (15 caractères minimum).'; } },
    { titre: 'Combien de temps y passez-vous ?', aide: 'Une estimation suffit.', rendu: function () {
        return '<div class="q__temps" data-temps>' +
          '<div class="compteur"><span class="compteur__label" id="l-min">Minutes par tâche</span><span class="compteur__ctrl" role="group" aria-labelledby="l-min"><button type="button" data-k="minutes" data-p="-5" aria-label="Moins de minutes">−</button><span class="compteur__val">' + d.minutes + '</span><button type="button" data-k="minutes" data-p="5" aria-label="Plus de minutes">+</button></span></div>' +
          '<div class="compteur"><span class="compteur__label" id="l-fois">Fois par semaine</span><span class="compteur__ctrl" role="group" aria-labelledby="l-fois"><button type="button" data-k="fois" data-p="-1" aria-label="Moins de fois">−</button><span class="compteur__val">' + d.fois + '</span><button type="button" data-k="fois" data-p="1" aria-label="Plus de fois">+</button></span></div>' +
          '<p class="resultat grad-rose" aria-live="polite">' + heures() + '&#8239;h</p><p class="resultat__detail" style="margin-bottom:0">par an, soit environ ' + Math.round(heures() / 7) + ' journées de 7&#8239;h sur 45 semaines.</p></div>';
      }, apres: function () {
        zone.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () {
          var k = b.getAttribute('data-k'); d[k] = Math.max(k === 'minutes' ? 5 : 1, d[k] + parseInt(b.getAttribute('data-p'), 10)); sauver(); afficher();
        }); });
      }, lire: function () { return ''; } },
    { titre: 'Quels outils utilisez-vous ?', aide: 'Plusieurs réponses possibles. Nous travaillons avec ce que vous avez déjà.', rendu: function () {
        return '<div class="choix">' + OUTILS.map(function (o) { return option('checkbox', 'outils', o[0], o[0], '', o[1], d.outils.indexOf(o[0]) > -1); }).join('') + '</div>' +
          '<div class="champ" style="margin-top:18px"><label for="outils_autre">Autres outils (facultatif)</label><input id="outils_autre" name="outils_autre" value="' + esc(d.outils_autre) + '"></div>';
      }, lire: function () { d.outils = [].map.call(form.querySelectorAll('input[name=outils]:checked'), function (i) { return i.value; }); d.outils_autre = form.outils_autre.value.trim(); return ''; } },
    { titre: 'Comment vous joindre ?', aide: 'Pour préparer l’appel et vous envoyer la confirmation.', rendu: function () {
        return '<div class="champs-2"><div class="champ"><label for="prenom">Prénom</label><input id="prenom" name="prenom" autocomplete="given-name" required value="' + esc(d.prenom) + '"></div>' +
          '<div class="champ"><label for="nom">Nom</label><input id="nom" name="nom" autocomplete="family-name" value="' + esc(d.nom) + '"></div></div>' +
          '<div class="champ"><label for="email">E-mail</label><input id="email" name="email" type="email" autocomplete="email" required value="' + esc(d.email) + '"></div>' +
          (d.pour === 'entreprise' ? '<div class="champ"><label for="entreprise">Entreprise</label><input id="entreprise" name="entreprise" autocomplete="organization" value="' + esc(d.entreprise) + '"></div>' : '') +
          '<div class="champ"><label for="telephone">Téléphone (facultatif)</label><input id="telephone" name="telephone" type="tel" autocomplete="tel" value="' + esc(d.telephone) + '"></div>' +
          '<label class="consent"><input type="checkbox" name="consentement"' + (d.consentement ? ' checked' : '') + '><span>J’accepte que DAEDALUS utilise ces informations pour me recontacter au sujet de ma demande. <a href="confidentialite.html" target="_blank">Politique de confidentialité</a></span></label>';
      }, lire: function () {
        d.prenom = form.prenom.value.trim(); d.nom = form.nom.value.trim(); d.email = form.email.value.trim();
        d.entreprise = form.entreprise ? form.entreprise.value.trim() : ''; d.telephone = form.telephone.value.trim();
        d.consentement = form.consentement.checked;
        if (!d.prenom) return 'Indiquez votre prénom.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return 'Indiquez une adresse e-mail valide.';
        if (!d.consentement) return 'Cochez la case pour que nous puissions vous recontacter.';
        return '';
      } },
    { titre: function () { return C.reservation ? 'Choisissez votre créneau' : 'Demande envoyée'; }, aide: 'Votre demande est bien reçue. L’appel dure 30 min, gratuit, en visio ou par téléphone.', rendu: function () {
        if (C.reservation) {
          var u = C.reservation + (C.reservation.indexOf('?') > -1 ? '&' : '?') + 'name=' + encodeURIComponent((d.prenom + ' ' + d.nom).trim()) + '&email=' + encodeURIComponent(d.email);
          return '<div class="reservation"><iframe src="' + esc(u) + '" title="Prise de rendez-vous" loading="lazy"></iframe></div>';
        }
        return '<div class="carte encart"><p style="display:flex;gap:12px;align-items:flex-start"><svg class="ico" style="width:24px;height:24px;margin-top:2px"><use href="#i-check"/></svg><span>Merci ' + esc(d.prenom) + ', votre demande est envoyée. Nous vous écrivons à <strong>' + esc(d.email) + '</strong> pour fixer le créneau.</span></p></div>';
      }, apres: function () {
        zone.insertAdjacentHTML('beforeend', '<p style="margin-top:24px"><button type="button" class="btn btn--verre btn--petit" data-nouvelle>Faire une autre demande</button></p>');
        zone.querySelector('[data-nouvelle]').addEventListener('click', function () { try { localStorage.removeItem(CLE); } catch (e) {} location.href = 'besoin.html'; });
      }, lire: function () { return ''; } }
  ];

  function afficher() {
    var e = etapes[d.etape];
    var titre = typeof e.titre === 'function' ? e.titre() : e.titre;
    zone.innerHTML = '<h1 class="q__titre">' + titre.replace(' ?', '&#8239;?') + '</h1><p class="q__aide">' + (typeof e.aide === 'function' ? e.aide() : e.aide).replace(' :', '&#8239;:') + '</p>' + e.rendu();
    if (e.apres) e.apres();
    erreur.textContent = '';
    document.getElementById('q-etape').textContent = 'Étape ' + (d.etape + 1) + ' sur ' + etapes.length;
    document.getElementById('q-barre').style.width = ((d.etape + 1) / etapes.length * 100) + '%';
    btnRetour.style.visibility = d.etape === 0 || d.etape === 7 ? 'hidden' : 'visible';
    nav.style.display = d.etape === 7 ? 'none' : 'flex';
    btnSuivant.textContent = d.etape === 6 ? 'Envoyer et choisir un créneau' : 'Continuer';
    document.title = titre + ', DAEDALUS';
  }

  function synthese() {
    var l = [
      'Questionnaire du site, ' + new Date().toLocaleString('fr-FR'),
      'Pour : ' + (d.pour === 'entreprise' ? 'son entreprise' : 'lui-même (particulier)'),
      (d.pour === 'entreprise' ? 'Activité : ' : 'Domaine : ') + (d.activite || '—'),
      'Tâches : ' + (d.taches.join(', ') || '—'),
      'Temps estimé : ' + d.minutes + ' min × ' + d.fois + ' fois/semaine ≈ ' + heures() + ' h/an',
      'Outils : ' + ([].concat(d.outils, d.outils_autre ? [d.outils_autre] : []).join(', ') || '—'),
      'Consentement RGPD : oui'
    ];
    return l.join('\n');
  }

  function versFirestore(doc) {
    var f = {};
    Object.keys(doc).forEach(function (k) {
      var v = doc[k];
      if (Array.isArray(v)) f[k] = { arrayValue: {} };
      else if (typeof v === 'number') f[k] = { integerValue: String(v) };
      else f[k] = { stringValue: String(v) };
    });
    return { fields: f };
  }

  function envoyer() {
    var nomComplet = (d.prenom + ' ' + d.nom).trim();
    if (C.firebaseProjet && C.firebaseCle) {
      var id = 'client-site-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      var fiche = {
        id: id,
        name: (d.pour === 'entreprise' && d.entreprise ? d.entreprise + ' (' + nomComplet + ')' : nomComplet).slice(0, 120),
        type: d.pour === 'entreprise' ? 'Entreprise' : 'Particulier',
        summary: d.description.slice(0, 4000),
        aiSummary: synthese().slice(0, 4000),
        owner: 'Nous 2',
        status: 'Nouveau lead',
        email: d.email.slice(0, 200),
        phone: d.telephone.slice(0, 40),
        company: d.entreprise.slice(0, 160),
        budget: '',
        timeline: '',
        source: 'Site externe',
        interviews: [],
        createdAt: Date.now()
      };
      var url = 'https://firestore.googleapis.com/v1/projects/' + C.firebaseProjet +
        '/databases/(default)/documents/artifacts/daedalus-internal-app/public/data/clients?documentId=' +
        encodeURIComponent(id) + '&key=' + C.firebaseCle;
      return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(versFirestore(fiche)) })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); });
    }
    var charge = {
      source: 'site', date: new Date().toISOString(), pour: d.pour, activite: d.activite, taches: d.taches, description: d.description,
      minutes_par_tache: d.minutes, fois_par_semaine: d.fois, heures_par_an: heures(), outils: d.outils, outils_autre: d.outils_autre,
      prenom: d.prenom, nom: d.nom, email: d.email, entreprise: d.entreprise, telephone: d.telephone, consentement: d.consentement
    };
    if (!C.webhook) { console.info('[DAEDALUS] Aucun branchement configuré. Demande non envoyée :', charge); return Promise.resolve(); }
    return fetch(C.webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(charge) })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); });
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var msg = etapes[d.etape].lire();
    if (msg) { erreur.textContent = msg; return; }
    sauver();
    if (d.etape === 6) {
      btnSuivant.disabled = true; btnSuivant.textContent = 'Envoi…';
      envoyer().then(function () {
        d.envoye = true; d.etape = 7; sauver(); afficher(); window.scrollTo(0, 0);
      }).catch(function () {
        erreur.textContent = 'L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez.';
      }).then(function () { btnSuivant.disabled = false; if (d.etape === 6) btnSuivant.textContent = 'Envoyer et choisir un créneau'; });
      return;
    }
    d.etape++; sauver(); afficher(); window.scrollTo(0, 0);
    var premier = zone.querySelector('input,textarea'); if (premier) premier.focus({ preventScroll: true });
  });
  btnRetour.addEventListener('click', function () { if (d.etape > 0) { etapes[d.etape].lire(); d.etape--; sauver(); afficher(); } });

  afficher();
})();
