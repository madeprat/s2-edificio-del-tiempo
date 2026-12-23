# Cómo crear una experiencia para otro edificio

El motor (`app.js`, `style.css`, `index.html`) es común. Cada edificio se define con tres archivos de contenido.

## 1. Copiar el proyecto
Crear un repositorio nuevo a partir de este (convención: `EPI_nombreedificio_ciudad`, por ejemplo `EPI_lacentrifugadora_valencia`) y activar GitHub Pages desde `main` / raíz.

## 2. `config.js`: identidad y maqueta
- `aviso`, `avisoLargo`, `version`: frase de independencia (corta en la portada, completa en el pie) y versión.
- `presenta`, `autor`, `derechos`: línea «… presenta», autoría y titular del copyright.
- `marca`: sigla, nombre y lema de la cabecera. Usar la marca del cliente solo con su autorización.
- `titulo`, `edificio`, `lugar`, `periodo`, `subtitulo`: textos de portada.
- `epilogo`: cierre de la visita. `escena` (año del hito que representa el presente), `voz` (frase narrada), `rigor`, `creditos` (lista `[rol, nombre, detalle]`), `cierre` (dos frases), `cta` (`{texto: 'Solicitar una demostración privada', url: 'https://…'}`; `null` = sin enlace ni QR) y `qrTexto` (p. ej. 'Escanéelo desde la pantalla'). Activar `cta` solo si hay permiso de la empresa que ocupa o posee el edificio. En la versión de un cliente, se sustituyen aquí los créditos y el cierre. `null` lo desactiva. Tras cambiar `voz` o `cta.url`: `generar_voz_chatterbox.py --solo EPILOGO` y `generar_qr.py`.
- `musica`: ruta de una pista en bucle, `'piano'` (generado por la web) o `false` (solo la narración).
- `qr`: dirección pública y texto del código QR de la portada (url vacía para ocultarlo). Tras cambiar la dirección: `pip install segno` y `python3 herramientas/generar_qr.py`.
- `creditos`: lista de pares `[rol, persona]` que aparecen en la portada y el pie.
- `expediente`: título, nota de fuentes y dirección para el enlace de OpenStreetMap (vacío para ocultarlo).
- `plano`: líneas que se muestran en el «Modo plano» y aviso de que no es la planta real.
- `maqueta`: volumetría exterior simplificada. Tres tipos:
  - `industrial`: naves paralelas a dos aguas (`naves`, `cumbrera`, `alturaAlero`), teja, `lucernarios` [nave, posición, longitud], pilastras y ventanas de arco rebajado (`vanosLargo`, `ventana`), `porche` de entrada y `patio` con jardín.
  - `bloque`: planta rectangular (`largo`, `fondo`), `plantas` y `alturaPlanta`, vanos de pilastras por fachada (`vanosLargo`, `vanosFondo`), ventanas por vano, `acceso` central y `lucernario` opcional.
  - `naves`: naves a dos aguas una junto a otra (`naves`, `ancho`, `fondo`, `alto`, ventanas y `puertas`).
  Escala orientativa: 1 unidad ≈ 11 m. No representar nunca la distribución interior.

## 3. `historia.js`: hitos
Cada hito lleva:
- `year`, `tag`, `title`, `color`: cabecera del hito.
- `mood`: ambientación (`origen`, `red`, `sistema`, `conflicto`, `inundacion`, `renacimiento`, `digital`, `futuro`).
- `body`: texto escrito; `voice`: relato hablado, frase a frase (cada frase es un subtítulo).
- `note`: cautela historiográfica (qué está verificado y qué no).
- `source`: enlace a la fuente principal.
- `imagen`, `imagenPie` (opcionales): recreación de época y su pie. Se etiqueta siempre con `avisoIA` de `config.js` si es una imagen generada; una fotografía real requiere fuente y permiso de uso.

- `video` (opcional, junto a `imagen`): escena en bucle, MP4 H.264 sin sonido y con `imagen` como primer fotograma.
- `profundidad` (opcional): mapa de profundidad de `imagen` (blanco = cerca); da relieve a la escena en las gafas.
- `video3d` (opcional): vídeo para las gafas con la profundidad incluida. Ambos se generan con `python3 herramientas/generar_relieve.py modelo.onnx video.mp4 1905` (requiere `opencv-python`, `onnxruntime` y ffmpeg).
- `pelicula` (opcional): MP4 que se ve en una pantalla flotante de las gafas; para planos con cámara en movimiento, que como fondo envolvente marean.
- `imagenAviso` (opcional): aviso propio de esa escena en lugar de `avisoIA`.
- `globo` (opcional): `{mapa, punto: [u, v]}` muestra un globo 3D en las gafas; `punto` es la posición de la ciudad en el mapa, de 0 a 1.

El número de hitos es libre: la línea temporal, el deslizador y los paneles de RV se adaptan.

## Narración grabada (`assets/voz/`)
- Un archivo por hito con el año en minúsculas: `1905.mp3`, …, `futuro.mp3`.
- `tiempos.json` indica, por hito, el segundo en que empieza cada frase del campo `voice` (para los subtítulos). Con `"1905": true` los subtítulos se reparten en proporción a la longitud de cada frase.
- Voz sintética básica: `python3 herramientas/generar_voz.py RUTA/modelo.onnx`.
- Voz sintética de calidad: `pip install chatterbox-tts` y `python3 herramientas/generar_voz_chatterbox.py` (añadir `--ref voz.wav` para usar el timbre de una persona que haya dado su consentimiento; `--solo 1905` para probar un hito). Requiere ffmpeg; mejor con tarjeta gráfica.
- Grabación propia (recomendado): grabar cada relato tal cual está escrito, guardarlo con el mismo nombre, poner `true` en su entrada de `tiempos.json` y `narracion: 'archivos'` en `config.js`.

## 4. `ficha.js`: expediente de datos públicos
Lista de tarjetas `{k, v, src}`, donde `src` son pares `[nombre de la fuente, URL]`. Dejar la lista vacía oculta la sección.

## Criterios de contenido
- Solo datos publicados o de archivo, cada uno con su fuente.
- Separar lo verificado de lo interpretado (campo `note`).
- No incluir ni publicar fotografías ni planos sin licencia o autorización escrita; de un plano solo se extrae la volumetría exterior, nunca la distribución interior.
- No usar nombres, marcas ni información interna del cliente sin su permiso.
