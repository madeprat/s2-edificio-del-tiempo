// Configuración del edificio. Para crear otra experiencia, edita este archivo,
// historia.js (hitos) y ficha.js (datos públicos). El motor (app.js) no se toca.
export const site = {
  version: 'v1.9',
  // Frase única de independencia (aparece una vez en la portada y en el pie).
  aviso: 'Proyecto independiente basado en fuentes públicas',
  avisoLargo: 'Proyecto independiente basado en fuentes públicas, sin vinculación con las empresas mencionadas. La maqueta y la ambientación de cada época son recreaciones libres.',
  // Narración: 'auto' usa la síntesis de voz del navegador y, si no existe (p. ej. Meta Quest), los audios de assets/voz.
  // 'archivos' usa siempre los audios (por ejemplo, cuando haya una grabación propia).
  narracion: 'archivos',
  // Música de ambiente: ruta de una pista en bucle, 'piano' (generado por la web) o false (solo la narración).
  musica: 'assets/audio/musica.mp3',
  avisoIA: 'Recreación generada con IA · no es fotografía histórica ni representa el inmueble',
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

  // Código QR de la portada. Si cambia la dirección, ejecutar herramientas/generar_qr.py. url vacía = sin QR.
  qr: {url: 'https://madeprat.github.io/s2-edificio-del-tiempo/', texto: 'Ábrela en tu móvil o en las gafas'},

  creditos: [
    ['Idea e investigación histórica', 'Juan Antonio Pratdesaba Castro'],
    ['Voz sintética', 'Chatterbox Multilingual V3 de Resemble AI (licencia MIT), con marca de agua de audio generado por IA']
  ],

  // Epílogo: cierre tras el último hito. epilogo: null = la visita termina en el último hito.
  // Para un cliente, basta con cambiar aquí los créditos, el cierre y el enlace. Tras cambiar cta.url: herramientas/generar_qr.py.
  epilogo: {
    escena: '2019',   // hito cuya escena y luz representan el presente del edificio
    voz: 'Y así llegamos al presente. El edificio sigue ahí. Lo que ha cambiado es lo que usted ve ahora cuando lo mira.',
    rigor: 'Ocho hitos con sus fuentes a la vista. Lo pendiente de verificar, señalado. Recreaciones identificadas como tales.',
    creditos: [['Dirección histórica', 'Juan Antonio Pratdesaba Castro', 'Historia, Universitat de València'], ['Dirección tecnológica', 'Prat-Cas', '']],
    cierre: ['Este es un estudio conceptual.', 'Su edificio puede ser el siguiente.'],
    cta: {texto: 'Solicitar una demostración privada', url: 'https://prat-cas.com/juanantonio.html#contacto'},
    qrTexto: 'Escanéelo desde la pantalla'
  },

  expediente: {
    titulo: 'La Centrifugadora, en datos',
    pie: 'Recopilación de información publicada por la promotora, las empresas ocupantes y prensa. La maqueta representa solo la volumetría exterior simplificada, sin distribución interior.',
    mapa: 'Carrer de les Illes Canàries 86, València'   // búsqueda en OpenStreetMap; vacío para ocultar
  },

  plano: {
    lineas: ['Cuatro naves paralelas a dos aguas · teja y lucernarios', 'Fachada de ladrillo con pilastras y arcos rebajados', '≈ 6.500 m² (proyecto de rehabilitación) · jardín 800 m²'],
    aviso: 'Volumetría exterior simplificada · sin distribución interior'
  },

  // Maqueta: volumetría exterior simplificada, sin distribución interior (unidades de escena, 1 ≈ 11 m).
  // tipo 'industrial': naves paralelas a dos aguas con teja y lucernarios, fachada con pilastras y arcos rebajados,
  //   porche de entrada, patio y jardín. Lucernarios: [nave (0 = fondo), posición 0-1 a lo largo, longitud 0-1].
  // tipo 'bloque': planta rectangular con plantas, pilastras, acceso central y lucernario.
  // tipo 'naves': naves a dos aguas una junto a otra ({naves, ancho, fondo, alto, ventanasFrente, ventanasLado, puertas}).
  maqueta: {tipo: 'industrial', largo: 5.4, fondo: 4.0, alturaAlero: .7, naves: 4, cumbrera: .3,
            vanosLargo: 10, ventana: [.22, .4], porche: {x: -.08, tipo: 'portico'}, patio: 1.8,
            lucernarios: [[3, .12, .06], [3, .42, .07], [3, .8, .07], [2, .17, .06], [2, .47, .07], [2, .82, .07],
                          [1, .15, .06], [1, .45, .2], [0, .25, .07], [0, .55, .06], [0, .83, .07]]}
};
