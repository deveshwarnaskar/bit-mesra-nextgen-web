from pathlib import Path
import json,subprocess,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import binary_fill_holes,binary_closing,binary_dilation,uniform_filter,minimum_filter,maximum_filter,distance_transform_edt
from scipy.sparse import lil_matrix
from scipy.sparse.linalg import splu
from numpy.lib.stride_tricks import sliding_window_view
root=Path('qa-v23');root.mkdir(exist_ok=True)
subprocess.run(['ffmpeg','-v','error','-y','-i','public/media/cinematic/campus-blueprint-v15.mp4','-vf','crop=200:200:1640:800','-f','rawvideo','-pix_fmt','rgb24',str(root/'source-roi.rgb')],check=True)
f=np.fromfile(root/'source-roi.rgb',np.uint8).reshape(240,200,200,3).astype(np.float32)
m=json.loads(Path('qa-v22/watermark-mask.json').read_text());core=np.zeros((200,200),bool)
for p in m['pixels']:core[m['y']-800+p//m['width'],m['x']-1640+p%m['width']]=1
core=binary_fill_holes(binary_closing(core,iterations=2));mask=binary_dilation(core,iterations=3);alpha=np.clip(distance_transform_edt(mask)/2,0,1)
coords=np.argwhere(mask);idx=np.full(mask.shape,-1);idx[mask]=np.arange(len(coords));M=lil_matrix((len(coords),len(coords)));neighbors=[]
for i,(y,x) in enumerate(coords):
 M[i,i]=4;known=[]
 for yy,xx in [(y-1,x),(y+1,x),(y,x-1),(y,x+1)]:
  if mask[yy,xx]:M[i,idx[yy,xx]]=-1
  else:known.append((yy,xx))
 neighbors.append(known)
solver=splu(M.tocsc())
def exemplar(source):
 im=source.copy();unknown=mask.copy();mapping=np.indices(mask.shape).transpose(1,2,0).copy();r=4;s=9
 valid=minimum_filter((~mask).astype(np.uint8),size=s)>0;valid[:r]=False;valid[-r:]=False;valid[:,:r]=False;valid[:,-r:]=False
 patches=sliding_window_view(source,(s,s),axis=(0,1)).transpose(0,1,3,4,2)
 gy,gx=np.indices(mask.shape);n=0
 while unknown.any():
  knownCount=uniform_filter((~unknown).astype(float),size=s,mode='constant')*s*s
  nearest=distance_transform_edt(unknown,return_distances=False,return_indices=True);guide=im[nearest[0],nearest[1]].mean(-1);dy,dx=np.gradient(guide)
  edge=maximum_filter(np.hypot(dx,dy),size=3)
  boundary=unknown&binary_dilation(~unknown);priority=np.where(boundary,knownCount*(edge+3),-1)
  y,x=np.unravel_index(priority.argmax(),priority.shape);target=im[y-r:y+r+1,x-r:x+r+1];known=(~unknown)[y-r:y+r+1,x-r:x+r+1]
  cy,cx=np.where(valid&((gy-y)**2+(gx-x)**2<48**2));cand=patches[cy-r,cx-r]
  err=((cand-target[None])**2*known[None,:,:,None]).sum((1,2,3))/known.sum()+.035*((cy-y)**2+(cx-x)**2)
  best=err.argmin();sy,sx=cy[best],cx[best];holes=~known
  im[y-r:y+r+1,x-r:x+r+1][holes]=cand[best][holes]
  yy,xx=np.mgrid[sy-r:sy+r+1,sx-r:sx+r+1];mapping[y-r:y+r+1,x-r:x+r+1][holes]=np.stack([yy,xx],-1)[holes]
  unknown[y-r:y+r+1,x-r:x+r+1][holes]=False;n+=1
 assert(not mask[mapping[:,:,0][mask],mapping[:,:,1][mask]].any())
 return mapping,n
blue,nb=exemplar(f[156]);photo,np_=exemplar(f[239]);out=f.copy()
for n in range(240):
 b=np.array([np.sum(f[n][tuple(np.array(v).T)],axis=0) if v else np.zeros(3) for v in neighbors]);plain=solver.solve(b)
 lines=f[n][blue[:,:,0][mask],blue[:,:,1][mask]];colour=f[n][photo[:,:,0][mask],photo[:,:,1][mask]]
 a=np.clip((n/24-4.35)/.75,0,1);a=a*a*(3-2*a);c=np.clip((n/24-8.15)/.65,0,1);c=c*c*(3-2*c)
 restored=(plain*(1-a)+lines*a)*(1-c)+colour*c
 out[n][mask]=restored*alpha[mask,None]+f[n][mask]*(1-alpha[mask,None])
out=np.clip(np.rint(out),0,255).astype(np.uint8);assert(np.array_equal(out[:,~mask],f[:,~mask].astype(np.uint8)))
y,x=np.where(mask);x0=x.min()-2;y0=y.min()-2;w=int(np.ceil((x.max()-x0+3)/2)*2);h=int(np.ceil((y.max()-y0+3)/2)*2)
out[:,y0:y0+h,x0:x0+w].copy().tofile(root/'correction.rgb')
metadata={'x':int(1640+x0),'y':int(800+y0),'width':w,'height':h,'frames':240,'pixels':np.flatnonzero(mask[y0:y0+h,x0:x0+w]).tolist()}
(root/'watermark-mask.json').write_text(json.dumps(metadata,separators=(',',':')))
result=Image.new('RGB',(1200,600))
for i,n in enumerate([0,96,132,156,204,239]):
 result.paste(Image.fromarray(out[n]).resize((300,300)),((i%4)*300,(i//4)*300));ImageDraw.Draw(result).text(((i%4)*300+4,(i//4)*300+4),str(n/24),fill='red')
result.save(root/'preview.jpg');print({k:v for k,v in metadata.items() if k!='pixels'},'corrected',len(metadata['pixels']),'patches',nb,np_)
