import { days } from '../job.js';
/** A day for the jobs people type most. See en.js. */
export default days(`
# Infirmière = infirmier, aide-soignante, aide-soignant, sage-femme, ambulancier, ambulancière, auxiliaire de vie | Fini. Ça sonne déjà à la 4.
pick | Planning | Donne la nuit de jeudi à Tom | Échanger | Ana; t'en doit déjà deux / *Tom; aime les nuits / Personne; donc toi | Trouve quelqu'un pour prendre ma nuit de jeudi.
tick | Chariot | Recommande gants M et sparadrap | Commander | *Gants, M / Gants, XXL / *Sparadrap / Patience | Recommande ce qui manque sur le chariot.
choose | Feuille de pause | Note ta pause | Enregistrer | Pause : 30 minutes / 10 minutes, debout / *Quelle pause ? | Remplis ma feuille d'heures de la semaine.
out | Invitation | Échappe à l'atelier bien-être | Avec joie / Je suis de garde | Le calme au travail; mardi 14 h, ton jour de repos | Refuse gentiment quand on me rappelle encore.
write | À l'équipe du matin | Avoue pour la crème dessert | Envoyer | Bonjour ! Nuit calme, pardon pour le mot. La crème dessert du frigo était une urgence médicale. Je vous en dois une. | Écris une relève courte pour l'équipe.
# Médecin = docteur, généraliste, médecin généraliste, interne, chirurgien, chirurgienne, pédiatre, dentiste, vétérinaire, pharmacien, pharmacienne, kiné | Quarante patients, un café, froid.
pick | Fax reçus | Classe celui qu'on arrive à lire | Classer | Page 1 sur 14; à l'envers / Page blanche; reçue deux fois / *Résultat du labo; lisible | Trie les fax et range chacun au bon endroit.
tick | À signer | Signe l'arrêt et l'ordonnance | Signer | *Arrêt de travail / Mes propres vacances / *Ordonnance / Formulaire vide | Prépare les papiers, je n'ai plus qu'à signer.
stamp | Mutuelles | Tamponne cinq relances | ENCORE | A-12 / B-7 / C-31 / D-2 / E-19 | Réécris à la mutuelle avec tout ce qu'elle a demandé.
out | Invitation | Échappe à la formation logiciel | Avec plaisir / J'ai des patients | Le nouveau système, partie 6; jeudi, à midi | Refuse tout ce qui tombe sur ma pause déjeuner.
write | À l'accueil | Demande ce qui se passe à dix heures | Envoyer | Petite question : à dix heures j'ai neuf personnes, et il n'y a qu'un moi. Huit d'entre elles aimeraient-elles une autre heure ? Merci. | Demande à l'accueil de déplacer les rendez-vous en double.
# Avocate = avocat, juriste, notaire, juge, huissier, assistante juridique, conseil juridique | Je vous prie d'agréer ma fatigue distinguée.
pick | Versions | Ouvre celle qui est vraiment finale | Ouvrir | Contrat final; non / Contrat bis; non plus / *Contrat signé; c'est lui | Compare ces deux versions et dis-moi ce qui a changé.
tick | Feuille de temps | Facture l'appel et le mail | Facturer | *Appel / Déjeuner / *Mail au sujet de l'appel / Idées sous la douche | Remplis ma feuille de temps d'après mon agenda.
choose | Courrier | Termine presque gentiment | Enregistrer | Formule : Bien à vous / *Salutations distinguées / Rendez-vous au tribunal | Lis ce contrat et relève ce qui est inhabituel.
out | Invitation | Échappe au petit-déjeuner réseau | Avec plaisir / Sous réserve, non | Croissants et conformité; mercredi 7 h | Décline ce qui ne se facture pas.
write | À la partie adverse | Réclame la page manquante | Envoyer | Chère consœur, nous avons reçu les pages une à onze et treize à quarante. Sûrement un hasard. Pourrions-nous voir la douze ? | Écris à la partie adverse et réclame ce qui manque.
# Comptable = expert-comptable, experte-comptable, contrôleur de gestion, contrôleuse de gestion, daf, auditeur, auditrice, banquier, banquière, conseiller bancaire, gestionnaire de paie | Ça tombe juste. Que personne ne touche à rien.
pick | Boîte à chaussures | Garde le ticket lisible | Garder | Ticket effacé; un poème ? / *Facture papier; 24,90 € / Serviette; "resto, promis" | Trie ces tickets et mets-les dans un tableau.
tick | Clôture du mois | Relance le relevé et la paie | Relancer | *Relevé bancaire / La météo / *Bulletins de paie / Ma jeunesse | Demande à chacun les pièces qui manquent.
choose | Compte | Trouve un compte pour le karaoké | Imputer | Compte : Déplacements / *Cohésion d'équipe / Santé | Passe ces dépenses sur les bons comptes.
stamp | Rapprochement | Valide cinq comptes | C'EST BON | 401 / 411 / 512 / 607 / 625 | Rapproche mon relevé de banque et mes comptes.
write | À un client | Demande les justificatifs, gentiment | Envoyer | Bonjour ! La boîte est bien arrivée, merci. Elle contient 340 tickets, deux clés et un sandwich. Voulez-vous récupérer les clés ? | Relance un client pour les pièces qui manquent.
# Développeur = développeuse, dev, programmeur, programmeuse, informaticien, informaticienne, ingénieur, ingénieure, ingénieur informatique, admin système, testeur | Tout sauf le code. De rien.
pick | Point du matin | Dis ce que tu as fait hier | Publier | "Comme lundi"; honnête / *"Débloqué un truc"; sonne bien / Rien; micro coupé | Écris mon point du matin d'après les tickets d'hier.
tick | Vieux tickets | Ferme les deux sur le bleu | Fermer | *Bouton bleu / Serveur en feu / *Bouton trop bleu / Connexion cassée | Passe les vieux tickets et ferme ce qui est réglé.
choose | Estimation | Estime comme d'habitude | Enregistrer | Charge : Un jour / *Un jour, donc deux semaines / Personne ne sait | Transforme cette discussion en tickets.
out | Invitation | Échappe à la réunion sur la vitesse | Bien sûr / Je dois redémarrer | Pourquoi va-t-on moins vite ?; jeudi, toute la journée | Refuse ce qui tombe pendant mes heures calmes.
write | À toute la boîte | Explique la panne en français | Envoyer | Bonjour à tous, tout remarche. C'était une espace. Une seule. Nous lui avons parlé, ça ne se reproduira plus. | Explique cette panne à ceux qui ne codent pas.
# Graphiste = designer, directeur artistique, directrice artistique, architecte, illustrateur, illustratrice, décoratrice d'intérieur, architecte d'intérieur, styliste, photographe | Le logo est plus gros. Tout le reste est moins bien.
pick | Retours | Prends celui qui sert à quelque chose | Accepter | "Plus punchy"; les commerciaux / *"Logo coupé"; exact / "Ma nièce dessine"; tant mieux | Tire de ces retours ce que je dois vraiment changer.
tick | Fichiers | Supprime les deux vieux finals | Supprimer | *Final, vieux / Charte / *Final, plus vieux / Logo vectoriel | Range mon dossier de projet.
choose | Couleur maison | Prends le bleu que veut le patron | Enregistrer | Bleu : L'ancien / *La voiture de sa femme / Bleu, mais vert | Note ce qui a été décidé pour les couleurs.
stamp | Photos libres | Refuse cinq poignées de main | NON MERCI | Main 1 / Main 2 / Main 3 / Main 4 / Main 5 | Trouve des photos libres qui n'en ont pas l'air.
write | Au client | Dis non à la police de mariage | Envoyer | Merci pour l'idée ! Cette police est très chaleureuse. Trop. Votre mise en demeure ressemble à un faire-part. On en parle ? | Réponds au client gentiment et sauve la maquette.
# Commercial = commerciale, vendeur, vendeuse, agent immobilier, agente immobilière, technico-commercial, responsable commercial, chargé d'affaires, assureur | Je me permets de vous relancer. Bonne nuit.
pick | Relances | Relance celui qui a ouvert 14 fois | Relancer | Dana; en congé depuis juin / *Victor; a ouvert 14 fois / Lou; "désinscription" | Écris à tous ceux qui n'ont pas répondu.
tick | Fiche client | Remplis ce que le chef regarde | Enregistrer | *Prochaine étape / Pointure / *Date de signature / Émotions | Mets à jour les fiches d'après mes notes d'appel.
choose | Le gros client | Sois honnête sur le gros dossier | Déplacer | Étape : Signé / *"On vous recontacte" / Perdu au juridique | Dis-moi quels devis se sont endormis.
stamp | Cartes de visite | Saisis cinq cartes de visite | AJOUTÉ | Carte 1 / Carte 2 / Carte 3 / Carte 4 / Carte 5 | Transforme ces cartes de visite en contacts.
write | À Victor | Relance sans relancer | Envoyer | Bonjour Victor, je ne vous relance pas. Je passais juste près de votre boîte mail. Jeudi vous va, ou dois-je cesser d'être charmant ? | Écris une relance courte qui n'en a pas l'air.
# RH = ressources humaines, drh, recruteur, recruteuse, chargée de recrutement, responsable rh, chargé rh | Nous gardons votre CV. Vraiment.
pick | Candidatures | Convoque celle qui a lu l'annonce | Inviter | "Messieurs"; mauvaise boîte / *Nora; connaît le poste / "Ninja"; sans adresse | Lis ces candidatures et dis-moi qui convient, et pourquoi.
tick | Annonce | Supprime "rockstar" et "babyfoot" | Supprimer | *Rockstar / Salaire / *Babyfoot / Horaires | Écris une annonce qu'on a envie de lire.
fill | Entretien | Place Nora mardi à 15 h | Réserver | Qui = Nora / Quand = Mardi, 15 h / Salle = Celle avec des chaises | Trouve un créneau qui va à nous quatre.
stamp | Congés | Valide cinq demandes de congés | PROFITEZ | Lina / Hugo / Aïcha / Tom / Chloé | Vérifie que les congés ne se chevauchent pas.
write | À toute la cuisine | Écris le mot sur le poisson | Envoyer | Bonjour à tous. Ceci ne vise personne. Le poisson, c'est très bon. Le micro-ondes est à tout le monde. Les deux sont vrais. Les RH | Écris un mot aimable pour la cuisine.
# Patron = patronne, chef d'entreprise, gérant, gérante, fondateur, fondatrice, entrepreneur, entrepreneuse, indépendant, indépendante, freelance, auto-entrepreneur, ceo, directeur, directrice | Personne n'a démissionné. Même pas moi.
pick | Abonnements | Résilie celui que personne n'utilise | Résilier | Café; porteur / *Horoscope d'équipe; 89 € par mois / La banque; tentant | Trouve les abonnements inutiles et résilie-les.
tick | Rapport | Garde la belle courbe et la photo | Garder | *Courbe qui monte / Courbe qui descend / *Photo d'équipe / Apprentissages | Fais un rapport avec les chiffres du mois dernier.
choose | La situation | Dis-le comme il faut | Enregistrer | État : À sec / *Très sollicités / Demandez à ma mère | Écris ce qui compte vraiment cette semaine.
out | Invitation | Échappe au "petit café rapide" | Quand tu veux / Mon cerveau est pris | "Juste pour échanger"; jeudi 16 h | Refuse gentiment tous les petits cafés rapides.
write | À l'Urssaf | Réponds à l'Urssaf | Envoyer | Madame, Monsieur, veuillez trouver ci-joint le formulaire demandé, pour la troisième fois. C'est devenu un ami. Cordialement | Lis ce courrier et dis-moi ce qu'on me demande.
# Étudiante = étudiant, doctorant, doctorante, lycéen, lycéenne, élève, stagiaire, alternant, alternante, apprenti, apprentie | À rendre 23 h 59. Rendu 23 h 58. Endormie 0 h 04.
pick | Bibliothèque | Prends le tome que personne n'a | Emprunter | Tome 1; 40 en attente / *Tome 2; là, bizarrement / Le film; ça ne compte pas | Trouve cinq bonnes sources pour mon mémoire.
tick | Travail de groupe | Remercie les deux qui ont bossé | Remercier | *Mia / Hugo, "débordé" / *Omar / "C'est qui ?" | Fais un planning pour notre travail de groupe.
choose | Excuse | Prends-en une nouvelle | Enregistrer | Motif : Le chien / *Le RER / Le chien, encore | Transforme mes notes en questions de révision.
out | Invitation | Échappe au groupe de révision | Oh, des fiches / Je révise seule | "On n'y révise jamais"; mardi 20 h | Organise ma semaine pour que je dorme aussi.
write | À la professeure | Demande deux jours de plus | Envoyer | Madame, le mémoire est presque fini. J'ai le titre, la fin et un très bon pressentiment. Puis-je rendre le reste vendredi ? | Demande un délai, poliment et à temps.
# Maman = papa, mère, père, parent, mère au foyer, père au foyer, nounou, assistante maternelle, mamie, papi, grand-mère, grand-père | On m'appelle ? Où est mon téléphone ? Dans ma main.
pick | Sac de piscine | Trouve l'autre palme | Emballer | Une chaussette; pas à nous / *Palme bleue; sous le lit / Lunettes; pour une poupée | Fais la liste du sac pour chaque jour.
tick | Cahier de liaison | Signe la sortie et les allergies | Signer | *Sortie au zoo / Pétition pour la récré / *Allergies / Kermesse, encore | Lis le mot de l'école et dis-moi quoi faire, et pour quand.
choose | Dîner | Un plat que les trois mangent | Cuisiner | Ce soir : Poisson / *Coquillettes / Coquillettes, avec discours | Prévois cinq dîners et la liste de courses.
out | Invitation | Échappe au septième anniversaire | Quelle joie / On a un truc | Trampolines, 20 enfants; dimanche 10 h | Réponds aux invitations et trouve les cadeaux.
write | Au groupe des parents | Demande à qui est le manteau | Envoyer | Bonsoir ! Nous avons un manteau qui n'est pas à nous. Dedans : onze cailloux et un demi-croissant. Ils vont bien, ils vous attendent. | Résume le groupe des parents. Qu'est-ce que je dois faire ?
`);
