'use strict';
/* Categorías de gasto que se ofrecen al empezar: [id, nombre, color, dibujo si no se llama igual]. Las de MARCADAS salen ya elegidas. */
const CATALOGO = [
  ['Comida', [['super', 'Supermercado', '#00b08a'], ['domicilio', 'A domicilio', '#f2a600'], ['restaurantes', 'Restaurantes', '#e2673f'], ['cafe', 'Cafés', '#9a6b43'], ['copas', 'Copas', '#c2497a']]],
  ['Casa', [['vivienda', 'Vivienda', '#6a50c4'], ['facturas', 'Luz y agua', '#c99a12', 'luz'], ['internet', 'Móvil y wifi', '#4f74d8', 'movil'], ['muebles', 'Muebles', '#c9683a'], ['limpieza', 'Limpieza', '#5b93d6'], ['plantas', 'Plantas', '#3f9a5c']]],
  ['Moverse', [['transporte', 'Transporte', '#4a96ec'], ['coche', 'Coche', '#c94f43'], ['gasolina', 'Gasolina', '#b5473c'], ['viajes', 'Viajes', '#127d6c']]],
  ['Para ti', [['ocio', 'Ocio', '#cf3f7f'], ['ropa', 'Ropa', '#1f6f9c'], ['suscrip', 'Suscripciones', '#a8581a'], ['salud', 'Salud', '#e58aa8'], ['farmacia', 'Farmacia', '#d6553f'], ['deporte', 'Deporte', '#d0607a'], ['belleza', 'Belleza', '#c76a95'], ['libros', 'Libros', '#3d9078', 'libro'], ['juegos', 'Videojuegos', '#7a63d2'], ['tecno', 'Tecnología', '#4c5a86']]],
  ['Lo demás', [['hijos', 'Hijos', '#5a8fd0', 'bebe'], ['mascotas', 'Mascotas', '#8c6a4f'], ['regalos', 'Regalos', '#8a8f1d'], ['estudios', 'Estudios', '#5573c4'], ['seguros', 'Seguros', '#3f8f78'], ['impuestos', 'Impuestos', '#6b78a8'], ['ahorro', 'Ahorro', '#d9708c', 'hucha']]]
];
/* Color de cada categoría: [palo para el fondo, vivo para el gráfico]. Va por su id, así quien ya usa Tique también lo tiene. */
const TONOS = {
  verde: ['#bfe2c6', '#7cc08d'], ambar: ['#f9d694', '#eab24a'], azul: ['#b9d8f5', '#7fb4ec'], lila: ['#cdb6f2', '#a98ae0'],
  naranja: ['#f9c6a8', '#ee9a6c'], turquesa: ['#aee0e0', '#66bfc0'], limon: ['#f4e5a3', '#e0cb5c'], rosa: ['#f0bcdc', '#dd8cc0'],
  coral: ['#f7b9bd', '#ea8c91'], lima: ['#dce6a0', '#b3c45a'], marron: ['#dfc8b0', '#ba9570'], jade: ['#a4d6c3', '#58ad91'],
  indigo: ['#bcc4f0', '#8492de'], ciruela: ['#dcb3c8', '#b5708f'], acero: ['#b7cbd6', '#7d9fb0'], gris: ['#d6d3de', '#9d98b0']
};
const TONO_DE = {
  super: 'verde', domicilio: 'ambar', restaurantes: 'naranja', cafe: 'marron', copas: 'ciruela',
  vivienda: 'limon', facturas: 'ambar', internet: 'indigo', muebles: 'naranja', limpieza: 'azul', plantas: 'lima',
  transporte: 'azul', coche: 'coral', gasolina: 'acero', viajes: 'jade',
  ocio: 'lila', ropa: 'turquesa', suscrip: 'rosa', salud: 'coral', farmacia: 'jade', deporte: 'lima', belleza: 'rosa', libros: 'marron', juegos: 'indigo', tecno: 'acero',
  hijos: 'turquesa', mascotas: 'marron', regalos: 'lima', estudios: 'indigo', seguros: 'jade', impuestos: 'acero', ahorro: 'rosa',
  otros: 'gris', nomina: 'verde', extras: 'azul', otrosing: 'gris',
  // las creadas a mano antes de los colores palo
  '#c65a1e': 'naranja', '#2d7fb8': 'azul', '#a33a8c': 'ciruela', '#4c8b2b': 'lima', '#b04a4a': 'coral', '#5661c9': 'indigo', '#9a7a12': 'limon', '#2a8c8c': 'turquesa', '#3f9a72': 'verde'
};
const tonoDe = (c) => TONOS[TONO_DE[c.id] || TONO_DE[c.col]] || Object.values(TONOS).find((t) => t[1] === c.col) || TONOS.gris;
const MARCADAS = ['super', 'restaurantes', 'vivienda', 'transporte', 'ocio', 'ropa', 'suscrip', 'salud'];
