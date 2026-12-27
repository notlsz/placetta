import { days } from '../job.js';
export default days(`
! Trabaja tú por mí, ¿sí?
# Maestra de primaria = maestro, maestra, profesor, profesora, docente | Se fueron 24. Uno dejó un diente.
pick | Materiales | Pide más pañuelos | Pedir | *Pañuelos; día 3 del resfriado / Brillantina; nunca más / Marcadores; todos secos | Pide el material del salón y guarda los recibos para los impuestos.
tick | Excursión | Pídeles el permiso a Mateo y a Emma | Recordar | Sofía / *Mateo / Liam / *Emma | Recuérdales a los papás que falta el permiso.
choose | Calificaciones: Liam | Di «no para de hablar» con cariño | Guardar | Comentario: No para de hablar / *Le gusta compartir / Auxilio | Redacta los comentarios de las calificaciones con mis notas.
stamp | Lectura | Sella cinco hojas de lectura | LEÍDO | Sofía / Mateo / Emma / Liam / Mía | Pasa el registro de lectura de la semana.
pick | Suplente | Consigue suplente para el viernes | Reservar | Mr. Ruiz; solo educación física / *Ms. Patel; libre el viernes / La directora; «con mucho gusto» | Busca suplente para mi clase del viernes.
out | Invitación | Líbrate de la junta del viernes | ¡Claro! / Me toca el autobús | Esto era un correo; Viernes, 3:30 PM | Di que no a las juntas después de clases.
write | A la mamá de Liam | Explícale dónde está el hámster | Enviar | ¡Hola! Una cosita: el hámster de la clase se fue en la mochila de Liam. Dice que él se lo pidió. ¿Puede volver el lunes? | Escríbele a una mamá lo que pasó hoy.
# Mamá = mama, papá, madre, padre, ama de casa | Turno de 24 horas. Sin propina.
pick | Citas | Cambia el dentista al martes | Cambiar | Lunes; hay partido / *Martes; todos libres / Jueves; junta de la escuela | Organiza las citas de toda la familia.
tick | Mercado | Compra leche y cilantro | Comprar | Galletas / *Leche / Otro sartén / *Cilantro | Haz la lista del mercado de la semana.
choose | Cena | Decide de una vez | Guardar | Cena: ¿Qué quieren? / *Tacos / Cereal | Planea las cenas de la semana.
stamp | Papeles de la escuela | Firma cinco papeles | FIRMADO | Fotos / Paseo / Coro / Fútbol / Otro | Llena los papeles de la escuela.
pick | Cuarto | Encuentra el otro calcetín | Ese es | Debajo de la cama; pizza / *Detrás del sofá; el calcetín / En el perro; el tercero | Haz una lista de lo que hay que reponer.
out | Invitación | Líbrate de organizar la fiesta | Con gusto / Ya me tocó tres veces | Voluntarias para el festival; Jueves, 7 PM | Di que no con cariño a otro favor.
write | Al chat familiar | Avisa que hoy descansas | Enviar | Familia: hoy mamá no contesta. La cena está en el refri. El refri es la cosa fría de la cocina. Los quiero. | Escribe un mensaje para el chat de la familia.
# Santa Claus | Una noche al año, dijeron.
pick | Revisión del trineo | Reserva el martes para el trineo | Reservar | *Martes; lugar para 8 renos / Miércoles; sin renos / Viernes; solo trocas
tick | Mal portados | Quita a Mateo y a Mía de la lista | Perdonar | *Mateo / El vecino Steve / *Mía / El gato
pick | Devoluciones | Llévate la batería | Recoger | Vela aromática; la cuarta / *Batería; los papás suplican / Calcetines; esos se quedan
stamp | Cartas tardías | Sella las últimas cinco cartas | ENTREGADO | Sofía / Liam / Emma / Leo / Abuelita
choose | Junto al árbol | Pide menos tamales el otro año | Guardar | Para Santa: 24 tamales / *Leche y galletas / Más tamales
out | Invitación | Líbrate del karaoke de los duendes | Jo, jo, jo / Ya me dormí | Traer una canción y un platillo; 31 de diciembre, 8 PM
write | A Mateo, 7 años | Explica por qué no llegó el poni | Enviar | Querido Mateo: el poni no cupo por la chimenea. Lo intentamos dos veces. Disfruta tus calcetines. S. C.
`);
