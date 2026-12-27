import { days } from '../job.js';
export default days(`
! Va travailler à ma place, s'il te plaît.
# Mère de joueur de hockey | Personne a perdu de dent aujourd'hui.
pick | Heures de glace | Prends celle d'après le lever du soleil | Réserver | Samedi; 5 h 15 / *Dimanche; 11 h / Lundi; 22 h 45 | Trouve une heure de glace qui a de l'allure.
tick | Poche de hockey | Mets le protège-cou et le gant gauche | Mettre | Vieille orange / *Protège-cou / Tape à bâton / *Gant gauche | Fais la liste de l'équipement pour la pratique.
pick | Covoiturage | Demande aux Tremblay pour mardi | Demander | Les Gagnon; char plein / *Les Tremblay; deux places / Le coach; désolé, non | Organise le covoiturage de la semaine.
stamp | Billets de tirage | Estampille cinq billets | VENDU | 101 / 102 / 103 / 104 / 105 | Garde la trace des billets vendus.
choose | Collation | Mets-nous les oranges | Enregistrer | Collation : Beignes / *Oranges / Chou frisé | Inscris-nous à la semaine de collation la plus facile.
out | Invitation | Évite de devenir gérante | Ben oui / Ben non, désolée | On cherche une gérante; Jeudi, 19 h | Refuse poliment un autre poste de bénévole.
write | Au coach | Explique le patin manquant | Envoyer | Allô ! Félix a un patin. L'autre est avec le chien. On est désolés, le chien aussi. On se voit à la pratique. | Avertis le coach qu'on va être en retard.
# Fonctionnaire = fonctionnaire fédéral, fonctionnaire fédérale, gouvernement | Bonne soirée. Have a good evening.
pick | Bureau de paye | Signale qu'on t'a payée deux fois | Signaler | Pas payée; depuis mai / *Payée deux fois; depuis mai / Bien payée; jamais vu | Écris au bureau de paye pour une erreur sur ma paye.
tick | Note bilingue | Supprime les deux vieilles versions | Supprimer | *Français, vieux / English, final / *English, vieux / Français, final | Traduis cette note en anglais.
choose | Au bureau | Prends la journée où il reste une place | Enregistrer | Jour : Mardi, plein / *Mercredi, une place / Jeudi, plein | Réserve-moi une place pour mes jours au bureau.
stamp | Formulaires | Estampille cinq formulaires | REÇU | 12-A / 12-B / 12-C / 13 / 13-A | Remplis les formulaires que je remplis chaque semaine.
pick | Dossiers | Classe la note au bon ministère | Classer | MTQ; c'est les routes / *MEQ; c'est les écoles / MSG; c'est dans la soupe | Classe mes documents à la bonne place.
out | Invitation | Évite le 5 à 7 obligatoire | Certain / J'ai un match | Plaisir au travail, présence prise; Jeudi, 17 h | Refuse les rencontres après quatre heures.
write | À l'équipe | Dis-le dans les deux langues | Envoyer | Bon travail cette semaine. Good work this week. Désolé si c'est long. Sorry this is long. | Écris un petit mot à l'équipe dans les deux langues.
# Père Noël, H0H 0H0 | Une nuit par année, qu'ils disaient.
choose | Le traîneau | Pose les pneus d'hiver avant la date | Poser | Pneus : Quatre saisons / *D'hiver / Encore ceux d'été
tick | Pas fins | Enlève Félix et Rosalie de la liste | Pardonner | *Félix / Gilles d'à côté / *Rosalie / L'orignal
pick | Retours | Reprends la batterie | Reprendre | Chandelle; sa quatrième / *Batterie; les parents supplient / Bas de laine; garde ça
stamp | Courrier H0H 0H0 | Estampille les cinq dernières lettres | LIVRÉ | Alice / Félix / Zoé / Logan / Mémé
pick | Stationnement | Mets les huit rennes à Saguenay | Stationner | Montréal; lis la pancarte deux fois / *Saguenay; place pour 8 / Québec; opération déneigement
out | Invitation | Évite le karaoké des lutins | Ho ho ho / Je dors | Party de bureau, apporte ta toune; 31 décembre, 20 h
write | À Félix, 7 ans | Explique l'absence du poney | Envoyer | Cher Félix, le poney rentrait pas dans la cheminée. On a essayé deux fois. Profite bien des bas de laine. P. N.
`);
