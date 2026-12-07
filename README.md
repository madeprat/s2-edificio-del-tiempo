# El edificio del tiempo · La Centrifugadora

Prototipo web independiente para Meta Quest y navegador convencional, inspirado en la arquitectura del simulacro de continuidad MR (WebXR + Three.js + hosting estático). No requiere APK, cuenta, backend, ni permisos para acceder a planos internos. La maqueta es conceptual: no reproduce la geometría ni la distribución real.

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
- app.js: maqueta low-poly generada con geometrías, escena WebXR, controles, narración y visita guiada.

## Validación pendiente
- Probar físicamente en Quest 3 con navegador actualizado: permisos XR, passthrough, puntero y arrastre, voz, legibilidad y rendimiento.
- Sustituir la maqueta conceptual por una geometría exterior basada en fotos públicas o documentación autorizada. No se ha reconstruido la planta real.
- Revisar el relato con documentación primaria: discrepancia 1905/1910, promotor inicial, usos históricos. No se presentan daños de la riada ni actividad de guerra como hechos del inmueble.
- Obtener autorización corporativa antes de publicar el nombre/marca y contenidos institucionales. No se incluyen logotipos gráficos oficiales ni información interna.
