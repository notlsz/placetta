import { days } from '../job.js';
export default days(`
! Va travailler à ma place, une fois.
# Institutrice = instituteur, prof, professeur, enseignant, enseignante, institutrice maternelle | 22 sont rentrés. 21 avec leurs bottines.
pick | Objets trouvés | Trouve la bottine droite de Noé | C'est elle | Bottine gauche; sans nom / *Bottine droite; « NOÉ » / Bonnets; il y en a 13 | Fais la liste des objets trouvés et préviens les parents.
tick | Classes vertes | Relance Lucas et Emma pour le papier | Relancer | Nora / *Lucas / Arthur / *Emma | Relance les parents qui n'ont pas rendu le papier.
choose | Bulletin : Arthur | Dis « babelaire » gentiment | Enregistrer | Remarque : Babelaire / *Participe volontiers / Au secours | Rédige les bulletins à partir de mes notes.
stamp | Cahiers | Tamponne cinq cahiers | VU | Nora / Lucas / Emma / Arthur / Louise | Encode les points de la semaine.
pick | Fournitures | Commande des bâtons de colle | Commander | Paillettes; plus jamais / *Bâtons de colle; tous sans bouchon / Marqueurs; de ma poche | Commande le matériel de la classe et garde les tickets.
out | Invitation | Échappe à la réunion du mercredi | Avec plaisir / J'ai des corrections | Le bien-être, obligatoire; Mercredi, 13 h | Refuse les réunions du mercredi après-midi.
write | À la maman d'Arthur | Explique-lui où est le hamster | Envoyer | Bonjour ! Petite chose : le hamster de la classe est dans la mallette d'Arthur. Il voulait voir la maison. Lundi, ça ira. | Écris à des parents ce qui s'est passé aujourd'hui.
# Fonctionnaire fédérale = fonctionnaire, fonctionnaire fédéral, employé, employée | Bonne soirée. Goeienavond.
pick | Guichet | Appelle le numéro qui a tous ses papiers | Appeler | N° 17; photo manquante / *N° 18; tout est là / N° 19; « juste une question » | Trie les dossiers : lesquels sont complets ?
tick | Note bilingue | Supprime les deux anciennes versions | Supprimer | *FR, ancien / NL, final / *NL, ancien / FR, final | Traduis cette note en néerlandais.
choose | Compétence | Trouve qui s'en occupe | Envoyer | C'est pour : Le fédéral / *La Région / La commune, demain | Dis-moi quel service s'occupe de quoi.
stamp | Dossiers | Tamponne cinq dossiers | REÇU | 12bis / 12ter / 13 / 14 / 15 | Prépare les courriers types de la semaine.
pick | Train | Prends celui qui roule | Réserver | 16 h 04; supprimé / *16 h 34; en retard, mais là / 17 h 04; grève | Trouve-moi un train qui roule vraiment.
out | Invitation | Échappe à la réunion bilingue | Graag / J'ai déjà réunion | Comité sur les comités; Vendredi, 15 h | Refuse toute réunion sans ordre du jour.
write | À M. Peeters | Explique-lui le septième gouvernement | Envoyer | Cher Monsieur, votre dossier est complet. Il ne manque que l'accord de l'autre côté de la rue. C'est une autre Région. | Écris poliment à quelqu'un ce qu'il manque.
# Saint-Nicolas | Un âne, un bateau, trois langues.
pick | Contrôle technique | Prends mardi pour l'âne | Réserver | *Mardi; place pour un âne / Mercredi; chevaux seulement / Vendredi; vélos seulement
tick | Pas sages | Retire Lucas et Nora de la liste | Pardonner | *Lucas / M. Janssens, 2e étage / *Nora / Le chat
pick | Service après-vente | Reprends la batterie | Reprendre | Bougie parfumée; sa quatrième / *Batterie; les parents supplient / Spéculoos; on garde
stamp | Lettres en retard | Tamponne les cinq dernières lettres | LIVRÉ | Noé / Emma / Arthur / Louise / Bobonne
choose | Hotte | Commande 40 kilos de mandarines | Commander | Mandarines : 1 kilo / *40 kilos / Choux de Bruxelles
out | Invitation | Échappe au souper du personnel | Volontiers / Je dors | Boulettes et karaoké; 31 décembre, 20 h
write | À Lucas, 7 ans | Explique l'absence du poney | Envoyer | Cher Lucas, le poney ne passait pas dans la cheminée. L'âne était vexé. Profite bien des chaussettes. Ton grand ami, S. N.
`);
