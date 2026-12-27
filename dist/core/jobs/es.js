import { days } from '../job.js';
export default days(`
! Ve tú a trabajar por mí.
# Maestra de primaria = maestro, maestra, profesor, profesora, profe, docente | Se han ido 25. Con sus zapatos, 24.
pick | Objetos perdidos | Encuentra el zapato derecho de Hugo | Es ese | Zapato izquierdo; sin nombre / *Zapato derecho; «HUGO» / Chaquetas; hay 13 | Haz la lista de objetos perdidos y avisa a las familias.
tick | Excursión | Reclama la hoja a Leo y a Lucía | Recordar | Martina / *Leo / Mateo / *Lucía | Recuérdaselo a las familias que no han traído la autorización.
choose | Boletín: Mateo | Di «no calla» con cariño | Guardar | Observación: No calla / *Muy participativo / Socorro | Redacta las observaciones de los boletines con mis notas.
stamp | Cuadernos | Sella cinco cuadernos | VISTO | Martina / Leo / Lucía / Mateo / Sara | Pasa las notas de la semana.
pick | Material | Pide barras de pegamento | Pedir | Purpurina; nunca más / *Barras de pegamento; todas sin tapa / Plastificadora; de mi bolsillo | Pide el material de clase y guarda los tiques.
out | Invitación | Líbrate del claustro del viernes | Encantada / Estoy corrigiendo | Bienestar docente, obligatorio; Viernes, 14:15 | Di que no a las reuniones de los viernes por la tarde.
write | A la madre de Mateo | Explícale dónde está el hámster | Enviar | ¡Hola! Una cosilla: el hámster de clase está en la mochila de Mateo. Dice que quería ver vuestra casa. El lunes está bien. | Escribe a una familia lo que ha pasado hoy.
# Administrativa de gestoría = administrativo, administrativa, secretaria, secretario, oficinista, auxiliar administrativo, auxiliar administrativa, funcionaria, funcionario | Vuelva usted mañana. Con la fotocopia.
pick | Turnos | Llama al que trae todos los papeles | Llamar | N.º 17; falta la foto / *N.º 18; lo trae todo / N.º 19; «solo una pregunta» | Separa los expedientes: ¿cuáles están completos?
tick | Expediente 4711 | Reclama la fotocopia y la firma | Reclamar | DNI / *Fotocopia del DNI / Modelo 036 / *Firma | Escribe a quienes aún les falta algún papel.
choose | Aviso | Échale la culpa al sistema | Guardar | Hoy se ha caído: El ánimo / *El sistema / La impresora | Escribe el aviso para los clientes.
stamp | Copias | Sella cinco copias | COMPULSADO | 12-A / 12-B / 12-C / 13 / 14 | Prepara las copias y los sobres de la semana.
pick | Almuerzo | Pide el café con leche, templado | Pedir | Descafeinado; de nadie / *Con leche; templado, en vaso / Cortado; para el jefe | Apunta lo que quiere cada uno del bar.
out | Invitación | Líbrate de la reunión de las dos | Por supuesto / Tengo cita previa | Conciliación, turno de tarde; Jueves, 14:30 | Di que no a las reuniones a la hora de comer.
write | Al señor García | Explícale qué papel falta | Enviar | Estimado señor García: solo falta un papel. Lo dan en la ventanilla 3, con cita previa. La cita se pide en la 3. | Escribe con amabilidad qué papel falta.
# Rey Mago | Una noche al año, dijeron. Y en camello.
pick | ITV del camello | Pide cita para el martes | Reservar | *Martes; plaza para tres camellos / Miércoles; solo sin joroba / Viernes; solo patinetes
tick | Lista del carbón | Quita a Leo y a Sara de la lista | Perdonar | *Leo / El vecino del 3.º B / *Sara / El gato
pick | Devoluciones | Recoge la batería | Recoger | Vela perfumada; la cuarta / *Batería; los padres suplican / Calcetines; esos se quedan
stamp | Cartas tardías | Sella las últimas cinco cartas | ENTREGADO | Hugo / Lucía / Mateo / Martina / Abuela
choose | Cabalgata | Pide 40 kilos de caramelos blandos | Pedir | Caramelos: 1 kilo / *40 kilos, blandos / 40 kilos, de los que duelen
out | Invitación | Líbrate de la cena con Papá Noel | Claro que sí / Vengo de Oriente | Quién llegó antes, debate; 7 de enero, 21:00
write | A Leo, 7 años | Explica por qué no hay poni | Enviar | Querido Leo: el poni no cabía por el balcón. El camello se ofreció, y dijimos que no. Disfruta de los calcetines. M., G. y B.
`);
