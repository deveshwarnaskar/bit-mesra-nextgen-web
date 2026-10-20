"""Trace the existing film's blue pad silhouettes; never rewrite film pixels."""
from pathlib import Path
import subprocess
import json
import numpy as np
from scipy.ndimage import label
from scipy.spatial import ConvexHull

root=Path(__file__).resolve().parents[1]
raw=root/'qa-v30/pad-crops.rgb'
subprocess.run(['ffmpeg','-v','error','-y','-i',str(root/'public/media/cinematic/campus-blueprint-v15.mp4'),
    '-vf',"select='between(n,133,239)',scale=960:540,crop=960:175:0:365",
    '-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24',str(raw)],check=True)
frames=np.fromfile(root/'qa-v30/pad-crops.rgb',np.uint8).reshape(107,175,960,3)
output=[]
for n,frame in enumerate(frames):
    rgb=frame.astype(np.int16)
    mask=(rgb[:,:,2]-rgb[:,:,0]>65)&(rgb[:,:,2]-rgb[:,:,1]>12)&(rgb[:,:,1]-rgb[:,:,0]>12)
    paths=[]
    for k in range(3):
        part=mask[:,k*320:(k+1)*320]
        regions,count=label(part)
        sizes=np.bincount(regions.ravel());sizes[0]=0
        selected=int(sizes.argmax())
        y,x=np.where(regions==selected)
        assert len(x)>10,(n,k,len(x))
        points=np.unique(np.column_stack([x,y]),axis=0)
        hull=points[ConvexHull(points).vertices].astype(float)
        # Control rectangles use the same blue-component bounding boxes.
        hull[:,0]=(hull[:,0]-x.min())/(x.max()-x.min()+1)*100
        hull[:,1]=(hull[:,1]-y.min())/(y.max()-y.min()+1)*100
        path='M'+' L'.join(f'{a:.2f} {b:.2f}' for a,b in hull)+' Z'
        paths.append(path)
    output.append({'time':round((n+133)/24,5),'paths':paths})
(root/'data/campus-pad-aura-v30.json').write_text(json.dumps(output,separators=(',',':')))
print('Traced',len(output),'frames; bytes', (root/'data/campus-pad-aura-v30.json').stat().st_size)
