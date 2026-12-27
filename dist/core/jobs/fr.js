import { days } from '../job.js';
export default days(`
! Va bosser à ma place.
# Maîtresse d'école = prof, professeur, professeure, enseignant, enseignante, instit, instituteur, institutrice, maître d'école, maîtresse, professeur des écoles | 27 sont rentrés. 26 avec leurs chaussures.
pick | Objets trouvés | Trouve la chaussure droite de Léo | C'est elle | Chaussure gauche; sans nom / *Chaussure droite; « LÉO » / Bonnets; il y en a 13 | Fais la liste des objets trouvés et préviens les parents.
tick | Sortie scolaire | Relance Hugo et Inès pour le mot signé | Relancer | Jade / *Hugo / Gabriel / *Inès | Relance les parents qui n'ont pas rendu le mot.
choose | Livret : Enzo | Dis « bavard » gentiment | Enregistrer | Appréciation : Bavard / *Participe volontiers / Au secours | Rédige les appréciations à partir de mes notes.
stamp | Cahiers | Tamponne cinq cahiers | VU | Jade / Hugo / Inès / Enzo / Louise | Saisis les notes de la semaine.
pick | Fournitures | Commande des bâtons de colle | Commander | Paillettes; plus jamais / *Bâtons de colle; tous sans bouchon / Plastifieuse; de ma poche | Commande le matériel de la classe et garde les factures.
out | Invitation | Échappe à la réunion du mercredi | Avec joie / J'ai des copies | Le bien-être, obligatoire; Mercredi, 14 h | Refuse les réunions du mercredi après-midi.
write | À la maman d'Enzo | Explique-lui où est le hamster | Envoyer | Bonjour ! Petite chose : le hamster de la classe est dans le sac d'Enzo. Il dit qu'il voulait prendre l'air. Lundi, ça ira. | Écris à des parents ce qui s'est passé aujourd'hui.
# Manager de proximité = manager, chef de projet, cheffe de projet, chef d'équipe, responsable d'équipe, assistante, assistant, secrétaire, employé de bureau, employée de bureau, assistante de direction, fonctionnaire, cadre, chef de produit | On en reparle après la pause.
pick | Notes de frais | Valide les croissants | Valider | *Croissants; 14,20 € / Augmentation; à l'étude depuis 2023 / Fauteuil; il manque 3 devis | Passe en revue les petites notes de frais.
tick | Diapo 41 | Enlève « synergie » et « impacter » | Supprimer | *Synergie / De vrais chiffres / *Impacter / Prochaines étapes | Fais cinq diapos claires avec mes notes.
pick | Salle de réunion | Réserve la salle où l'écran marche | Réserver | Salle Mercure; écran cassé / *Salle Vénus; écran qui marche / Salle Pluton; n'existe plus | Réserve une salle pour huit mardi à dix heures.
choose | Point projet | Fais passer le rouge pour de l'orange | Modifier | Statut : Rouge / *Orange / Vert | Écris mon point projet de la semaine.
stamp | Congés | Valide cinq demandes de congés | ACCORDÉ | Priya / Karim / Chloé / Yann / Sophie | Vérifie que les congés ne se chevauchent pas.
out | Invitation | Échappe à la réunion pour préparer la réunion | Avec plaisir / J'ai un train | Moins de réunions, volet 3; Vendredi, 17 h 30 | Refuse toute réunion sans ordre du jour.
write | À l'équipe | Dis merci, comme un humain | Envoyer | Merci à tous, belle semaine. Rentrez chez vous. Je ferai la diapo sur la déconnexion. | Écris un petit merci à mon équipe.
# Père Noël | Une nuit par an, on m'avait dit.
pick | Contrôle technique | Prends mardi pour le traîneau | Réserver | *Mardi; place pour 8 rennes / Mercredi; sans rennes / Vendredi; vélos seulement
tick | Pas sages | Retire Hugo et Jade de la liste | Pardonner | *Hugo / M. Dubois, 2e étage / *Jade / Le chat
pick | Service après-vente | Reprends la batterie | Reprendre | Bougie parfumée; sa quatrième / *Batterie; les parents supplient / Chaussettes; finalement, très bien
stamp | Lettres en retard | Tamponne les cinq dernières lettres | LIVRÉ | Léo / Inès / Enzo / Louise / Mamie
choose | Au pied du sapin | Demande du lait l'an prochain | Enregistrer | Boisson : Vin chaud / *Lait / Encore du vin chaud
out | Invitation | Échappe au karaoké des lutins | Ho ho ho / Je dors | Pot de fin d'année, venir avec une chanson; 31 décembre, 20 h
write | À Hugo, 7 ans | Explique l'absence du poney | Envoyer | Cher Hugo, le poney ne passait pas dans la cheminée. Nous avons essayé deux fois. Profite bien des chaussettes. P. N.
`);
