/* Questionnaire DAEDALUS : un diagnostic en 2 minutes, adapté aux particuliers et aux entreprises.
   Une question par écran, réponses en un clic, et un diagnostic personnalisé avant de demander les coordonnées. */
(function () {
  var C = window.DAEDALUS || {};
  var CLE = 'daedalus-besoin-v2';
  var form = document.getElementById('questionnaire');
  var zone = document.getElementById('q-contenu');
  var erreur = document.getElementById('q-erreur');
  var btnRetour = document.getElementById('q-retour');
  var btnSuivant = document.getElementById('q-suivant');
  var nav = document.getElementById('q-nav');

  var d = {
    etape: 'pour', pour: '', secteur: '', secteur_autre: '', taille: '', domaines: [], situations: [], autre_besoin: '',
    temps: '', outils: [], outils_autre: '', objectif: '', echeance: '', budget: '', niveau_ia: '', formule: '', precision: '',
    prenom: '', nom: '', email: '', entreprise: '', telephone: '', contact: 'E-mail', consentement: false, envoye: false
  };
  try { Object.assign(d, JSON.parse(localStorage.getItem(CLE) || '{}')); } catch (e) {}

  /* ------------------------------------------------------------------ Catalogue */
  var SECTEURS = [
    ['Commerce et boutique', 'i-building'], ['Restauration et hôtellerie', 'i-building'], ['Artisanat et BTP', 'i-tool'],
    ['Immobilier', 'i-building'], ['Beauté et bien-être', 'i-user'], ['Santé et paramédical', 'i-user'],
    ['Profession libérale', 'i-file'], ['Conseil et services aux entreprises', 'i-sheet'], ['E-commerce', 'i-send'],
    ['Formation et coaching', 'i-user'], ['Association', 'i-user'], ['Autre', 'i-dots']
  ];
  var TAILLES = [['Seul(e)', 'Indépendant, freelance'], ['2 à 5 personnes', ''], ['6 à 20 personnes', ''], ['21 à 50 personnes', ''], ['Plus de 50 personnes', '']];

  /* Chaque besoin concret (situation) est lié à la solution que nous mettrions en place */
  var DOMAINES_PRO = [
    { id: 'ventes', titre: 'Devis et ventes', sous: 'Devis, relances, suivi des prospects', ico: 'i-send', s: [
      ['devis_relance', 'Je relance mes devis à la main', 'Relance automatique des devis sans réponse, envoyée au bon moment depuis votre propre boîte mail'],
      ['devis_creation', 'Faire un devis me prend trop de temps', 'Devis pré-rempli en quelques clics à partir de vos tarifs et de la demande du client'],
      ['leads_perdus', 'Des demandes de clients se perdent ou attendent', 'Toutes les demandes (site, e-mail, messages) rassemblées au même endroit, avec une réponse immédiate au client'],
      ['suivi_clients', 'Je ne sais plus où en est chaque client', 'Un suivi des clients qui se met à jour tout seul et vous prévient quand il faut agir'],
      ['prospection', 'Je n’ai pas le temps de prospecter', 'Liste de prospects ciblés et premiers messages personnalisés préparés pour vous']] },
    { id: 'service', titre: 'Service client', sous: 'E-mails, messages, questions, avis', ico: 'i-inbox', s: [
      ['mails_tri', 'Ma boîte mail déborde', 'Tri automatique des e-mails par sujet et par urgence, transmis à la bonne personne'],
      ['questions', 'On me pose toujours les mêmes questions', 'Réponses préparées automatiquement aux questions fréquentes, que vous validez avant envoi'],
      ['messages', 'Je reçois beaucoup de messages (WhatsApp, Instagram…)', 'Réponse automatique aux messages courants, et les demandes importantes remontées au même endroit'],
      ['avis', 'Je n’ai pas le temps de gérer les avis Google', 'Demande d’avis après chaque prestation, et une proposition de réponse pour chaque avis reçu']] },
    { id: 'admin', titre: 'Administratif et factures', sous: 'Factures, impayés, comptable, documents', ico: 'i-receipt', s: [
      ['factures_saisie', 'Je saisis mes factures fournisseurs à la main', 'Factures reçues par e-mail lues automatiquement, classées et transmises à la comptabilité'],
      ['impayes', 'J’envoie mes factures et relance les impayés à la main', 'Factures envoyées automatiquement et relances des impayés programmées'],
      ['comptable', 'Préparer les pièces pour le comptable me prend du temps', 'Pièces comptables rassemblées et classées chaque mois, prêtes pour votre comptable'],
      ['documents', 'Je cherche sans arrêt mes documents', 'Classement automatique des contrats, devis et factures, avec des noms clairs']] },
    { id: 'planning', titre: 'Rendez-vous et planning', sous: 'Prise de rendez-vous, rappels, équipe', ico: 'i-calendar', s: [
      ['rdv_prise', 'Les rendez-vous se prennent par téléphone ou par e-mail', 'Prise de rendez-vous en ligne, reliée directement à votre agenda'],
      ['rdv_oublis', 'Des clients oublient leur rendez-vous', 'Rappel automatique par SMS ou e-mail la veille du rendez-vous'],
      ['planning_equipe', 'Faire le planning de l’équipe est un casse-tête', 'Planning partagé qui prévient chacun de ses horaires et des changements']] },
    { id: 'donnees', titre: 'Saisie et tableaux', sous: 'Recopier, mettre à jour, sortir les chiffres', ico: 'i-sheet', s: [
      ['recopie', 'Je recopie les mêmes infos d’un outil à l’autre', 'Les informations passent seules d’un outil à l’autre, sans copier-coller'],
      ['chiffres', 'Sortir mes chiffres (ventes, activité) prend des heures', 'Tableau de bord mis à jour automatiquement, avec un point chiffré chaque semaine'],
      ['ressaisie', 'Je ressaisis ce que les clients m’envoient (formulaires, PDF)', 'Les informations des formulaires et des PDF extraites et rangées automatiquement']] },
    { id: 'comm', titre: 'Communication', sous: 'Réseaux sociaux, newsletter, textes', ico: 'i-file', s: [
      ['posts', 'Je manque de temps pour publier sur les réseaux', 'Publications préparées à partir de vos idées et programmées à l’avance'],
      ['newsletter', 'Je voudrais envoyer une newsletter régulière', 'Newsletter rédigée à partir de vos actualités et envoyée à vos clients'],
      ['textes', 'Écrire des textes (site, annonces, fiches produits) me prend du temps', 'Textes rédigés dans votre ton à partir de quelques mots, que vous relisez']] },
    { id: 'commandes', titre: 'Commandes et stock', sous: 'Commandes clients, stock, fournisseurs', ico: 'i-box', s: [
      ['commandes', 'Je traite les commandes à la main', 'Commandes enregistrées automatiquement, et le client prévenu à chaque étape'],
      ['stock', 'Je surveille mon stock à la main', 'Alerte quand un produit passe sous le seuil, avec la commande fournisseur préparée']] },
    { id: 'equipe', titre: 'Équipe et recrutement', sous: 'Candidatures, nouveaux arrivants, congés', ico: 'i-users', s: [
      ['candidatures', 'Trier les candidatures prend trop de temps', 'Candidatures triées et résumées selon vos critères, avec une réponse automatique'],
      ['questions_equipe', 'L’équipe me pose sans arrêt les mêmes questions', 'Un assistant qui répond à l’équipe à partir de vos documents internes'],
      ['conges', 'Congés, absences et notes de frais me prennent du temps', 'Demandes rassemblées au même endroit et validées en un clic']] },
    { id: 'ia', titre: 'Utiliser l’IA', sous: 'Savoir par où commencer, former l’équipe', ico: 'i-spark', s: [
      ['ia_debut', 'On ne sait pas par où commencer avec l’IA', 'Un point sur les tâches où l’IA vous fait vraiment gagner du temps, avec un plan simple'],
      ['ia_former', 'Je veux former mon équipe à ChatGPT ou Claude', 'Formation pratique sur vos vrais dossiers, avec des modèles prêts à l’emploi'],
      ['ia_assistant', 'Je veux un assistant qui connaît mon entreprise', 'Un assistant IA nourri de vos documents, qui répond à l’équipe ou aux clients']] }
  ];
  var DOMAINES_PERSO = [
    { id: 'mails', titre: 'E-mails', sous: 'Une boîte qui déborde', ico: 'i-mail', s: [
      ['p_tri', 'Ma boîte mail déborde', 'Tri automatique : l’important en haut, la publicité rangée, les newsletters regroupées'],
      ['p_rates', 'Je rate des e-mails importants', 'Une alerte ou un résumé chaque jour des e-mails qui comptent vraiment'],
      ['p_reponses', 'Répondre me prend du temps', 'Brouillons de réponse préparés dans votre style, à relire puis envoyer']] },
    { id: 'papiers', titre: 'Papiers et démarches', sous: 'Impôts, CAF, mutuelle, contrats', ico: 'i-file', s: [
      ['p_classement', 'Mes papiers sont éparpillés', 'Classement automatique de vos documents (factures, fiches de paie, contrats) dans des dossiers clairs'],
      ['p_echeances', 'J’oublie des échéances (impôts, contrats, garanties)', 'Un rappel automatique avant chaque date importante'],
      ['p_demarches', 'Les démarches administratives me prennent la tête', 'Courriers et dossiers préparés avec l’IA à partir de vos informations']] },
    { id: 'budget', titre: 'Budget et abonnements', sous: 'Dépenses, abonnements, remboursements', ico: 'i-receipt', s: [
      ['p_depenses', 'Je ne sais pas où passe mon argent', 'Vos dépenses rangées par catégorie et un bilan clair chaque mois'],
      ['p_abonnements', 'Je paie des abonnements que j’oublie', 'La liste de vos abonnements et un rappel avant chaque renouvellement'],
      ['p_rembours', 'Je suis mal mes remboursements (santé, frais)', 'Le suivi des remboursements attendus, avec un rappel si ça tarde']] },
    { id: 'agenda', titre: 'Agenda et organisation', sous: 'Rendez-vous, famille, listes', ico: 'i-calendar', s: [
      ['p_rappels', 'J’oublie des rendez-vous ou des choses à faire', 'Des rappels sur votre téléphone, au bon moment'],
      ['p_famille', 'Coordonner l’agenda de la famille est compliqué', 'Un agenda familial partagé qui se met à jour tout seul'],
      ['p_listes', 'Je refais toujours les mêmes listes (courses, repas, tâches)', 'Listes et menus préparés automatiquement chaque semaine']] },
    { id: 'projets', titre: 'Recherches et projets', sous: 'Logement, emploi, voyage, achats', ico: 'i-send', s: [
      ['p_annonces', 'Je surveille des annonces (logement, emploi, voiture)', 'Une alerte dès qu’une annonce correspond à vos critères, avec un résumé'],
      ['p_candidatures', 'Je postule souvent (CV, lettres de motivation)', 'CV et lettres adaptés à chaque offre en quelques minutes'],
      ['p_voyage', 'Organiser un voyage ou un projet me prend des heures', 'Un plan détaillé préparé par l’IA, que vous ajustez']] },
    { id: 'ia_perso', titre: 'Apprendre à utiliser l’IA', sous: 'ChatGPT, Claude, assistants', ico: 'i-spark', s: [
      ['p_ia_debut', 'Je ne sais pas comment me servir de ChatGPT ou Claude', 'Une prise en main simple, sur vos propres besoins'],
      ['p_ia_mieux', 'Je l’utilise, mais les résultats sont moyens', 'Les bonnes façons de lui demander les choses, avec des modèles prêts à copier'],
      ['p_ia_assistant', 'Je veux un assistant personnel qui me fait gagner du temps', 'Un assistant configuré pour vous et branché sur vos outils']] }
  ];
  var TEMPS_PRO = [['moins2', 'Moins de 2 h', 1], ['2a5', '2 à 5 h', 3.5], ['5a10', '5 à 10 h', 7.5], ['10a20', '10 à 20 h', 15], ['plus20', 'Plus de 20 h', 25], ['nsp', 'Je ne sais pas', 0]];
  var TEMPS_PERSO = [['moins1', 'Moins d’1 h', 0.5], ['1a3', '1 à 3 h', 2], ['3a5', '3 à 5 h', 4], ['plus5', 'Plus de 5 h', 6], ['nsp', 'Je ne sais pas', 0]];
  var OUTILS_PRO = ['Gmail ou Google Workspace', 'Outlook ou Microsoft 365', 'Excel', 'Google Sheets', 'WhatsApp Business', 'Instagram ou Facebook',
    'Logiciel de facturation', 'Logiciel de caisse', 'CRM (HubSpot, Pipedrive…)', 'Agenda en ligne (Doctolib, Planity…)', 'Boutique en ligne (Shopify…)', 'Notion', 'Slack ou Teams'];
  var OUTILS_PERSO = ['Gmail', 'Outlook ou Hotmail', 'iPhone et iCloud', 'Android', 'Google Agenda', 'WhatsApp', 'Excel ou Google Sheets', 'Notion', 'ChatGPT ou Claude'];
  var OBJECTIFS = [['Gagner du temps', 'Arrêter les tâches répétitives'], ['Répondre plus vite aux clients', 'Ne plus faire attendre personne'],
    ['Ne plus rater de clients', 'Chaque demande est traitée'], ['Faire moins d’erreurs', 'Fini les oublis et les fautes de saisie'],
    ['Grandir sans recruter', 'Absorber plus de travail'], ['Mieux suivre mon activité', 'Avoir mes chiffres sans effort']];
  var ECHEANCES = ['Dès que possible', 'Dans le mois', 'D’ici 3 mois', 'Je me renseigne'];
  var BUDGETS = ['Moins de 500 €', '500 à 1 500 €', '1 500 à 5 000 €', 'Plus de 5 000 €', 'Je ne sais pas encore'];
  var NIVEAUX_IA = [['Jamais essayé', 'Je pars de zéro'], ['J’ai déjà essayé', 'ChatGPT ou autre, de temps en temps'], ['Je m’en sers souvent', 'Je veux aller plus loin']];
  var FORMULES = [['Qu’on le mette en place pour moi', 'Clé en main, je n’ai rien à faire'], ['Qu’on m’apprenne à le faire', 'Je veux être autonome'], ['Je ne sais pas encore', 'On en parle ensemble']];

  /* ------------------------------------------------------------------ Outils */
  function pro() { return d.pour === 'entreprise'; }
  function domaines() { return pro() ? DOMAINES_PRO : DOMAINES_PERSO; }
  function tempsListe() { return pro() ? TEMPS_PRO : TEMPS_PERSO; }
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) {} }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ico(id) { return '<span class="tuile"><svg class="ico"><use href="#' + id + '"/></svg></span>'; }
  function option(type, name, val, titre, sous, icone, coche) {
    return '<label class="option' + (icone ? '' : ' option--simple') + '"><input type="' + type + '" name="' + name + '" value="' + esc(val) + '"' + (coche ? ' checked' : '') + '>' +
      (icone ? ico(icone) : '<span class="option__case" aria-hidden="true"></span>') +
      '<span class="option__txt"><strong>' + esc(titre) + '</strong>' + (sous ? '<span>' + esc(sous) + '</span>' : '') + '</span></label>';
  }
  function puce(type, name, val, titre, coche) {
    return '<label class="puce"><input type="' + type + '" name="' + name + '" value="' + esc(val) + '"' + (coche ? ' checked' : '') + '><span>' + esc(titre) + '</span></label>';
  }
  function coches(name) { return [].map.call(form.querySelectorAll('input[name="' + name + '"]:checked'), function (i) { return i.value; }); }
  function choisi(name) { var r = form.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ''; }
  function heuresSemaine() { var t = tempsListe().filter(function (x) { return x[0] === d.temps; })[0]; return t ? t[2] : 0; }
  /* Part réaliste du temps que l'automatisation récupère : 60 %, sur 47 semaines travaillées */
  function heuresGagnees() { return Math.round(heuresSemaine() * 0.6 * 47); }
  function besoins() {
    var l = [];
    domaines().forEach(function (dom) {
      if (d.domaines.indexOf(dom.id) < 0) return;
      dom.s.forEach(function (s) { if (d.situations.indexOf(s[0]) > -1) l.push({ id: s[0], probleme: s[1], solution: s[2], domaine: dom.titre }); });
    });
    return l;
  }

  /* Le calculateur de la page d'accueil pré-remplit le temps */
  var params = new URLSearchParams(location.search);
  if (params.get('minutes') && params.get('fois') && !d.temps) {
    d.pourCalcul = Math.round((parseInt(params.get('minutes'), 10) || 0) * (parseInt(params.get('fois'), 10) || 0) / 60 * 10) / 10;
  }
  function tempsDepuisCalcul() {
    if (!d.pourCalcul || d.temps) return;
    var h = d.pourCalcul, l = tempsListe().filter(function (x) { return x[0] !== 'nsp'; });
    var proche = l.reduce(function (a, b) { return Math.abs(b[2] - h) < Math.abs(a[2] - h) ? b : a; });
    d.temps = proche[0];
  }

  /* ------------------------------------------------------------------ Étapes */
  var etapes = [
    { id: 'pour', titre: 'C’est pour qui ?', aide: '2 minutes, sans engagement. À la fin, vous obtenez un diagnostic de ce qui peut être automatisé chez vous.', auto: true,
      rendu: function () {
        return '<div class="choix">' + option('radio', 'pour', 'entreprise', 'Mon entreprise', 'Commerce, TPE, PME, indépendant', 'i-building', d.pour === 'entreprise') +
          option('radio', 'pour', 'particulier', 'Moi, à titre personnel', 'Vie quotidienne, papiers, organisation', 'i-user', d.pour === 'particulier') + '</div>';
      },
      lire: function () {
        var v = choisi('pour');
        if (v && v !== d.pour) { d.domaines = []; d.situations = []; d.temps = ''; d.outils = []; }
        d.pour = v; return v ? '' : 'Choisissez une réponse.';
      } },

    { id: 'secteur', si: pro, titre: 'Votre secteur d’activité ?', aide: 'Pour vous proposer ce qui marche dans votre métier.', auto: true,
      rendu: function () {
        return '<div class="choix choix--serre">' + SECTEURS.map(function (s) { return option('radio', 'secteur', s[0], s[0], '', s[1], d.secteur === s[0]); }).join('') + '</div>' +
          '<div class="champ champ--autre" ' + (d.secteur === 'Autre' ? '' : 'hidden') + '><label for="secteur_autre">Lequel ?</label><input id="secteur_autre" name="secteur_autre" value="' + esc(d.secteur_autre) + '" placeholder="Ex : auto-école, cabinet d’architecte…"></div>';
      },
      apres: function () {
        form.querySelectorAll('input[name=secteur]').forEach(function (i) { i.addEventListener('change', function () {
          var autre = zone.querySelector('.champ--autre'); autre.hidden = i.value !== 'Autre'; if (i.value === 'Autre') form.secteur_autre.focus();
        }); });
      },
      autoSi: function () { return choisi('secteur') !== 'Autre'; },
      lire: function () { d.secteur = choisi('secteur'); d.secteur_autre = form.secteur_autre.value.trim(); return d.secteur ? '' : 'Choisissez votre secteur.'; } },

    { id: 'taille', si: pro, titre: 'Combien êtes-vous ?', aide: 'En comptant vous.', auto: true,
      rendu: function () { return '<div class="choix">' + TAILLES.map(function (t) { return option('radio', 'taille', t[0], t[0], t[1], '', d.taille === t[0]); }).join('') + '</div>'; },
      lire: function () { d.taille = choisi('taille'); return d.taille ? '' : 'Choisissez une réponse.'; } },

    { id: 'domaines', titre: function () { return pro() ? 'Où perdez-vous le plus de temps ?' : 'Qu’est-ce qui vous prend la tête ?'; },
      aide: 'Plusieurs réponses possibles. Vous préciserez juste après.',
      rendu: function () {
        return '<div class="choix">' + domaines().map(function (dom) { return option('checkbox', 'domaines', dom.id, dom.titre, dom.sous, dom.ico, d.domaines.indexOf(dom.id) > -1); }).join('') +
          option('checkbox', 'domaines', 'autre', 'Autre chose', 'Vous l’expliquerez en une phrase', 'i-dots', d.domaines.indexOf('autre') > -1) + '</div>';
      },
      lire: function () { d.domaines = coches('domaines'); return d.domaines.length ? '' : 'Choisissez au moins un sujet.'; } },

    { id: 'situations', titre: 'Qu’est-ce qui vous parle ?', aide: 'Cochez tout ce qui ressemble à votre quotidien. C’est ce qui nous permet de cibler vos besoins exacts.',
      rendu: function () {
        var h = domaines().filter(function (dom) { return d.domaines.indexOf(dom.id) > -1; }).map(function (dom) {
          return '<fieldset class="groupe"><legend>' + esc(dom.titre) + '</legend><div class="choix choix--liste">' +
            dom.s.map(function (s) { return option('checkbox', 'situations', s[0], s[1], '', '', d.situations.indexOf(s[0]) > -1); }).join('') + '</div></fieldset>';
        }).join('');
        var autre = d.domaines.indexOf('autre') > -1;
        return h + '<div class="champ"><label for="autre_besoin">' + (autre ? 'Expliquez-nous en une phrase' : 'Autre chose ? (facultatif)') + '</label>' +
          '<input id="autre_besoin" name="autre_besoin" value="' + esc(d.autre_besoin) + '" placeholder="' + (pro() ? 'Ex : on recopie chaque commande dans trois fichiers différents' : 'Ex : je perds un temps fou à trier mes photos') + '"></div>';
      },
      lire: function () {
        d.situations = coches('situations'); d.autre_besoin = form.autre_besoin.value.trim();
        if (!d.situations.length && !d.autre_besoin) return 'Cochez au moins une situation, ou décrivez votre besoin.';
        return '';
      } },

    { id: 'temps', titre: function () { return pro() ? 'Combien de temps ça vous prend ?' : 'Combien de temps y passez-vous ?'; },
      aide: function () { return pro() ? 'Par semaine, pour toute l’équipe. Une estimation suffit.' : 'Par semaine, à peu près.'; }, auto: true,
      rendu: function () {
        tempsDepuisCalcul();
        return (d.pourCalcul ? '<p class="note">Pré-rempli avec votre calcul de la page d’accueil : environ ' + String(d.pourCalcul).replace('.', ',') + ' h par semaine.</p>' : '') +
          '<div class="choix">' + tempsListe().map(function (t) { return option('radio', 'temps', t[0], t[1], '', '', d.temps === t[0]); }).join('') + '</div>';
      },
      lire: function () { d.temps = choisi('temps'); return d.temps ? '' : 'Choisissez une estimation, ou « Je ne sais pas ».'; } },

    { id: 'outils', titre: 'Avec quels outils ?', aide: 'Nous travaillons avec ce que vous avez déjà. Rien à cocher si vous ne savez pas.',
      rendu: function () {
        return '<div class="puces">' + (pro() ? OUTILS_PRO : OUTILS_PERSO).map(function (o) { return puce('checkbox', 'outils', o, o, d.outils.indexOf(o) > -1); }).join('') + '</div>' +
          '<div class="champ" style="margin-top:22px"><label for="outils_autre">Un autre outil ? (facultatif)</label><input id="outils_autre" name="outils_autre" value="' + esc(d.outils_autre) + '" placeholder="' + (pro() ? 'Ex : Pennylane, Qonto, logiciel métier…' : 'Ex : Apple Notes, Trello…') + '"></div>';
      },
      lire: function () { d.outils = coches('outils'); d.outils_autre = form.outils_autre.value.trim(); return ''; } },

    { id: 'objectif', si: pro, titre: 'Votre priorité ?', aide: 'Ce qui compterait le plus pour vous dans 3 mois.', auto: true,
      rendu: function () { return '<div class="choix">' + OBJECTIFS.map(function (o) { return option('radio', 'objectif', o[0], o[0], o[1], '', d.objectif === o[0]); }).join('') + '</div>'; },
      lire: function () { d.objectif = choisi('objectif'); return d.objectif ? '' : 'Choisissez votre priorité.'; } },

    { id: 'timing', si: pro, titre: 'Pour quand ?', aide: 'Le budget est facultatif : il nous aide à vous proposer la bonne formule.',
      rendu: function () {
        return '<p class="sous-titre">Vous aimeriez démarrer</p><div class="puces">' + ECHEANCES.map(function (e) { return puce('radio', 'echeance', e, e, d.echeance === e); }).join('') + '</div>' +
          '<p class="sous-titre">Budget envisagé <span>(facultatif)</span></p><div class="puces">' + BUDGETS.map(function (b) { return puce('radio', 'budget', b, b, d.budget === b); }).join('') + '</div>';
      },
      lire: function () { d.echeance = choisi('echeance'); d.budget = choisi('budget'); return d.echeance ? '' : 'Dites-nous quand vous aimeriez démarrer.'; } },

    { id: 'niveau', si: function () { return !pro(); }, titre: 'Vous et l’IA ?', aide: 'Il n’y a pas de mauvaise réponse : c’est pour adapter nos explications.', auto: true,
      rendu: function () { return '<div class="choix">' + NIVEAUX_IA.map(function (n) { return option('radio', 'niveau_ia', n[0], n[0], n[1], '', d.niveau_ia === n[0]); }).join('') + '</div>'; },
      lire: function () { d.niveau_ia = choisi('niveau_ia'); return d.niveau_ia ? '' : 'Choisissez une réponse.'; } },

    { id: 'formule', si: function () { return !pro(); }, titre: 'Vous préférez…', aide: 'Vous pourrez changer d’avis pendant l’appel.', auto: true,
      rendu: function () { return '<div class="choix">' + FORMULES.map(function (f) { return option('radio', 'formule', f[0], f[0], f[1], '', d.formule === f[0]); }).join('') + '</div>'; },
      lire: function () { d.formule = choisi('formule'); return d.formule ? '' : 'Choisissez une réponse.'; } },

    { id: 'diagnostic', titre: 'Votre diagnostic', aide: function () {
        var n = besoins().length + (d.autre_besoin ? 1 : 0);
        return n + ' automatisation' + (n > 1 ? 's' : '') + ' possible' + (n > 1 ? 's' : '') + (pro() && d.secteur ? ' pour votre activité, ' + (d.secteur === 'Autre' && d.secteur_autre ? d.secteur_autre : d.secteur) : ' pour vous') + ', d’après vos réponses.';
      },
      rendu: function () { return diagnosticHtml(true); },
      lire: function () { d.precision = form.precision.value.trim(); return ''; } },

    { id: 'contact', titre: 'Où vous répondre ?', aide: 'Nous revenons vers vous avec ce diagnostic détaillé. Seuls votre prénom et votre e-mail sont nécessaires.',
      rendu: function () {
        return '<div class="champs-2"><div class="champ"><label for="prenom">Prénom</label><input id="prenom" name="prenom" autocomplete="given-name" required value="' + esc(d.prenom) + '"></div>' +
          '<div class="champ"><label for="nom">Nom <span class="facultatif">(facultatif)</span></label><input id="nom" name="nom" autocomplete="family-name" value="' + esc(d.nom) + '"></div></div>' +
          '<div class="champ"><label for="email">E-mail</label><input id="email" name="email" type="email" inputmode="email" autocomplete="email" required value="' + esc(d.email) + '"></div>' +
          (pro() ? '<div class="champ"><label for="entreprise">Nom de l’entreprise <span class="facultatif">(facultatif)</span></label><input id="entreprise" name="entreprise" autocomplete="organization" value="' + esc(d.entreprise) + '"></div>' : '') +
          '<p class="sous-titre">On vous contacte plutôt par</p><div class="puces">' + ['E-mail', 'Téléphone', 'WhatsApp'].map(function (c) { return puce('radio', 'contact', c, c, d.contact === c); }).join('') + '</div>' +
          '<div class="champ champ--tel" style="margin-top:18px"' + (d.contact === 'E-mail' ? ' hidden' : '') + '><label for="telephone">Votre numéro</label><input id="telephone" name="telephone" type="tel" autocomplete="tel" value="' + esc(d.telephone) + '"></div>' +
          '<label class="consent"><input type="checkbox" name="consentement"' + (d.consentement ? ' checked' : '') + '><span>J’accepte que DAEDALUS utilise ces informations pour me recontacter au sujet de ma demande. <a href="confidentialite.html" target="_blank">Politique de confidentialité</a></span></label>';
      },
      apres: function () {
        form.querySelectorAll('input[name=contact]').forEach(function (i) { i.addEventListener('change', function () {
          var tel = zone.querySelector('.champ--tel'); tel.hidden = i.value === 'E-mail'; if (!tel.hidden) form.telephone.focus();
        }); });
      },
      lire: function () {
        d.prenom = form.prenom.value.trim(); d.nom = form.nom.value.trim(); d.email = form.email.value.trim();
        d.entreprise = form.entreprise ? form.entreprise.value.trim() : ''; d.telephone = form.telephone.value.trim();
        d.contact = choisi('contact') || 'E-mail'; d.consentement = form.consentement.checked;
        if (!d.prenom) return 'Indiquez votre prénom.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return 'Indiquez une adresse e-mail valide.';
        if (d.contact !== 'E-mail' && d.telephone.replace(/\D/g, '').length < 9) return 'Indiquez votre numéro pour être contacté par ' + d.contact.toLowerCase() + '.';
        if (!d.consentement) return 'Cochez la case pour que nous puissions vous recontacter.';
        return '';
      } },

    { id: 'fin', titre: function () { return C.reservation ? 'Choisissez votre créneau' : 'C’est envoyé, merci ' + d.prenom + ' !'; },
      aide: function () { return C.reservation ? 'Appel de 30 minutes, gratuit, en visio ou par téléphone. Nous aurons votre diagnostic sous les yeux.' : 'Nous revenons vers vous par ' + (d.contact === 'E-mail' ? 'e-mail' : d.contact.toLowerCase()) + ' pour en parler. Voici votre diagnostic, pour le garder.'; },
      rendu: function () {
        if (C.reservation) {
          var u = C.reservation + (C.reservation.indexOf('?') > -1 ? '&' : '?') + 'name=' + encodeURIComponent((d.prenom + ' ' + d.nom).trim()) + '&email=' + encodeURIComponent(d.email);
          return '<div class="reservation"><iframe src="' + esc(u) + '" title="Prise de rendez-vous" loading="lazy"></iframe></div>';
        }
        return diagnosticHtml(false);
      },
      apres: function () {
        zone.insertAdjacentHTML('beforeend', '<p style="margin-top:28px;display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn btn--verre btn--petit" onclick="window.print()">Imprimer ou enregistrer en PDF</button><button type="button" class="btn btn--verre btn--petit" data-nouvelle>Faire une autre demande</button></p>');
        zone.querySelector('[data-nouvelle]').addEventListener('click', function () { try { localStorage.removeItem(CLE); } catch (e) {} location.href = 'besoin.html'; });
      },
      lire: function () { return ''; } }
  ];

  function visibles() { return etapes.filter(function (e) { return !e.si || e.si(); }); }
  function courante() { var v = visibles(); return v.filter(function (e) { return e.id === d.etape; })[0] || v[0]; }

  /* ------------------------------------------------------------------ Diagnostic */
  function diagnosticHtml(editable) {
    var b = besoins(), h = heuresGagnees();
    var outils = d.outils.concat(d.outils_autre ? [d.outils_autre] : []);
    var cartes = b.map(function (x, i) {
      return '<li class="diag__item' + (i === 0 ? ' diag__item--premier' : '') + '">' +
        (i === 0 ? '<span class="diag__badge">Par où commencer</span>' : '') +
        '<strong>' + esc(x.solution) + '</strong><span>' + esc(x.domaine) + ' · parce que « ' + esc(x.probleme.charAt(0).toLowerCase() + x.probleme.slice(1)) + ' »</span></li>';
    });
    if (d.autre_besoin) cartes.push('<li class="diag__item' + (b.length ? '' : ' diag__item--premier') + '"><strong>Votre besoin particulier</strong><span>« ' + esc(d.autre_besoin) + ' » : nous l’étudions avec vous pendant l’appel.</span></li>');
    var appel = pro()
      ? ['Vous nous montrez comment la tâche se passe aujourd’hui', 'Nous chiffrons le temps et l’argent à récupérer', 'Vous repartez avec un prix, un délai et la première automatisation à lancer']
      : [d.formule === 'Qu’on m’apprenne à le faire' ? 'Nous vous montrons comment le faire vous-même, pas à pas' : 'Nous regardons ensemble comment ça se passe aujourd’hui', 'Nous choisissons ce qui vous fera gagner le plus de temps', 'Vous repartez avec une solution concrète et son prix'];
    return '<div class="diag">' +
      (h ? '<div class="diag__chiffre"><span class="resultat grad-rose">' + h + '&#8239;h</span><span>récupérables par an, environ, d’après le temps que vous y passez' + (pro() ? ' en équipe' : '') + '.</span></div>' : '') +
      (outils.length ? '<p class="diag__outils">Avec ' + esc(outils.slice(0, 4).join(', ')) + (outils.length > 4 ? '…' : '') + ', que vous gardez.</p>' : '') +
      '<ol class="diag__liste">' + cartes.join('') + '</ol>' +
      '<div class="diag__appel"><p class="sous-titre">Pendant l’appel de 30 minutes, gratuit</p><ul>' + appel.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></div>' +
      (editable ? '<div class="champ" style="margin-top:22px;margin-bottom:0"><label for="precision">Un détail à ajouter ? <span class="facultatif">(facultatif)</span></label><textarea id="precision" name="precision" rows="3" placeholder="Ex : on reçoit environ 30 demandes par semaine, surtout par e-mail">' + esc(d.precision) + '</textarea></div>' : '') +
      '</div>';
  }

  /* ------------------------------------------------------------------ Affichage */
  var timerAuto = null;
  function afficher() {
    var e = courante(), v = visibles(), n = v.indexOf(e);
    d.etape = e.id;
    var titre = typeof e.titre === 'function' ? e.titre() : e.titre;
    var aide = typeof e.aide === 'function' ? e.aide() : e.aide;
    zone.innerHTML = '<h1 class="q__titre">' + esc(titre).replace(/ ([?!])/g, '&#8239;$1') + '</h1><p class="q__aide">' + esc(aide).replace(/ :/g, '&#8239;:') + '</p>' + e.rendu();
    if (e.apres) e.apres();
    if (e.auto) {
      form.querySelectorAll('input[type=radio]').forEach(function (i) {
        i.addEventListener('change', function () {
          if (e.autoSi && !e.autoSi()) return;
          clearTimeout(timerAuto);
          timerAuto = setTimeout(function () { if (form.requestSubmit) form.requestSubmit(); else btnSuivant.click(); }, 280);
        });
      });
    }
    erreur.textContent = '';
    var fin = e.id === 'fin', total = v.length - 1;
    document.getElementById('q-etape').textContent = fin ? 'Terminé' : e.id === 'diagnostic' ? 'Votre résultat' : e.id === 'contact' ? 'Dernière étape' : 'Question ' + (n + 1) + (d.pour ? ' sur ' + (total - 2) : '');
    document.getElementById('q-barre').style.width = Math.min(100, (n + 1) / total * 100) + '%';
    btnRetour.style.visibility = n === 0 || fin ? 'hidden' : 'visible';
    nav.style.display = fin ? 'none' : 'flex';
    btnSuivant.textContent = e.id === 'diagnostic' ? 'Recevoir ce diagnostic' : e.id === 'contact' ? 'Envoyer ma demande' : 'Continuer';
    document.title = titre + ', DAEDALUS';
    sauver();
  }

  /* ------------------------------------------------------------------ Synthèse pour l'app interne */
  function synthese() {
    var b = besoins();
    var outils = d.outils.concat(d.outils_autre ? [d.outils_autre] : []);
    var t = tempsListe().filter(function (x) { return x[0] === d.temps; })[0];
    var l = ['Questionnaire du site, ' + new Date().toLocaleString('fr-FR')];
    if (pro()) {
      l.push('Entreprise · ' + (d.secteur === 'Autre' && d.secteur_autre ? d.secteur_autre : d.secteur) + ' · ' + d.taille);
      l.push('Priorité : ' + d.objectif + ' · Démarrage : ' + d.echeance + (d.budget ? ' · Budget : ' + d.budget : ''));
    } else {
      l.push('Particulier · IA : ' + d.niveau_ia + ' · Souhaite : ' + d.formule);
    }
    l.push('Temps passé : ' + (t ? t[1] : '—') + ' par semaine' + (heuresGagnees() ? ' (≈ ' + heuresGagnees() + ' h récupérables par an)' : ''));
    l.push('Outils : ' + (outils.join(', ') || 'non précisé'));
    l.push('Contact préféré : ' + d.contact);
    l.push('');
    l.push('Besoins cochés :');
    b.forEach(function (x, i) { l.push((i === 0 ? '★ ' : '• ') + x.probleme + ' → ' + x.solution); });
    if (d.autre_besoin) l.push('• Autre : ' + d.autre_besoin);
    if (d.precision) { l.push(''); l.push('Précision : ' + d.precision); }
    l.push(''); l.push('Consentement RGPD : oui');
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
    var b = besoins();
    var resume = (d.precision ? d.precision + '\n\n' : '') + b.map(function (x) { return x.probleme; }).concat(d.autre_besoin ? [d.autre_besoin] : []).join(' · ');
    if (C.firebaseProjet && C.firebaseCle) {
      var id = 'client-site-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      var fiche = {
        id: id,
        name: (pro() && d.entreprise ? d.entreprise + ' (' + nomComplet + ')' : nomComplet).slice(0, 120),
        type: pro() ? 'Entreprise' : 'Particulier',
        summary: resume.slice(0, 4000),
        aiSummary: synthese().slice(0, 4000),
        owner: 'Nous 2',
        status: 'Nouveau lead',
        email: d.email.slice(0, 200),
        phone: d.telephone.slice(0, 40),
        company: (pro() ? (d.entreprise || d.secteur_autre || d.secteur) : '').slice(0, 160),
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
    var charge = { source: 'site', date: new Date().toISOString(), reponses: d, synthese: synthese() };
    if (!C.webhook) { console.info('[DAEDALUS] Aucun branchement configuré. Demande non envoyée :', charge); return Promise.resolve(); }
    return fetch(C.webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(charge) })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); });
  }

  function aller(sens) {
    var v = visibles(), i = v.indexOf(courante());
    d.etape = v[Math.max(0, Math.min(v.length - 1, i + sens))].id;
    afficher(); window.scrollTo(0, 0);
    if (sens > 0) { var premier = zone.querySelector('input:not([type=radio]):not([type=checkbox]),textarea'); if (premier && !premier.value) premier.focus({ preventScroll: true }); }
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var e = courante();
    var msg = e.lire();
    if (msg) { erreur.textContent = msg; return; }
    sauver();
    if (e.id === 'contact') {
      btnSuivant.disabled = true; btnSuivant.textContent = 'Envoi…';
      envoyer().then(function () {
        d.envoye = true; aller(1);
      }).catch(function () {
        erreur.textContent = 'L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez.';
      }).then(function () { btnSuivant.disabled = false; if (d.etape === 'contact') btnSuivant.textContent = 'Envoyer ma demande'; });
      return;
    }
    aller(1);
  });
  btnRetour.addEventListener('click', function () { clearTimeout(timerAuto); courante().lire(); aller(-1); });

  if (d.envoye) d.etape = 'fin';
  afficher();
})();
