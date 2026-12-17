// Configuración del edificio. Para crear otra experiencia, edita este archivo,
// historia.js (hitos) y ficha.js (datos públicos). El motor (app.js) no se toca.
export const site = {
  version: 'v0.9',
  // Frase única de independencia (aparece una vez en la portada y en el pie).
  aviso: 'Proyecto independiente basado en fuentes públicas',
  avisoLargo: 'Proyecto independiente basado en fuentes públicas, sin vinculación con las empresas mencionadas. La maqueta y la ambientación de cada época son recreaciones libres.',
  tituloPestana: 'La Centrifugadora · Experiencias Patrimoniales Inmersivas',

  marca: {sigla: '', nombre: 'EXPERIENCIAS PATRIMONIALES INMERSIVAS', lema: ''},   // sigla vacía = sin logotipo
  titulo: ['La', 'Centrifugadora.'],          // segunda parte en cursiva
  edificio: 'La Centrifugadora',
  lugar: 'El Grao · Valencia',
  periodo: '1905 — hoy',
  subtitulo: 'De la energía que transformó una ciudad a la inteligencia que protege su futuro.',

  presenta: 'Experiencias Patrimoniales Inmersivas',   // «… presenta»
  autor: 'Juan Antonio Pratdesaba',                   // «por …»
  derechos: {titular: 'Juan Antonio Pratdesaba Castro', anio: 2026},

  creditos: [
    ['Idea e investigación histórica', 'Juan Antonio Pratdesaba Castro']
  ],

  expediente: {
    titulo: 'La Centrifugadora, en datos',
    pie: 'Recopilación de información publicada por la promotora, las empresas ocupantes y prensa. La maqueta representa solo la volumetría exterior simplificada, sin distribución interior.',
    mapa: 'Carrer de les Illes Canàries 86, València'   // búsqueda en OpenStreetMap; vacío para ocultar
  },

  plano: {
    lineas: ['Bloque rectangular de dos plantas · fachada de ladrillo caravista', '≈ 6.500 m² (proyecto de rehabilitación) · jardín 800 m²'],
    aviso: 'Volumetría exterior simplificada · sin distribución interior'
  },

  // Maqueta: volumetría exterior simplificada, sin distribución interior (unidades de escena, 1 ≈ 11 m).
  // tipo 'bloque': planta rectangular con plantas, pilastras, acceso central y lucernario.
  // tipo 'naves': naves a dos aguas una junto a otra ({naves, ancho, fondo, alto, ventanasFrente, ventanasLado, puertas}).
  maqueta: {tipo: 'bloque', largo: 5.4, fondo: 4.0, plantas: 2, alturaPlanta: .42,
            vanosLargo: 9, vanosFondo: 3, ventanasPorVanoLargo: 2, ventanasPorVanoFondo: 3, acceso: true,
            lucernario: {largo: .33, fondo: .29, desplazamiento: -.04}}
};
