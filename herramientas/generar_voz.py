# Genera la narración sintética provisional (assets/voz/*.mp3 y tiempos.json) a partir de historia.js.
# Requisitos: pip install piper-tts, ffmpeg y el modelo de voz Piper «es-mls_9972-low» (.onnx y .onnx.json).
# Uso, desde la raíz del repositorio:  python3 herramientas/generar_voz.py RUTA/es-mls_9972-low.onnx
# Volver a ejecutarlo cada vez que cambie el campo «voice» de un hito.
import re, json, subprocess, wave, os, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, 'historia.js'), encoding='utf-8').read()
items = re.findall(r"year:'([^']+)'.*?voice:'([^']*)'", s)
M = sys.argv[1]; T = tempfile.mkdtemp()
fix = [('S2 Grupo', 'Ese Dos Grupo'), ('Jeff', 'Yef'), ('ciberinteligencia', 'ciber inteligencia')]
tiempos = {}
for year, text in items:
    parts = re.split(r'(?<=[.!?])\s+', text.strip()); files = []; starts = []; t = 0.0
    for k, p in enumerate(parts):
        spoken = p
        for a, b in fix: spoken = spoken.replace(a, b)
        f = f'{T}/{year}_{k}.wav'
        subprocess.run(['python3', '-m', 'piper', '-m', M, '-c', M+'.json', '-f', f], input=spoken.encode(), check=True, capture_output=True)
        with wave.open(f) as w: d = w.getnframes()/w.getframerate()
        starts.append(round(t, 2)); t += d + .45; files.append(f)
    lst = f'{T}/{year}.txt'
    sil = f'{T}/sil.wav'
    if not os.path.exists(sil): subprocess.run(['ffmpeg','-y','-loglevel','error','-f','lavfi','-i','anullsrc=r=16000:cl=mono','-t','0.45',sil], check=True)
    open(lst,'w').write(''.join(f"file '{x}'\nfile '{sil}'\n" for x in files))
    out = os.path.join(ROOT, 'assets', 'voz', f'{year.lower()}.mp3')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',lst,'-af','highpass=f=70,loudnorm=I=-18:TP=-2,aresample=24000','-ac','1','-b:a','56k',out], check=True)
    tiempos[year] = starts
    print(year, len(parts), 'frases', round(t,1), 's', os.path.getsize(out)//1024, 'KB')
json.dump(tiempos, open(os.path.join(ROOT, 'assets', 'voz', 'tiempos.json'), 'w'), ensure_ascii=False)
