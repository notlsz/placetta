import { days } from '../job.js';
export default days(`
! Andá vos a laburar por mí.
# Maestra de grado = maestro, maestra, profesor, profesora, docente, profe | Se fueron 28. Con su guardapolvo, 27.
pick | Objetos perdidos | Encontrá la zapatilla derecha de Bauti | Es esa | Zapatilla izquierda; sin nombre / *Zapatilla derecha; «BAUTI» / Buzos; hay 13 | Hacé la lista de objetos perdidos y avisales a las familias.
tick | Salida a la granja | Reclamales la nota a Benja y a Emma | Recordar | Olivia / *Benja / Felipe / *Emma | Recordales a las familias que falta la autorización.
choose | Boletín: Felipe | Decí «no para» con onda | Guardar | Observación: No para / *Muy participativo / Auxilio | Redactá las observaciones de los boletines con mis notas.
stamp | Cuadernos | Sellá cinco cuadernos | VISTO | Olivia / Benja / Emma / Felipe / Bauti | Pasá las notas de la semana.
pick | Útiles | Pedí plasticola | Pedir | Brillantina; nunca más / *Plasticola; todas sin tapa / Fibrones; de mi bolsillo | Pedí los materiales del aula y guardá los tickets.
out | Invitación | Zafá de la jornada del viernes | Obvio / Estoy corrigiendo | Bienestar docente, obligatoria; Viernes, 17 h | Decí que no a las reuniones de los viernes.
write | A la mamá de Felipe | Contale dónde está el hámster | Enviar | ¡Hola! Una cosita: el hámster del grado se fue en la mochila de Felipe. Dice que quería conocer tu casa. El lunes está bien. | Escribile a una mamá lo que pasó hoy.
# Contadora = contador, contable | Vence hoy. Como todo.
pick | Vencimientos | Prorrogá el que vence hoy | Prorrogar | Pérez SA; en marzo / *Gómez SRL; hoy / Club de bochas; desde 2019 | Seguí todos los vencimientos y avisame antes.
tick | Facturas | Reclamá las dos que faltan | Reclamar | Alquiler / *Asado, 6 personas / Luz / *«Varios» | Escribiles a los clientes qué facturas faltan.
choose | Asiento | Pasá el asado como gasto de clientes | Guardar | Cuenta: Personal / *Atención a clientes / Farmacia | Cargá los comprobantes del mes pasado.
stamp | Recibos | Sellá cinco recibos | PAGADO | 101 / 102 / 103 / 104 / 105 | Conciliá el banco con las facturas.
pick | Cotización | Usá el dólar que corresponde | Usar | Oficial; un número / *El de la factura; ese / El de tu cuñado; otro número | Pasame estos gastos en dólares a pesos.
out | Invitación | Zafá del «cafecito rápido» | Dale / Estoy cerrando el mes | Diez minutos, dos horas; Jueves, 18 h | Decí que no a los cafés en semana de vencimientos.
write | A Gómez | Preguntale qué es «Varios» | Enviar | Hola, Gómez. ¿Qué es «Varios, $ 480.000»? El comprobante es una servilleta de una parrilla. Muy buena, sí. Abrazo | Pedile un comprobante a un cliente.
# Rey Mago | Una noche al año, dijeron. Con 38 grados.
pick | VTV del camello | Sacá turno para el martes | Reservar | *Martes; lugar para tres camellos / Miércoles; paro / Viernes; solo motos
tick | Se portaron mal | Sacá a Benja y a Olivia de la lista | Perdonar | *Benja / El vecino del 3.º B / *Olivia / El gato
pick | Devoluciones | Llevate la batería | Retirar | Vela aromática; la cuarta / *Batería; los viejos suplican / Medias; quedan
stamp | Cartas atrasadas | Sellá las últimas cinco cartas | ENTREGADO | Bauti / Emma / Felipe / Olivia / Abuela
choose | Agua y pastito | Pedí pasto para tres camellos | Pedir | Pasto: Un puñado / *Tres fardos / Sintético
out | Invitación | Zafá del asado con Papá Noel | De una / Vengo de Oriente | Quién llegó antes, debate; 7 de enero, 21 h
write | A Benja, 7 años | Explicá por qué no llegó el poni | Enviar | Querido Benja: el poni no entraba por el balcón. El camello se ofreció y le dijimos que no. Disfrutá las medias. Los Reyes
`);
