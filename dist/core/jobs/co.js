import { days } from '../job.js';
export default days(`
! Ve tú a trabajar por mí, porfa.
# Profe de primaria = profe, profesor, profesora, maestro, maestra, docente | Se fueron 32. Con su chaqueta, 31.
pick | Objetos perdidos | Encuentra el zapato derecho de Juanjo | Ese es | Zapato izquierdo; sin nombre / *Zapato derecho; «JUANJO» / Chaquetas; hay 13 | Haz la lista de objetos perdidos y avísales a los papás.
tick | Salida pedagógica | Pídeles el permiso a Tomás y a Salomé | Recordar | Mariana / *Tomás / Emilio / *Salomé | Recuérdales a los papás que falta el permiso.
choose | Boletín: Emilio | Di «no se queda quieto» con cariño | Guardar | Observación: No se queda quieto / *Muy participativo / Auxilio | Redacta las observaciones de los boletines con mis notas.
stamp | Cuadernos | Sella cinco cuadernos | REVISADO | Mariana / Tomás / Salomé / Emilio / Sara | Pasa las notas de la semana.
pick | Materiales | Pide pegante en barra | Pedir | Escarcha; nunca más / *Pegante en barra; todos sin tapa / Marcadores; de mi bolsillo | Pide los materiales del salón y guarda las facturas.
out | Invitación | Sálvate de la reunión del viernes | Con mucho gusto / Estoy calificando | Bienestar docente, obligatorio; Viernes, 4 pm | Di que no a las reuniones de los viernes.
write | A la mamá de Emilio | Cuéntale dónde está el hámster | Enviar | ¡Hola! Una cosita: el hámster del salón se fue en la maleta de Emilio. Dice que quería conocer su casa. El lunes está bien. | Escríbele a una mamá lo que pasó hoy.
# Asesora de servicio = asesor de servicio, call center, servicio al cliente, atención al cliente | ¿Le puedo colaborar en algo más? No, gracias.
pick | Turnos | Atiende al que trae todos los papeles | Llamar | A17; falta la cédula / *A18; lo trae todo / A19; «una preguntica» | Separa las solicitudes: ¿cuáles están completas?
tick | Radicado 4711 | Pide la fotocopia al 150 y la firma | Pedir | Cédula / *Fotocopia al 150 / Formulario / *Firma | Escríbeles a quienes les falta algún papel.
choose | Aviso | Échale la culpa al sistema | Guardar | Hoy se cayó: El ánimo / *El sistema / La impresora | Escribe el aviso para los usuarios.
stamp | Radicados | Sella cinco radicados | RECIBIDO | 101 / 102 / 103 / 104 / 105 | Prepara las respuestas de la semana.
pick | Tinto | Pide el perico para la jefa | Pedir | Aromática; para nadie / *Perico; para la jefa / Tinto doble; para ti | Anota lo que quiere tomar cada uno.
out | Invitación | Sálvate de la pausa activa | De una / Estoy en llamada | Aeróbicos con Recursos Humanos; Jueves, 11 am | Di que no a lo que caiga en mi hora de almuerzo.
write | Al señor Gómez | Cuéntale qué papel falta | Enviar | Don Gómez, buenas tardes. Solo falta un papelito. Se lo dan en la ventanilla 3, que hoy abre mañana. Con mucho gusto. | Escribe con amabilidad qué papel falta.
# El Niño Dios | Una noche al año, dijeron.
pick | Trasteo | Reserva el camión para el 24 | Reservar | *Día 24; cabe una bicicleta / Día 25; ya para qué / Día 7; noche de velitas
tick | Lista | Quita a Tomás y a Sara de la lista | Perdonar | *Tomás / Don Hernán, el del 302 / *Sara / El gato
pick | Devoluciones | Recoge la batería | Recoger | Vela aromática; la cuarta / *Batería; los papás suplican / Medias; esas se quedan
stamp | Cartas al Niño | Sella las últimas cinco cartas | ENTREGADO | Juanjo / Salomé / Emilio / Mariana / Abuelita
choose | Novena | Pide 40 buñuelos | Pedir | Buñuelos: 4 / *40 / 40 y natilla para el que llegue
out | Invitación | Sálvate del karaoke de los pastores | Con mucho gusto / Ya estoy dormido | Traer una canción y un plato; 31 de diciembre, 8 pm
write | A Tomás, 7 años | Explica por qué no llegó el poni | Enviar | Querido Tomás: el poni no cabía debajo de la almohada. Lo intentamos dos veces. Que disfrutes las medias. N. D.
`);
