import { days } from '../job.js';
/** A day for the jobs people type most. See en.js. */
export default days(`
# Enfermera = enfermero, auxiliar de enfermería, cuidadora, cuidador, paramédico, matrona, partera | Se acabó. Ya suena el timbre de la 4.
pick | Turnos | Dale a Tomás la noche del jueves | Cambiar | Ana; ya te debe dos / *Tomás; le gustan las noches / Nadie; o sea, tú | Busca a alguien que me cambie la noche del jueves.
tick | Carrito | Pide guantes M y esparadrapo | Pedir | *Guantes, M / Guantes, XXL / *Esparadrapo / Paciencia | Pide lo que falta en el carrito.
choose | Hoja de descansos | Anota tu descanso | Guardar | Descanso: 30 minutos / 10 minutos, de pie / *¿Qué descanso? | Llena mi hoja de horas de la semana.
out | Invitación | Escápate del taller de bienestar | Qué ilusión / Tengo guardia | Calma en el trabajo; martes 14:00, tu día libre | Di que no, con cariño, cuando me vuelvan a llamar.
write | Al turno de mañana | Confiesa lo del flan | Enviar | ¡Buenos días! Noche tranquila, perdón por la palabra. El flan de la nevera fue una emergencia médica. Les debo uno. | Escribe un relevo corto para el equipo.
# Médica = médico, doctor, doctora, médico de familia, residente, cirujano, cirujana, pediatra, dentista, odontólogo, odontóloga, veterinario, veterinaria, farmacéutico, farmacéutica | Cuarenta pacientes, un café, frío.
pick | Faxes | Archiva el que se puede leer | Archivar | Página 1 de 14; al revés / Hoja en blanco; llegó dos veces / *Análisis; legible | Ordena los faxes y pon cada uno en su sitio.
tick | Para firmar | Firma la baja y la receta | Firmar | *Baja / Mis vacaciones / *Receta / Formulario vacío | Deja los papeles listos para que yo solo firme.
stamp | Seguros | Sella cinco reclamaciones | OTRA VEZ | A-12 / B-7 / C-31 / D-2 / E-19 | Escribe otra vez al seguro con todo lo que pidió.
out | Invitación | Escápate del curso del programa nuevo | Con gusto / Tengo pacientes | El nuevo sistema, parte 6; jueves, a la hora de comer | Rechaza todo lo que caiga en mi hora de comer.
write | A recepción | Pregunta qué pasa a las diez | Enviar | Una duda: a las diez tengo nueve personas y un solo yo. ¿A ocho de ellas les gustaría otra hora? Gracias. | Pide a recepción que mueva las citas dobles.
# Abogada = abogado, licenciada en derecho, notario, notaria, juez, jueza, asesora legal, asesor legal, procurador | Sin otro particular, buenas noches.
pick | Versiones | Abre la que de verdad es final | Abrir | Contrato final; no lo es / Contrato nuevo; es viejo / *Contrato firmado; este sí | Compara estas dos versiones y dime qué cambió.
tick | Hoja de horas | Cobra la llamada y el correo | Cobrar | *Llamada / Comida / *Correo sobre la llamada / Ideas en la ducha | Llena mi hoja de horas según mi agenda.
choose | Carta | Despídete casi con cariño | Guardar | Cierre: Un abrazo / *Atentamente / Nos vemos en el juzgado | Lee este contrato y señala lo que no es normal.
out | Invitación | Escápate del desayuno de contactos | Será un placer / Sin perjuicio, no | Cruasanes y cumplimiento; miércoles 7:00 | Rechaza lo que no se puede cobrar.
write | A la parte contraria | Pide la página que falta | Enviar | Estimada colega: recibimos las páginas una a once y trece a cuarenta. Seguro es casualidad. ¿Nos permite ver la doce? | Escribe a la parte contraria y pide lo que falta.
# Contadora = contador, contable, auditor, auditora, administrativo contable, asesor fiscal, asesora fiscal, financiero, banquero, banquera, asistente contable | Cuadra. Que nadie toque nada.
pick | Caja de zapatos | Guarda el recibo legible | Guardar | Tique borrado; ¿un poema? / *Factura; 24,90 / Servilleta; "comida, lo juro" | Ordena estos recibos y ponlos en una hoja.
tick | Cierre de mes | Reclama el extracto y la nómina | Reclamar | *Extracto del banco / El clima / *Nómina / Mi juventud | Pide a cada uno los papeles que faltan.
choose | Cuenta | Busca cuenta para el karaoke | Registrar | Cuenta: Viajes / *Unión del equipo / Salud | Pon estos gastos en las cuentas correctas.
stamp | Conciliación | Aprueba cinco cuentas | CUADRA | 1010 / 1020 / 2010 / 4010 / 5020 | Concilia mi extracto con los libros.
write | A un cliente | Pide los recibos, con cariño | Enviar | ¡Hola! Llegó la caja, gracias. Trae 340 recibos, dos llaves y un bocadillo. ¿Quiere que le devolvamos las llaves? | Recuérdale a un cliente los recibos que faltan.
# Programadora = programador, desarrollador, desarrolladora, ingeniero, ingeniera, ingeniero de sistemas, ingeniera de sistemas, informático, informática, sistemas, soporte técnico | Todo menos el código. De nada.
pick | Reunión de las nueve | Di qué hiciste ayer | Publicar | "Lo mismo que el lunes"; honesto / *"Desbloqueé algo"; suena bien / Nada; micrófono apagado | Escribe mi resumen con los tiques de ayer.
tick | Tiques viejos | Cierra los dos del azul | Cerrar | *Botón azul / Servidor en llamas / *Botón muy azul / No deja entrar | Repasa los tiques viejos y cierra lo resuelto.
choose | Estimación | Estima como siempre | Guardar | Esfuerzo: Un día / *Un día, o sea, dos semanas / Nadie sabe | Convierte esta conversación en tiques.
out | Invitación | Escápate de la reunión sobre velocidad | Claro / Tengo que reiniciar | ¿Por qué vamos más lento?; jueves, todo el día | Rechaza lo que caiga en mis horas de silencio.
write | A toda la empresa | Explica la caída en cristiano | Enviar | Hola a todos, ya funciona. La causa fue un espacio. Uno solo. Hablamos con él y no volverá a pasar. | Explica esta caída a quien no programa.
# Diseñadora = diseñador, diseñador gráfico, diseñadora gráfica, arquitecto, arquitecta, ilustrador, ilustradora, director creativo, fotógrafo, fotógrafa | El logo es más grande. Todo lo demás es peor.
pick | Comentarios | Toma el que sirve de algo | Aceptar | "Más impacto"; ventas / *"Logo cortado"; cierto / "Mi sobrina dibuja"; qué bien | Saca de estos comentarios lo que debo cambiar.
tick | Archivos | Borra los dos finales viejos | Borrar | *Final, viejo / Guía de marca / *Final, más viejo / Logo en vectores | Ordena la carpeta de mi proyecto.
choose | Color | Elige el azul que quiere el jefe | Guardar | Azul: El de antes / *El del coche de su esposa / Azul, pero verde | Anota lo que se decidió sobre los colores.
stamp | Fotos de banco | Rechaza cinco apretones de manos | NO | Mano 1 / Mano 2 / Mano 3 / Mano 4 / Mano 5 | Busca fotos libres que no lo parezcan.
write | Al cliente | Di que no a la letra de boda | Enviar | ¡Gracias por la idea! Esa letra es muy cariñosa. Demasiado. Su aviso de cobro parece una invitación. ¿Lo hablamos? | Responde al cliente con cariño y salva el diseño.
# Vendedora = vendedor, ventas, comercial, ejecutivo de ventas, ejecutiva de ventas, agente inmobiliario, agente inmobiliaria, asesor comercial, agente de seguros | Solo quería dar seguimiento. Buenas noches.
pick | Seguimiento | Escribe al que lo abrió 14 veces | Escribir | Dana; de vacaciones desde junio / *Víctor; lo abrió 14 veces / Lucho; "bórrenme" | Escribe a todos los que no han contestado.
tick | Ficha del cliente | Llena lo que mira el jefe | Guardar | *Próximo paso / Talla de zapato / *Fecha de cierre / Sentimientos | Pasa mis notas de llamadas a las fichas.
choose | El cliente grande | Sé sincera con la venta grande | Mover | Etapa: Ganada / *"Les encantó" / Perdida en jurídico | Dime qué presupuestos se quedaron dormidos.
stamp | Tarjetas | Pasa cinco tarjetas a la lista | LISTO | Tarjeta 1 / Tarjeta 2 / Tarjeta 3 / Tarjeta 4 / Tarjeta 5 | Convierte estas tarjetas en contactos.
write | A Víctor | Insiste sin insistir | Enviar | Hola, Víctor. No estoy insistiendo. Solo pasaba cerca de su bandeja de entrada. ¿Le va bien el jueves, o dejo de ser encantadora? | Escribe un mensaje corto que no parezca insistir.
# Recursos humanos = rrhh, reclutador, reclutadora, jefa de recursos humanos, jefe de recursos humanos, selección de personal | Guardaremos su currículum. De verdad.
pick | Candidatos | Invita a la que leyó el anuncio | Invitar | "Estimados señores"; otra empresa / *Nora; conoce el puesto / "Ninja"; sin dirección | Lee las candidaturas y dime quién encaja y por qué.
tick | Anuncio | Quita "ninja" y "somos familia" | Quitar | *Ninja / Sueldo / *Somos familia / Horario | Escribe un anuncio que dé ganas de leer.
fill | Entrevista | Pon a Nora el martes a las tres | Reservar | Quién = Nora / Cuándo = Martes, 15:00 / Sala = La que tiene sillas | Busca una hora que nos sirva a los cuatro.
stamp | Vacaciones | Aprueba cinco vacaciones | DISFRUTA | Lucía / Mateo / Inés / Tomás / Sofía | Revisa que las vacaciones no se crucen.
write | A toda la cocina | Escribe la nota sobre el pescado | Enviar | Hola a todos. Esto no va por nadie. El pescado es riquísimo. El microondas es de todos. Las dos cosas son verdad. Con cariño, RR. HH. | Escribe una nota amable para la cocina.
# Jefa = jefe, fundador, fundadora, empresario, empresaria, emprendedor, emprendedora, autónomo, autónoma, dueño, dueña, director, directora, gerente, ceo, freelance | Hoy no renunció nadie. Ni yo.
pick | Suscripciones | Cancela la que nadie usa | Cancelar | Café; nos sostiene / *Horóscopo del equipo; 89 al mes / El banco; tentador | Busca las suscripciones que nadie usa y cancélalas.
tick | Informe | Quédate con la curva buena y la foto | Dejar | *Curva que sube / Curva que baja / *Foto del equipo / Aprendizajes | Haz un informe con los números del mes pasado.
choose | Situación | Dilo como se dice | Guardar | Estado: Sin un peso / *Mucho interés / Pregunten a mi mamá | Escribe qué importa de verdad esta semana.
out | Invitación | Escápate del cafecito rápido | Cuando quieras / Mi cabeza está ocupada | "Solo para platicar"; jueves 16:00 | Di que no, con cariño, a todos los cafecitos.
write | Al equipo | Da las gracias como persona | Enviar | Gracias a todos. Gran semana. Apaguen la computadora. La presentación sobre cómo descansar la hago yo. | Escribe un agradecimiento corto para el equipo.
# Estudiante = universitario, universitaria, alumna, alumno, doctorando, doctoranda, becario, becaria, practicante, pasante | Entrega 23:59. Entregado 23:58. Dormida 0:04.
pick | Biblioteca | Llévate el tomo que nadie tiene | Prestar | Tomo 1; 40 en espera / *Tomo 2; aquí, qué raro / La película; no cuenta | Busca cinco buenas fuentes para mi trabajo.
tick | Trabajo en grupo | Agradece a los dos que hicieron algo | Agradecer | *Mía / Josué, "a tope" / *Omar / "¿Quién es?" | Haz un plan con fechas para el trabajo en grupo.
choose | Excusa | Elige una que no hayamos usado | Guardar | Motivo: El perro / *El metro / El perro, otra vez | Convierte mis apuntes en preguntas para estudiar.
out | Invitación | Escápate del grupo de estudio | Ay, qué bien / Estudio sola | "Ahí nunca estudiamos"; martes 20:00 | Organiza mi semana para que también duerma.
write | A la profesora | Pide dos días más | Enviar | Profesora, el trabajo está casi listo. Tengo el título, el final y un muy buen presentimiento. ¿Puedo entregar el resto el viernes? | Pide una prórroga con educación y a tiempo.
# Papá = padre, madre, ama de casa, amo de casa, abuela, abuelo, niñera, padres | ¿Quién me llama? ¿Y mi teléfono? En mi mano.
pick | Bolsa de natación | Encuentra la otra aleta | Guardar | Un calcetín; no es nuestro / *Aleta azul; bajo la cama / Gafas; de una muñeca | Haz la lista de la mochila para cada día.
tick | Circular | Firma la excursión y las alergias | Firmar | *Excursión al zoo / Petición de más recreo / *Alergias / Kermés, otra vez | Lee la circular y dime qué hacer y para cuándo.
choose | Cena | Algo que coman los tres | Cocinar | Hoy: Pescado / *Pasta sin nada / Pasta con discurso | Planea cinco cenas y la lista del súper.
out | Invitación | Escápate del séptimo cumpleaños | Qué alegría / Tenemos algo | Camas elásticas, 20 niños; domingo 10:00 | Contesta las invitaciones y busca los regalos.
write | Al grupo de padres | Pregunta de quién es la chaqueta | Enviar | ¡Hola! Tenemos una chaqueta que no es nuestra. Dentro hay once piedras y medio cruasán. Están bien y los esperan. | Resume el grupo de padres. ¿Qué me toca hacer?
`);
