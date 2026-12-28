# python add.py models new.txt : adds single clips to the voice files, everything recorded before stays byte for byte as it is.
# Needs sherpa-onnx 1.x (tested with 1.12.40), version 2 no longer brings its own pronunciation.
# models: folder with the unpacked Piper voices (see M in gen.py). new.txt: one line per name, German|English|Russian as they are spoken.
import sys,os,json,shutil,tempfile
here=os.path.dirname(os.path.abspath(__file__));models,src=map(os.path.abspath,sys.argv[1:3])
rows=[l.rstrip('\n').split('|') for l in open(src,encoding='utf8') if l.strip()]
tmp=tempfile.mkdtemp();json.dump({'names':[r[0] for r in rows],'notes':[],'tr':{'en':[r[1] for r in rows],'ru':[r[2] for r in rows]}},open(tmp+'/names.json','w'))
for d in os.listdir(models):os.symlink(os.path.join(models,d),os.path.join(tmp,d))
os.chdir(tmp);sys.path.insert(0,here);import gen
for l in ('de','en','ru'):
    f=os.path.join(here,'../../data/voice',l+'.bin');b=open(f,'rb').read();n=int(b[:8]);ix=json.loads(b[8:8+n]);out=b[8+n:]
    new=[gen.norm(r[0]) for r in rows if gen.norm(r[0]) not in ix]
    for k,x in gen.main(l,only=set(new)) if new else []:
        m=gen.enc(x);ix[k]=[len(out)//gen.FB,len(m)//gen.FB];out+=m
    j=json.dumps(ix,ensure_ascii=False,separators=(',',':')).encode();open(f,'wb').write(f'{len(j):08d}'.encode()+j+out);print(l,'new:',len(new),'all:',len(ix),round(len(out)/1e6,2),'MB')
shutil.rmtree(tmp)
