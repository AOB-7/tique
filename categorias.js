'use strict';
/* Categorías de gasto que se ofrecen al empezar: [id, nombre, color, dibujo si no se llama igual]. Las de MARCADAS salen ya elegidas. */
const CATALOGO = [
  ['Comida', [['super', 'Supermercado', '#00b08a'], ['domicilio', 'A domicilio', '#f2a600'], ['restaurantes', 'Restaurantes', '#e2673f'], ['cafe', 'Cafés', '#9a6b43'], ['copas', 'Copas', '#c2497a']]],
  ['Casa', [['vivienda', 'Vivienda', '#6a50c4'], ['facturas', 'Luz y agua', '#c99a12', 'luz'], ['internet', 'Móvil y wifi', '#4f74d8', 'movil'], ['muebles', 'Muebles', '#c9683a'], ['limpieza', 'Limpieza', '#5b93d6'], ['plantas', 'Plantas', '#3f9a5c']]],
  ['Moverse', [['transporte', 'Transporte', '#4a96ec'], ['coche', 'Coche', '#c94f43'], ['gasolina', 'Gasolina', '#b5473c'], ['viajes', 'Viajes', '#127d6c']]],
  ['Para ti', [['ocio', 'Ocio', '#cf3f7f'], ['ropa', 'Ropa', '#1f6f9c'], ['suscrip', 'Suscripciones', '#a8581a'], ['salud', 'Salud', '#e58aa8'], ['farmacia', 'Farmacia', '#d6553f'], ['deporte', 'Deporte', '#d0607a'], ['belleza', 'Belleza', '#c76a95'], ['libros', 'Libros', '#3d9078', 'libro'], ['juegos', 'Videojuegos', '#7a63d2'], ['tecno', 'Tecnología', '#4c5a86']]],
  ['Lo demás', [['hijos', 'Hijos', '#5a8fd0', 'bebe'], ['mascotas', 'Mascotas', '#8c6a4f'], ['regalos', 'Regalos', '#8a8f1d'], ['estudios', 'Estudios', '#5573c4'], ['seguros', 'Seguros', '#3f8f78'], ['impuestos', 'Impuestos', '#6b78a8'], ['ahorro', 'Ahorro', '#d9708c', 'hucha']]]
];
const MARCADAS = ['super', 'restaurantes', 'vivienda', 'transporte', 'ocio', 'ropa', 'suscrip', 'salud'];
