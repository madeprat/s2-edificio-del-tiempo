# Genera la narración de assets/voz/ (un MP3 por hito y tiempos.json) con Chatterbox Multilingual V3.
#
# Requisitos (una sola vez):
#   pip install chatterbox-tts        # descarga los modelos de Hugging Face la primera vez
#   ffmpeg instalado (Linux: sudo apt install ffmpeg · Mac: brew install ffmpeg)
#
# Uso, desde la raíz del repositorio:
#   python3 herramientas/generar_voz_chatterbox.py
#   python3 herramientas/generar_voz_chatterbox.py --ref voz_juan_antonio.wav   # con la voz de referencia de una persona (con su consentimiento)
#   python3 herramientas/generar_voz_chatterbox.py --solo 1905                  # un único hito, para probar
#
# Funciona con tarjeta gráfica NVIDIA (cuda), Mac con Apple Silicon (mps) o solo CPU (bastante más lento).
# Volver a ejecutarlo cada vez que cambie el campo «voice» de un hito en historia.js.
import argparse, json, os, re, subprocess, sys, tempfile

import torch
import torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAUSA = 0.45  # segundos de silencio entre frases

# Ajustes de pronunciación (solo afectan al audio, no a los subtítulos)
PRONUNCIA = [('S2 Grupo', 'Ese Dos Grupo'), ('Jeff', 'Yef'), ('ciberseguridad', 'ciber seguridad'), ('ciberinteligencia', 'ciber inteligencia')]

ap = argparse.ArgumentParser()
ap.add_argument('--ref', help='audio de referencia (10-20 s, voz clara) para clonar el timbre')
ap.add_argument('--solo', help='generar solo este hito (p. ej. 1905 o FUTURO)')
ap.add_argument('--exaggeration', type=float, default=0.45, help='expresividad (0.25-1.0)')
ap.add_argument('--cfg', type=float, default=0.5, help='ritmo y fidelidad al texto (0.2-0.8)')
args = ap.parse_args()

device = 'cuda' if torch.cuda.is_available() else 'mps' if torch.backends.mps.is_available() else 'cpu'
print('Dispositivo:', device)
model = ChatterboxMultilingualTTS.from_pretrained(device=device, t3_model='v3')

src = open(os.path.join(ROOT, 'historia.js'), encoding='utf-8').read()
hitos = re.findall(r"year:'([^']+)'.*?voice:'([^']*)'", src)
epi = re.search(r"epilogo:\s*\{.*?voz:\s*'([^']*)'", open(os.path.join(ROOT, 'config.js'), encoding='utf-8').read(), re.S)
if epi:
    hitos.append(('EPILOGO', epi[1]))   # cierre de la visita
ruta_tiempos = os.path.join(ROOT, 'assets', 'voz', 'tiempos.json')
tiempos = json.load(open(ruta_tiempos, encoding='utf-8')) if os.path.exists(ruta_tiempos) else {}
tmp = tempfile.mkdtemp()

for year, text in hitos:
    if args.solo and year.lower() != args.solo.lower():
        continue
    # Mismo troceo que app.js: una frase por subtítulo
    frases = re.split(r'(?<=[.!?])\s+', text.strip())
    trozos, inicios, t = [], [], 0.0
    silencio = torch.zeros(1, int(model.sr*PAUSA))
    for frase in frases:
        hablada = frase
        for a, b in PRONUNCIA:
            hablada = hablada.replace(a, b)
        wav = model.generate(hablada, language_id='es', audio_prompt_path=args.ref,
                             exaggeration=args.exaggeration, cfg_weight=args.cfg)
        inicios.append(round(t, 2)); t += wav.shape[-1]/model.sr + PAUSA
        trozos += [wav.cpu(), silencio]
        print(f'  {year}: {frase[:60]}…')
    wav_tmp = os.path.join(tmp, f'{year}.wav')
    ta.save(wav_tmp, torch.cat(trozos, dim=-1), model.sr)
    salida = os.path.join(ROOT, 'assets', 'voz', f'{year.lower()}.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav_tmp, '-af', 'highpass=f=70,loudnorm=I=-18:TP=-2',
                    '-ac', '1', '-ar', '24000', '-b:a', '64k', salida], check=True)
    tiempos[year] = inicios
    print(f'{year}: {len(frases)} frases, {t:.1f} s -> {os.path.relpath(salida, ROOT)}')

json.dump(tiempos, open(ruta_tiempos, 'w', encoding='utf-8'), ensure_ascii=False)
print('Listo. Revisa los audios y sube los cambios: git add assets/voz && git commit -m "Narración Chatterbox" && git push')
