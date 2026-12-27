import { days } from '../job.js';
export default days(`
! Va bosser à ma place.
# Maîtresse d'école = enseignant, enseignante, prof, instituteur, institutrice, professeur | 21 sont rentrés. 20 avec leurs pantoufles.
pick | Objets trouvés | Trouve la pantoufle droite de Noah | C'est elle | Pantoufle gauche; sans nom / *Pantoufle droite; « NOAH » / Gourdes; il y en a 13 | Fais la liste des objets trouvés et préviens les parents.
tick | Camp de ski | Relance Luca et Mia pour le papier | Relancer | Léa / *Luca / Nathan / *Mia | Relance les parents qui n'ont pas rendu le papier.
choose | Bulletin : Nathan | Dis « bavard » gentiment | Enregistrer | Remarque : Bavard / *Participe volontiers / Au secours | Rédige les bulletins à partir de mes notes.
stamp | Cahiers | Tamponne cinq cahiers | VU | Léa / Luca / Mia / Nathan / Zoé | Saisis les notes de la semaine.
pick | Fournitures | Commande des bâtons de colle | Commander | Paillettes; plus jamais / *Bâtons de colle; tous sans bouchon / Flûtes; 21, pourquoi | Commande le matériel de la classe et garde les quittances.
out | Invitation | Échappe à la séance du mercredi | Volontiers / J'ai des corrections | Séance sur les séances; Mercredi, 13 h 30 | Refuse les séances du mercredi après-midi.
write | À la maman de Nathan | Explique-lui où est le hamster | Envoyer | Bonjour ! Petite chose : le hamster de la classe est dans le sac de Nathan. Il voulait prendre l'air. Lundi, ça joue. | Écris à des parents ce qui s'est passé aujourd'hui.
# Fiduciaire = comptable, expert-comptable | Au centime près. C'était une pièce de cinq.
pick | Différence | Trouve les cinq centimes | Trouvé | Matériel de bureau; juste / Croissants; juste aussi, hélas / *Parcomètre à Nyon; -.05 | Cherche la différence dans ce décompte.
tick | Pièces | Demande les deux qui manquent | Relancer | Loyer / *Souper, 6 personnes / Électricité / *« Divers » | Écris aux clients quelles pièces manquent.
choose | Écriture | Passe la fondue en frais de clients | Enregistrer | Compte : Privé / *Frais de clients / Médicaments | Passe les écritures du mois dernier.
stamp | Bouclements | Tamponne cinq bouclements | CONTRÔLÉ | Nyon / Morges / Vevey / Sion / Bulle | Prépare les bouclements.
pick | Délais | Prolonge celui qui tombe demain | Prolonger | Favre SA; fin mars / *Rochat Sàrl; demain / Club de lutte; depuis 2019 | Surveille tous les délais d'impôts.
out | Invitation | Échappe à l'apéro spontané | Volontiers / Je boucle | Spontané, dans trois semaines; Jeudi, 17 h | Refuse les rendez-vous pendant les bouclements.
write | À M. Rochat | Demande ce qu'est « Divers » | Envoyer | Bonjour M. Rochat, que veut dire « Divers, Fr. 4800.– » ? La quittance est un sous-verre de bière. Meilleures salutations | Demande une pièce à un client.
# Père Noël | Une nuit par an, on m'avait dit.
pick | Expertise | Prends mardi pour le traîneau | Réserver | *Mardi; place pour 8 rennes / Mercredi; vaches seulement / Vendredi; vélos seulement
tick | Pas sages | Retire Luca et Léa de la liste | Pardonner | *Luca / M. Favre, 2e étage / *Léa / Le chat
pick | Service après-vente | Reprends la batterie | Reprendre | Bougie parfumée; sa quatrième / *Batterie; les parents supplient / Chaussettes; tout de bon
stamp | Lettres en retard | Tamponne les cinq dernières lettres | LIVRÉ | Noah / Mia / Nathan / Zoé / Mamie
choose | Parking | Mets le traîneau en zone bleue | Parquer | Place : Zone jaune, amende / *Zone bleue, avec disque / Devant la gendarmerie
out | Invitation | Échappe au karaoké des lutins | Ho ho ho / Je dors | Souper d'entreprise, avec chanson; 31 décembre, 20 h
write | À Luca, 7 ans | Explique l'absence du poney | Envoyer | Cher Luca, le poney ne passait pas dans la cheminée. Nous avons essayé deux fois. Profite bien des chaussettes. P. N.
`);
