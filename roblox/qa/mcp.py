import subprocess,json,sys,select,os
p=subprocess.Popen(['/Applications/RobloxStudio.app/Contents/MacOS/StudioMCP','--stdio'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True,bufsize=1)
def send(d):
 p.stdin.write(json.dumps(d)+'\n');p.stdin.flush()
def ask(id,method,params):
 send({"jsonrpc":"2.0","id":id,"method":method,"params":params})
 while True:
  if not select.select([p.stdout],[],[],90)[0]:raise TimeoutError(method)
  l=p.stdout.readline()
  if not l:raise RuntimeError("EOF")
  r=json.loads(l)
  if r.get('id')==id:return r
ask(1,"initialize",{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"ShodoQA","version":"1.0"}})
send({"jsonrpc":"2.0","method":"notifications/initialized"})
name=sys.argv[1];args=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
r=ask(2,"tools/call",{"name":name,"arguments":args})
if 'result' in r:
 for c in r['result'].get('content',[]):
  if c.get('type')=='image': 
   import base64
   path=os.environ.get('SHOT','qa/mcp-shot.png')
   open(path,'wb').write(base64.b64decode(c['data'])); print("Saved",path)
  else:print(c.get('text',c))
else:print(r)
p.terminate()
