import base64,json,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
t=open('template.html').read()
nm=sys.argv[1]+'/'
rep={'/*__SQLJS__*/':open(nm+'sql.js/dist/sql-wasm.js').read(),
 '/*__JSPDF__*/':open(nm+'jspdf/dist/jspdf.umd.min.js').read(),
 '__WASM_B64__':base64.b64encode(open(nm+'sql.js/dist/sql-wasm.wasm','rb').read()).decode(),
 '/*__DBS__*/':open('dbs.json').read().replace('</','<\\/'),
 '/*__DBTYPES__*/':open('dbtypes.json').read(),
 '/*__ENGINE__*/':open('engine.js').read(),
 '/*__CONTENT__*/':open('content.js').read()}
for k,v in rep.items():
    assert t.count(k)==1,k
    t=t.replace(k,lambda m=None,v=v:v) if False else t.replace(k,v)
open('../index.html','w').write(t)
print(len(t))
