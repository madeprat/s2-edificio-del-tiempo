# La Centrifugadora · Experiencia patrimonial inmersiva

> **Versión v0.7.** Proyecto independiente basado en fuentes públicas, sin vinculación con las empresas mencionadas. La página lleva `noindex` para que no aparezca en buscadores.

Prototipo web independiente para Meta Quest y navegador convencional, inspirado en la arquitectura del simulacro de continuidad MR (WebXR + Three.js + hosting estático). No requiere APK, cuenta, backend, ni permisos para acceder a planos internos. La maqueta es conceptual: no reproduce la geometría ni la distribución real.

## Créditos y derechos

*Experiencias Patrimoniales Inmersivas* presenta *La Centrifugadora*, por Juan Antonio Pratdesaba.

Idea e investigación histórica: Juan Antonio Pratdesaba Castro.

© 2026 Juan Antonio Pratdesaba Castro. Todos los derechos reservados. Ver [LICENSE](LICENSE).

## Plantilla

El proyecto funciona como plantilla para otros edificios: el contenido vive en `config.js`, `historia.js` y `ficha.js`. Ver [PLANTILLA.md](PLANTILLA.md).

## Publicación en GitHub Pages

1. Repositorio privado durante revisión. Si el plan no permite Pages privado, verificar autorización corporativa antes de publicar.
2. Los archivos se alojan en la raíz de main (incluido .nojekyll).
3. Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save.
4. Abrir la URL que GitHub Pages muestre. Para un repositorio público con ese nombre y propietario, normalmente sería https://madeprat.github.io/s2-edificio-del-tiempo/ (pendiente de activar y verificar).

En Meta Quest Browser, abrir por HTTPS y elegir «Realidad mixta» (immersive-ar) o «Entrar en RV» (immersive-vr), según disponibilidad. Mirar al frente al entrar. Apuntar con el mando a los botones y mantener el gatillo sobre la línea temporal para arrastrar. La interacción con manos depende del soporte de input del navegador; no se implementa reconocimiento de gestos propio. En escritorio se puede arrastrar la maqueta y el control temporal.

## Ejecución local

Ejecutar python3 -m http.server 8080 y abrir http://localhost:8080. Para Quest se necesita HTTPS con certificado confiable. Three.js 0.160.1 se descarga de jsDelivr; el prototipo necesita red para esa dependencia. Sin WebGL/CDN, la cronología y voz siguen disponibles y aparece una ilustración vectorial. La voz usa síntesis del navegador (es-ES), su disponibilidad y calidad dependen del dispositivo.

## Archivos
- index.html y style.css: experiencia de museo digital.
- historia.js: ocho hitos, narración, cautelas y fuentes.
- config.js: identidad, créditos y maqueta del edificio.
- ficha.js: expediente de datos públicos.
- app.js: motor común: maqueta low-poly, ambientación por época (luz, cámara, partículas, sonido generado con WebAudio), subtítulos generada con geometrías, escena WebXR, controles, narración y visita guiada.

## Validación pendiente
- Probar físicamente en Quest 3 con navegador actualizado: permisos XR, passthrough, puntero y arrastre, voz, legibilidad y rendimiento.
- Sustituir la maqueta conceptual por una geometría exterior basada en fotos públicas o documentación autorizada. No se ha reconstruido la planta real.
- Revisar el relato con documentación primaria: discrepancia 1905/1910, promotor inicial, usos históricos. No se presentan daños de la riada ni actividad de guerra como hechos del inmueble.
- Obtener autorización corporativa antes de publicar el nombre/marca y contenidos institucionales. No se incluyen logotipos gráficos oficiales ni información interna.

## Registro de cambios

### v0.7 · 2026-12-08
- Carátula reordenada como unos créditos: quién presenta, de quién es, título, lugar y época, acciones y una única línea legal.
- Eliminadas las menciones a «prototipo» (franja, cabecera, visor, expediente, paneles RV y estado).
- Aviso de independencia una sola vez en la carátula y, completo, en el pie junto a los derechos; el nombre del autor aparece una vez en cada lugar.
- Periodo «1905 — hoy».

### v0.6 · 2026-12-08
- Título de la experiencia: «La Centrifugadora» (sustituye a «El edificio del tiempo»).
- Sin marca de S2 Grupo en portada, cabecera ni aviso; la cabecera muestra «Experiencias Patrimoniales Inmersivas». S2 Grupo solo aparece como dato histórico (hito 2024 y expediente).
- Configuración: `sigla` vacía oculta el logotipo de la cabecera.

### v0.5 · 2026-12-08
- Portada «Experiencias Patrimoniales Inmersivas presenta · El edificio del tiempo · por Juan Antonio Pratdesaba».
- Aviso de derechos reservados y prohibición de reproducción en portada y pie; metadatos de autor y copyright.
- Archivo `LICENSE` (todos los derechos reservados, con aviso de elementos y marcas de terceros).
- `config.js`: campos `presenta`, `autor` y `derechos`.

### v0.4 · 2026-12-08
- Crédito «Idea e investigación histórica: Juan Antonio Pratdesaba Castro» en la portada, el pie y el README.
- Proyecto convertido en plantilla reutilizable: textos, marca, créditos, expediente, notas del plano y maqueta se definen en `config.js`.
- Ambientaciones por nombre (`mood` en cada hito) en lugar de por posición; número de hitos libre (línea temporal y RV se adaptan).
- Maqueta paramétrica: número de naves, dimensiones, ventanas y puertas configurables.
- Guía `PLANTILLA.md` para crear la experiencia de otro edificio.

### v0.3 · 2026-12-08
- Expediente «La Centrifugadora, en datos» con información pública verificada (ubicación, origen, fachada, superficie, rehabilitación, Jeff, S2 Grupo), cada dato enlazado a su fuente (`ficha.js`).
- «Modo plano»: la maqueta se convierte en dibujo técnico en vista cenital sobre fondo de plano azul, con notas de datos públicos y aviso de que no reproduce la planta real.
- Relatos de 1905, 2019 y 2024 completados con los datos públicos (atribución a Electra Valenciana S.A., 6.500 m², cubiertas verdes, jardín, usos de la sede de S2 Grupo).
- Enlace a la ubicación en OpenStreetMap.
- No se incorporan fotografías ni planos: no se han encontrado con licencia de reutilización.

### v0.2 · 2026-12-08
- Marcado de prototipo no oficial: portada de entrada, franja superior, distintivo en el visor, paneles XR, título de la pestaña, pie y `noindex`.
- Portada de entrada con «Visita guiada» o «Explorar libremente» (desbloquea el audio en el navegador).
- Ambientación por época: gradación de color (sepia → color), luz, parpadeo de ventanas en 1936, lluvia en 1957, red eléctrica (cobre) que se convierte en red digital (lima) con pulsos de energía o datos.
- Plano de cámara propio para cada hito con transición suave, onda en el suelo e impulso de la maqueta al cambiar de época.
- Sonido generado sin archivos: fondo armónico por época, lluvia, zumbido digital, transición y campanilla; se atenúa mientras habla el relato. Botón «Sonido».
- Relato frase a frase con subtítulos y selección automática de la mejor voz en español disponible (evita además los cortes de Chrome en locuciones largas).
- Año animado (cuenta de un año a otro y efecto de decodificación en «FUTURO»), entrada escalonada del texto, destello de transición, viñeteado y grano de película.
- Barra de progreso de la visita guiada, navegación con flechas del teclado y respeto de «reducir movimiento».

### v0.1
- Prototipo inicial: motor 3D, WebXR y controles.
