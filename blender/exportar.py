import bpy
from pathlib import Path
folder=Path(bpy.data.filepath).parent
scene=bpy.context.scene
body=bpy.data.objects['Corpo']
animated=[body,bpy.data.objects['Cabeca'],bpy.data.objects['Bone']]+[bpy.data.objects[p+s] for p in ['Braco','Coxa','Joelho','Sacola'] for s in ['E','D']]
for o in bpy.data.objects:
 if o.get('cosmetico'):
  o.scale=(1,1,1)
bpy.ops.object.select_all(action='DESELECT')
root=bpy.data.objects['La']
for o in [root,*root.children_recursive]:o.select_set(True)
scene.frame_set(47)
bpy.context.view_layer.update()
# Os quatro clipes compartilham o mesmo rig e usam o relógio da cena.
import json,struct
path=folder/'la-hero.glb'
bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_extras=True,export_animations=False,export_cameras=False,export_lights=False)
raw=path.read_bytes()
size=struct.unpack_from('<I',raw,12)[0]
doc=json.loads(raw[20:20+size])
binbuf=bytearray(raw[28+size:])
mapping={o['name']:i for i,o in enumerate(doc['nodes']) if 'name' in o}
def data(values,kind):
 offset=len(binbuf)
 for v in values:binbuf.extend(struct.pack('<'+'f'*len(v),*v))
 view=len(doc['bufferViews'])
 doc['bufferViews'].append({'buffer':0,'byteOffset':offset,'byteLength':len(binbuf)-offset})
 ac={'bufferView':view,'count':len(values),'type':kind,'componentType':5126}
 if kind=='SCALAR':ac.update(min=values[0],max=values[-1])
 doc['accessors'].append(ac)
 return len(doc['accessors'])-1
for n in doc['nodes']:
 if n.get('extras',{}).get('cosmetico'):n['scale']=[0,0,0]
doc['animations']=[]
for label,start,count in [('Chegada',1,45),('Respiro',47,72),('Passada',120,40),('Salto',161,38)]:
 samplers=[];channels=[]
 time=data([[i/30] for i in range(count+1)],'SCALAR')
 motion={(o,'rotation'):[] for o in animated}
 motion[body,'translation']=[]
 for i in range(count+1):
  scene.frame_set(start+i)
  for (o,attr),track in motion.items():
   if attr=='translation':
    x,y,z=o.location;track.append([x,z,-y])
   else:
    w,x,y,z=o.rotation_euler.to_quaternion()
    track.append([x,z,-y,w])
 for (o,attr),track in motion.items():
  channels.append({'sampler':len(samplers),'target':{'node':mapping[o.name],'path':attr}})
  samplers.append({'input':time,'output':data(track,'VEC4' if attr=='rotation' else 'VEC3'),'interpolation':'LINEAR'})
 doc['animations'].append({'name':label,'samplers':samplers,'channels':channels})
doc['buffers'][0]['byteLength']=len(binbuf)
js=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode()
js+=b' '*(-len(js)%4)
path.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(js)+len(binbuf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(binbuf),b'BIN\0')+binbuf)
