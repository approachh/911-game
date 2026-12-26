import gzip,struct,json,numpy as np
D='/home/claude/assets/npm/ara3d-data-1.4.0/package/assets/'
def load(f):
    b=gzip.decompress(open(D+f,'rb').read());n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);o=8+n
    T={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Int16Array':'<i2','Uint16Array':'<u2','Int32Array':'<i4','Int8Array':'i1'}
    a={x['name']:np.frombuffer(b,T[x['type']],x['length'],o+x['offset']) for x in h['arrays']}
    return h['meta'],a
