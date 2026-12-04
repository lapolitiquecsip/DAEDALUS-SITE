/*
 * INFORMATIONS À COMPLÉTER
 * Tout ce qui est vide ici s'affiche sur le site comme un espace vide (soulignement pointillé).
 * Remplissez les valeurs entre guillemets, enregistrez, c'est tout.
 */
window.DAEDALUS = {
  // Textes affichés sur le site
  tarif: "",              // ex. "490 €" (section « Comment ça marche »)
  role_hippolyte: "",     // ex. "Cadrage et relation client"
  role_gabriel: "",       // ex. "Construction des automatisations"
  siret: "",              // pied de page et mentions légales
  ville: "",              // mentions légales
  email: "",              // contact
  telephone: "",          // contact, format libre

  // Numéro WhatsApp au format international SANS + ni espaces, ex. "33612345678"
  whatsapp: "",

  // Photos : chemin vers l'image, ex. "assets/img/hippolyte.jpg"
  photo_hippolyte: "",
  photo_gabriel: "",

  // Mentions légales
  raison_sociale: "",     // ex. "DAEDALUS SAS" ou nom de l'entrepreneur individuel
  forme_juridique: "",
  adresse: "",
  directeur_publication: "",
  duree_conservation: "", // ex. "3 ans après le dernier contact"
  hebergeur: "",          // ex. "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis"

  /*
   * BRANCHEMENTS
   * webhook : adresse de votre application interne qui reçoit chaque demande (POST JSON).
   *           Laissé vide, le questionnaire fonctionne mais n'envoie rien (affiché dans la console).
   * reservation : lien de votre page de prise de rendez-vous qui suit vos agendas
   *           (Cal.com, Google Agenda « agenda de réservation », Calendly…). Affichée dans le questionnaire.
   */
  // Base de l'app interne (Firebase) : chaque demande devient une fiche « Nouveau lead » dans Clients & CRM.
  // Ces deux valeurs sont publiques par nature ; la sécurité est assurée par les règles Firestore.
  firebaseProjet: "daedalus-interne",
  firebaseCle: "AIzaSyC1PrnUkmlOiX-fUVaiS0tBgkO-Z8qlsPM",
  webhook: "",
  reservation: ""
};
