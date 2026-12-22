#!/usr/bin/env python3
"""Genera una escena con relieve para las gafas a partir de un vídeo con cámara fija.

Uso:  python3 herramientas/generar_relieve.py depth_anything_v2_vits.onnx entrada.mp4 1905 [fotogramas_de_fundido]
      python3 herramientas/generar_relieve.py depth_anything_v2_vits.onnx --imagen assets/img/2019.jpg 2019
Modelo: https://github.com/fabio-sim/Depth-Anything-ONNX/releases (v2.0.0, versión «vits», Apache 2.0).
Crea assets/video/AÑO-3d.mp4 (imagen + profundidad), assets/video/AÑO.mp4 (web), assets/img/AÑO.jpg y AÑO-prof.jpg.
"""
import sys,subprocess
from pathlib import Path
import onnxruntime as ort,cv2,numpy as np
so=ort.SessionOptions();so.intra_op_num_threads=2
S=ort.InferenceSession(sys.argv[1],so,providers=['CPUExecutionProvider']);I=S.get_inputs()[0]
def depth(bgr,h=392,w=700):
    if not isinstance(I.shape[2],str): h,w=I.shape[2:]
    x=cv2.resize(bgr,(w,h),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32)/255
    x=((x-[.485,.456,.406])/[.229,.224,.225]).astype(np.float32).transpose(2,0,1)[None]
    return S.run(None,{I.name:x})[0].squeeze()
R=str(Path(__file__).resolve().parent.parent/'assets')+'/'
def enc(p,w,h,crf): return subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','24','-i','-','-an','-c:v','libx264','-preset','veryfast','-crf',str(crf),'-pix_fmt','yuv420p','-g','48','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart',p],stdin=subprocess.PIPE)
K=np.ones((5,5),np.uint8)
def norm(D):
    lo=np.percentile(D,1);hi=np.percentile(D,99.7);return np.clip((D-lo)/(hi-lo),0,1)
def video(ruta,year,X):
    c=cv2.VideoCapture(ruta);F=[]
    while 1:
        o,i=c.read()
        if not o:break
        F.append(cv2.resize(i,(1920,1080),interpolation=cv2.INTER_CUBIC) if i.shape[1]!=1920 else i)
    D=[];g0=cv2.resize(F[0],(518,518)).astype(np.int16)
    for i in F:
        d=depth(i)
        if D:
            m=(np.abs(cv2.resize(i,(518,518)).astype(np.int16)-g0).max(2)<12)
            a,b=np.polyfit(d[m][::7],D[0][m][::7],1);d=a*d+b
        D.append(d)
    D=np.array(D,np.float32);D=np.array([.25*D[max(0,t-1)]+.5*D[t]+.25*D[min(len(D)-1,t+1)] for t in range(len(D))]);D=norm(D)
    dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);n=len(F);N=int((n-1)*1.5)+1
    G=[cv2.cvtColor(cv2.resize(i,(960,540)),6) for i in F];gx,gy=np.meshgrid(np.arange(1920,dtype=np.float32),np.arange(1080,dtype=np.float32));flows={}
    def frame(j):
        t=j/1.5;a=int(t);f=t-a
        if f<.02 or a+1>=n: return F[min(a,n-1)],D[min(a,n-1)]
        if a not in flows:
            flows.clear();flows[a]=[cv2.resize(dis.calc(G[p],G[q],None),(1920,1080))*2 for p,q in((a,a+1),(a+1,a))]
        fw,bw=flows[a]
        A=cv2.remap(F[a],gx-f*fw[...,0],gy-f*fw[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);B=cv2.remap(F[a+1],gx-(1-f)*bw[...,0],gy-(1-f)*bw[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        return cv2.addWeighted(A,1-f,B,f,0),D[a]*(1-f)+D[a+1]*f
    head=[frame(j) for j in range(X)]
    M=N-X;E=enc(R+f'video/{year}-3d.mp4',1920,1620,21);W=enc(R+f'video/{year}.mp4',1280,720,22)
    for i in range(M):
        c,d=frame(i+X) 
        if i>=M-X:
            w=(i-(M-X))/X;w=w*w*(3-2*w);c2,d2=head[i-(M-X)];c=cv2.addWeighted(c,1-w,c2,w,0);d=d*(1-w)+d2*w
        dd=cv2.GaussianBlur(cv2.dilate(cv2.resize(d,(960,540),interpolation=cv2.INTER_LINEAR),K),(3,3),0)
        dd=cv2.cvtColor(cv2.resize((dd*255).astype(np.uint8),(1920,540)),cv2.COLOR_GRAY2BGR)
        if i==0: cv2.imwrite(R+f'img/{year}.jpg',cv2.resize(c,(1600,900),interpolation=cv2.INTER_AREA),[1,88]);cv2.imwrite(R+f'img/{year}-prof.jpg',cv2.resize(dd,(960,540)),[1,92])
        E.stdin.write(np.vstack([c,dd]).tobytes());W.stdin.write(cv2.resize(c,(1280,720),interpolation=cv2.INTER_AREA).tobytes())
    for e in(E,W): e.stdin.close();e.wait()
    print(year,M/24,'s',flush=True)

if sys.argv[2]=='--imagen':
    d=norm(depth(cv2.imread(sys.argv[3])));d=cv2.GaussianBlur(cv2.dilate(cv2.resize(d,(960,540)),K),(3,3),0);cv2.imwrite(R+f'img/{sys.argv[4]}-prof.jpg',(d*255).astype(np.uint8),[1,92])
else: video(sys.argv[2],sys.argv[3],int(sys.argv[4]) if len(sys.argv)>4 else 16)
