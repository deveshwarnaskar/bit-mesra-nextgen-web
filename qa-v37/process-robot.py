from pathlib import Path
import subprocess
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_closing,binary_fill_holes,label,gaussian_filter

source=Path(sys.argv[1])
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
cmd=['ffmpeg','-v','error','-i',str(source),'-vf','scale=640:360','-f','rawvideo','-pix_fmt','rgb24','-']
p=subprocess.Popen(cmd,stdout=subprocess.PIPE)
frames=[];bounds=[]
for index in range(240):
    raw=p.stdout.read(640*360*3)
    if len(raw)!=640*360*3:break
    full=np.frombuffer(raw,np.uint8).reshape(360,640,3)
    rgb=full[45:335,125:455].copy();v=rgb.astype(np.int16)
    yy=np.arange(rgb.shape[0])[:,None]+45
    red=(v[:,:,0]-v[:,:,1]>20)&(v[:,:,0]-v[:,:,2]>15)
    mask=((v.min(axis=2)<195)|(v.max(axis=2)-v.min(axis=2)>18))&((yy<312)|red)
    mask=binary_closing(mask,iterations=1)
    ids,n=label(mask);sizes=np.bincount(ids.ravel());sizes[0]=0
    mask=ids==sizes.argmax()
    mask=binary_fill_holes(mask)
    alpha=np.clip(gaussian_filter(mask.astype(float),.48)*255,0,255).astype(np.uint8)
    rgba=np.dstack([rgb,alpha]);frames.append(Image.fromarray(rgba))
    y,x=np.where(mask);bounds.append((x.min(),y.min(),x.max(),y.max()))
p.wait()
box=(min(b[0] for b in bounds)-4,min(b[1] for b in bounds)-4,max(b[2] for b in bounds)+5,max(b[3] for b in bounds)+5)
result=[]
for im in frames[::2]:
    im=im.crop(box);im.thumbnail((176,176),Image.Resampling.LANCZOS)
    canvas=Image.new('RGBA',(176,176));canvas.alpha_composite(im,((176-im.width)//2,176-im.height));result.append(canvas)
frames=result
frames[0].save(out/'robot-poster.png')
frames[66].save(out/'robot-matte-check.png')
frames[0].save(out/'robot-wave.webp',save_all=True,append_images=frames[1:],duration=[83,83,84]*40,loop=0,quality=76,method=5)
preview=Image.new('RGB',(528,176))
for k,color in enumerate(['#003049','#ffffff','#bd1023']):
    bg=Image.new('RGBA',(176,176),color);bg.alpha_composite(frames[66]);preview.paste(bg.convert('RGB'),(k*176,0))
preview.save(out/'matte-preview.jpg')
print('frames',len(frames),'crop',box,'animation', (out/'robot-wave.webp').stat().st_size,'poster',(out/'robot-poster.png').stat().st_size)
