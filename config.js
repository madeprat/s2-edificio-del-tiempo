// Configuración del edificio. Para crear otra experiencia, edita este archivo,
// historia.js (hitos) y ficha.js (datos públicos). El motor (app.js) no se toca.
export const site = {
  version: 'v0.5',
  estado: 'PROTOTIPO NO OFICIAL',
  aviso: 'Demostración conceptual en desarrollo. No es una publicación oficial de S2 Grupo.',
  tituloPestana: 'Prototipo · La Centrifugadora · El edificio del tiempo',

  marca: {sigla: 'S2', nombre: 'GRUPO', lema: 'EXPERIENCIA PATRIMONIAL · PROTOTIPO'},
  titulo: ['El edificio', 'del tiempo.'],          // segunda parte en cursiva
  edificio: 'La Centrifugadora',
  lugar: 'Valencia',
  periodo: '1905 — Futuro',
  subtitulo: 'De la energía que transformó una ciudad a la inteligencia que protege su futuro.',

  presenta: 'Experiencias Patrimoniales Inmersivas',   // «… presenta»
  autor: 'Juan Antonio Pratdesaba',                   // «por …»
  derechos: {titular: 'Juan Antonio Pratdesaba Castro', anio: 2026},

  creditos: [
    ['Idea e investigación histórica', 'Juan Antonio Pratdesaba Castro']
  ],

  expediente: {
    titulo: 'La Centrifugadora, en datos',
    pie: 'Recopilación de información publicada por la promotora, S2 Grupo y prensa. No se han usado planos, fotografías ni documentación interna.',
    mapa: 'Carrer de les Illes Canàries 86, València'   // búsqueda en OpenStreetMap; vacío para ocultar
  },

  plano: {
    lineas: ['Dos naves a dos aguas · fachada de ladrillo caravista', '≈ 6.500 m² (proyecto de rehabilitación) · jardín 800 m²'],
    aviso: 'No reproduce la planta real del inmueble'
  },

  // Maqueta conceptual: naves a dos aguas colocadas una junto a otra (unidades de escena).
  maqueta: {naves: 2, ancho: 2.32, fondo: 3.35, alto: 1.25, ventanasFrente: 4, ventanasLado: 6, puertas: true}
};
