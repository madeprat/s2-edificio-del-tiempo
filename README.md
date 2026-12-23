# La Centrifugadora · Experiencia patrimonial inmersiva

> **Versión v1.9.1.** Proyecto independiente basado en fuentes públicas, sin vinculación con las empresas mencionadas. La página lleva `noindex` para que no aparezca en buscadores.

Experiencia web independiente para Meta Quest y navegador convencional (WebXR + Three.js + hosting estático). No requiere APK, cuenta ni backend. La maqueta representa la volumetría exterior simplificada del edificio (cuatro naves paralelas a dos aguas con teja y lucernarios, fachada de ladrillo con pilastras y arcos rebajados, porche de entrada, patio y jardín); no representa la distribución interior.

## Créditos y derechos

*Experiencias Patrimoniales Inmersivas* presenta *La Centrifugadora*, por Juan Antonio Pratdesaba.

Idea e investigación histórica: Juan Antonio Pratdesaba Castro.

© 2026 Juan Antonio Pratdesaba Castro. Todos los derechos reservados. Ver [LICENSE](LICENSE).

## Plantilla

El proyecto funciona como plantilla para otros edificios: el contenido vive en `config.js`, `historia.js` y `ficha.js`. Ver [PLANTILLA.md](PLANTILLA.md).

## Publicación en GitHub Pages

1. Los archivos se alojan en la raíz de `main` (incluido `.nojekyll`).
2. Settings → Pages → Build and deployment → Deploy from a branch → `main` / (root).
3. URL publicada: https://madeprat.github.io/s2-edificio-del-tiempo/

## Uso en las gafas (Meta Quest)

En Meta Quest Browser, abrir la URL y pulsar en la portada «Entrar en realidad mixta» (immersive-ar) o «Entrar en realidad virtual» (immersive-vr). Mirar al frente al entrar: la escena se compone alrededor de la persona y empieza la visita guiada («Relato» la detiene). En realidad virtual, la escena de cada época envuelve a la persona; en realidad mixta aparece como una ventana curva sobre la habitación. El último hito muestra un globo terráqueo 3D con conexiones que parten de Valencia.

- **Tres ventanas flotantes independientes**, orientadas hacia quien mira:
  - en el centro, la **maqueta girando** dentro de su propia ventana de cristal, con su título;
  - a la derecha, la **ficha del tiempo**: hito, año, relato, cautela, línea temporal y botones;
  - a la izquierda, la **vitrina** con la recreación de época del hito y su aviso (solo en los hitos que la tienen).
- **Mover una ventana**: apuntar a la barra que hay debajo de ella y mantener el gatillo, o apuntar a cualquier parte de la ventana y mantener el botón lateral (grip). La ventana sigue al mando y se gira sola hacia la persona.
- **Línea temporal**: mantener el gatillo y arrastrar.
- **Botones**: Anterior, Siguiente, Relato, Recolocar (vuelve a colocar las ventanas frente a la mirada actual) y Salir.
- La interacción con manos depende del soporte del navegador; no se implementa reconocimiento de gestos propio.

**Sonido**: la música es la pista «De la fuerza a los datos» en bucle, que baja de volumen durante el relato. En `config.js`, `musica` admite la ruta de otra pista, `'piano'` (piano generado por la web) o `false`. La narración se activa con «Relato» o con la visita guiada.

**Vista previa en escritorio**: añadir `?vistaRV` (o `?vistaRV=mr` para realidad mixta) a la dirección para ver la composición de las gafas en el navegador.

En escritorio se puede arrastrar la maqueta y el control temporal.

## Ejecución local

Ejecutar python3 -m http.server 8080 y abrir http://localhost:8080. Para Quest se necesita HTTPS con certificado confiable. Three.js 0.160.1 va incluido en `lib/`, sin depender de servidores externos. Sin WebGL, la cronología y voz siguen disponibles y aparece una ilustración vectorial. La narración suena desde los audios de `assets/voz/` en todos los dispositivos (ajuste `narracion: 'archivos'` en `config.js`), con subtítulos sincronizados en la página y dentro de las gafas. Con `narracion: 'auto'` se usaría la síntesis de voz del navegador donde exista.

## Archivos
- index.html y style.css: experiencia de museo digital.
- historia.js: ocho hitos, narración, cautelas y fuentes.
- config.js: identidad, créditos y maqueta del edificio.
- ficha.js: expediente de datos públicos.
- assets/qr.svg y assets/qr.png: código QR con la dirección de la web (portada e impresión). Se regeneran con `herramientas/generar_qr.py`; hay que hacerlo si se renombra el repositorio, porque la dirección de GitHub Pages cambia.
- assets/voz/: narración por hito (`1905.mp3` … `futuro.mp3`) y `tiempos.json` con el inicio de cada frase para los subtítulos. Voz sintética generada con Chatterbox Multilingual V3 (`herramientas/generar_voz_chatterbox.py`, admite voz de referencia); `herramientas/generar_voz.py` (Piper) queda como alternativa básica.
- assets/video/: escenas en bucle optimizadas para web; las «-3d» (para las gafas) llevan la imagen arriba y su mapa de profundidad debajo.
- herramientas/generar_relieve.py: crea las escenas «-3d» y los mapas de profundidad (assets/img/*-prof.jpg) con Depth Anything V2 Small (Apache 2.0). assets/audio/: música.
- assets/img/: recreaciones de época optimizadas para web (una por hito). Los originales están en assets/image/.
- app.js: motor común: maqueta low-poly, ambientación por época (luz, cámara, partículas, piano de ambiente generado con WebAudio), subtítulos, maqueta generada con geometrías, escena WebXR, controles, narración y visita guiada.

## Validación pendiente
- Probar en Quest 3 las escenas en vídeo, el globo y la música y la narración grabada con subtítulos en las gafas.
- Valorar una voz grabada o con el timbre de Juan Antonio (con su consentimiento) en lugar de la voz por defecto de Chatterbox (ver PLANTILLA.md).
- Confirmar el origen y los derechos de `assets/image/fachada1.jpg` y `assets/image/imagen_edificio_erhabilitado.jpg` antes de mostrarlas en la experiencia (hoy solo se usan como referencia del modelado).
- Probar físicamente en Quest 3 con navegador actualizado: permisos XR, passthrough, puntero y arrastre, voz, legibilidad y rendimiento.
- Ajustar en las gafas la distancia, altura y tamaño de las dos ventanas, y la legibilidad de los botones de la ficha.
- Afinar con fotografías de fachada: altura exacta, número y forma de los huecos por fachada, posición de cada lucernario, anexos laterales y desviación de la fachada lateral (no modelados).
- Revisar el relato con documentación primaria: discrepancia 1905/1910, promotor inicial, usos históricos. No se presentan daños de la riada ni actividad de guerra como hechos del inmueble.
- Una versión personalizada para una empresa (marca, contenidos institucionales) debe acordarse con ella. La versión actual no incluye logotipos ni información interna.

## Registro de cambios

### v1.9.1 · 2026-12-23
- Epílogo sin llamada comercial: retirados el botón de demostración, el código QR de contacto y la frase de cierre dirigida a clientes.

### v1.9 · 2026-12-23
- Epílogo: al terminar FUTURO, la visita vuelve al edificio de hoy, se oye una frase de cierre y aparece un colofón con los créditos, el rigor de las fuentes y el contacto. Automático en la visita guiada; con el botón «Finalizar visita» en la exploración libre.
- En las gafas, el colofón es una ventana con «Solicitar una demostración privada» (sale de la sesión y deja el enlace a mano), «Volver al inicio» y «Salir». Su QR es para quien sigue la visita en una pantalla.
- Todo el cierre se configura en `config.js` (`epilogo`); los scripts de voz y de QR ya lo incluyen.
- Los mandos ya no pueden pulsar ventanas ocultas.

### v1.8 · 2026-12-22
- Escenas con relieve 3D real en las gafas (1905 a 2019): personas, vehículos y edificios a distintas distancias, calculadas fotograma a fotograma.
- Nuevas escenas en movimiento con cámara fija: 1905 (la central al anochecer), 1910 (mercado y tranvía), 1936 (tranvía en el Grao) y 1957 (retirada del barro), con ritmo pausado y bucle fundido.
- Transición entre épocas: la escena se abre desde el centro con un borde de luz y gana profundidad.
- Maqueta algo más baja en las gafas para no tapar la escena.

### v1.7 · 2026-12-22
- Escenas en movimiento: 1921 (sala de máquinas), 1936 (tranvía en el Grao) y 1957 (tras la riada) sustituyen a las imágenes fijas.
- 1921: pantalla de cine flotante en las gafas con el plano de los dos hombres recorriendo la central (en la web, desde «Recreación con IA · ver imagen»).
- Hitos que no tenían imagen: vista aérea del edificio rehabilitado (2019), Tierra conectada (2024) y globo terráqueo 3D con conexiones desde Valencia (FUTURO).
- Realidad virtual: la escena ocupa más campo de visión y su color se prolonga alrededor de la persona. Realidad mixta: ventana curva al pasado sobre la habitación real.
- La vitrina de imagen pasa a ser una cartela pequeña con el pie y el aviso de recreación, para no tapar la escena.
- Música: pista «De la fuerza a los datos» en bucle.
- Corregido en las gafas: polvo demasiado grande sobre la maqueta y botones de la ficha que se veían apagados.

### v1.6 · 2026-12-22
- Sonido: eliminados el fondo de tonos continuos (sonaba a zumbido eléctrico), el efecto de transición y las gotas sintéticas de 1957. En su lugar, piano suave con silencios, en tonalidad menor en 1936 y 1957.
- Nuevo ajuste `musica` en `config.js` para dejar solo la narración.

### v1.5 · 2026-12-22
- Gafas: la portada ofrece directamente «Entrar en realidad mixta» y «Entrar en realidad virtual»; antes los botones quedaban ocultos detrás de ella. Si no se puede entrar, se explica el motivo. Al salir se vuelve a la portada.
- Al entrar empieza la visita guiada.
- Realidad virtual con entorno envolvente: cielo, suelo y panorama curvo con la recreación de cada época.
- Textos más nítidos en las gafas (más resolución y filtrado).
- Three.js incluido en `lib/`: ya no depende de jsDelivr.

### v1.4 · 2026-12-22
- Código QR en la portada con la dirección publicada, configurable en `config.js` (`qr`), y script `herramientas/generar_qr.py` para regenerarlo.
- Corregida la URL publicada en este README.

### v1.3 · 2026-12-17
- Narración regenerada con Chatterbox Multilingual V3 (Resemble AI, MIT) para los ocho hitos, con marca de agua de audio generado por IA. Verificada por transcripción automática frase a frase (coincidencia del 92-98 % con el texto; las diferencias son de grafía: «S2» leído como «ese dos», números).
- La narración usa estos audios en todos los dispositivos para que suene igual en navegador y gafas.
- Ajustes de pronunciación en el script: «S2 Grupo», «Jeff», «ciberseguridad», «ciberinteligencia».
- Créditos y LICENSE actualizados.

### v1.2.1 · 2026-12-17
- Script `herramientas/generar_voz_chatterbox.py` para generar la narración con Chatterbox Multilingual V3 (opcionalmente con una voz de referencia, con consentimiento de la persona) y actualizar `tiempos.json`.

### v1.2 · 2026-12-17
- Gafas: la narración no sonaba porque Meta Quest Browser no tiene síntesis de voz. Ahora la experiencia reproduce audios de narración por hito cuando el navegador no tiene voz propia, con subtítulos sincronizados por frase en la página y en una franja dentro de la ventana de la maqueta en las gafas. La visita guiada avanza al terminar cada audio.
- Sonido de ambiente rehecho para altavoces pequeños: se eliminan los graves de 55 Hz, la onda de sierra y los efectos de ruido blanco (transición y lluvia), que en las gafas sonaban como un transistor. Ahora son tonos senoidales suaves, gotas tonales para la lluvia, transición tonal y compresor final.
- Detección de síntesis de voz más robusta.
- Narración sintética provisional en `assets/voz/` (Piper, CC BY 4.0) y script `herramientas/generar_voz.py` para regenerarla; ajuste `narracion` en `config.js` para usar siempre los audios cuando haya una grabación propia.

### v1.1 · 2026-12-17
- Recreaciones de época generadas con IA para 1905, 1910, 1921, 1936 y 1957, siempre etiquetadas como recreación («no es fotografía histórica ni representa el inmueble»).
- Escritorio: la recreación aparece de fondo tras la maqueta con un movimiento lento y fundido entre hitos; la etiqueta abre la imagen ampliada con su pie y el aviso.
- Gafas: tercera ventana flotante (vitrina) con la recreación del hito, movible como las demás.
- Maqueta: el acceso pasa a ser el pórtico de acero con polipasto real sobre un gran vano acristalado (visible desde la rehabilitación) e imposta superior en la fachada, según la fotografía de la entrada.
- Imágenes optimizadas para web en `assets/img/` (≈ 300 KB cada una frente a ≈ 3 MB de los originales).

### v1.0 · 2026-12-17
- Maqueta corregida según vistas aéreas y de calle públicas: cuatro naves paralelas a dos aguas con cubierta de teja, once lucernarios acristalados (uno largo central), fachada de ladrillo ocre con pilastras y ventanas de arco rebajado, porche de entrada a dos aguas, patio y jardín delantero.
- La cubierta deja de volverse vegetal: las vistas aéreas muestran teja con lucernarios. El jardín y sus árboles aparecen a partir de la rehabilitación (2019).
- Expediente y relato de 2019 corregidos: las cubiertas verdes figuraban en el anuncio del proyecto, no en el estado actual.
- Nuevo tipo de maqueta `industrial` en `config.js` (naves paralelas, lucernarios, porche, patio); se mantienen `bloque` y `naves`.
- Maqueta algo mayor dentro de su ventana en las gafas; ilustración de respaldo actualizada.

### v0.9 · 2026-12-17
- Maqueta rehecha según la volumetría exterior real: bloque rectangular de dos plantas (proporción ≈ 60 × 45 m), 9 vanos de pilastras en las fachadas largas y 3 en las cortas, zócalo, imposta, cornisa y pretil.
- Acceso central acristalado a doble altura con marquesina y rampa; lucernario sobre el atrio central.
- La cubierta pasa a vegetal a partir de la rehabilitación (2019), de acuerdo con las cubiertas verdes del proyecto.
- Nuevo tipo de maqueta `bloque` en `config.js`; el tipo `naves` se conserva para otros edificios.
- Modo plano, ilustración de respaldo y textos del expediente actualizados: volumetría exterior simplificada, sin distribución interior.

### v0.8 · 2026-12-17
- Gafas: la escena deja de ser una página plana. La maqueta girando y la ficha del tiempo son dos ventanas flotantes independientes, colocadas en arco frente a la persona y orientadas hacia ella, con flotación suave.
- Las ventanas se pueden agarrar y mover (asa inferior con el gatillo o grip sobre la ventana) y se giran solas hacia quien mira.
- Nuevo botón «Recolocar» para volver a colocar las ventanas frente a la mirada actual; respuesta visual al apuntar a botones y asas.
- En las gafas se oculta la rejilla del suelo y la maqueta se ajusta al tamaño de su ventana.
- Vista previa de la composición de las gafas en escritorio con `?vistaRV`.
- Repositorio renombrado a `EPI_lacentrifugadora_valencia`.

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
- Maqueta paramétrica: número de naves, dimensiones, ventanas y puertas configurables (tipo `naves`; desde v0.9 también tipo `bloque`).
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
