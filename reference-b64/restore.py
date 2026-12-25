#!/usr/bin/env python3
"""Restore binary originals from Base64 archive. Usage: python3 restore.py [outdir]"""
import base64,hashlib,json,os,sys
here=os.path.dirname(os.path.abspath(__file__)); out=sys.argv[1] if len(sys.argv)>1 else os.path.join(here,'restored')
for m in json.load(open(os.path.join(here,'manifest.json'))):
    import glob
    parts=sorted(glob.glob(os.path.join(here,m['b64']+'.part*')))
    raw=b''.join(open(x,'rb').read() for x in parts) if parts else open(os.path.join(here,m['b64']),'rb').read()
    data=base64.b64decode(raw)
    assert hashlib.sha256(data).hexdigest()==m['sha256'], m['path']
    p=os.path.join(out,m['path']); os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(data); print('OK',m['path'],len(data))
