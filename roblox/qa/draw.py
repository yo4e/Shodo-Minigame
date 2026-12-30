import json,subprocess,sys
id=sys.argv[1]
x0,y0,s=map(float,sys.argv[2:5])
shape=sys.argv[5] if len(sys.argv)>5 else '木'
paths={'木':[[(.2,.35),(.37,.34),(.58,.32),(.8,.30)],[(.5,.12),(.51,.36),(.50,.62),(.49,.87)],[(.49,.35),(.42,.49),(.33,.62),(.22,.73),(.13,.78)],[(.52,.37),(.6,.51),(.71,.65),(.87,.75)]],
'山':[[(.50,.16),(.51,.4),(.50,.78)],[(.20,.38),(.19,.57),(.20,.78),(.44,.78),(.69,.76),(.80,.75)],[(.80,.35),(.81,.56),(.80,.82)]],
'wrong':[[(.05,.05),(.95,.95),(.05,.95),(.95,.05)]]}[shape]
a=[]
for path in paths:
 for j,(x,y) in enumerate(path):
  a.append({"action":"moveTo","x":round(x0+x*s),"y":round(y0+y*s)})
  if j==0:a.append({"action":"mouseButtonDown","mouse_button":"left"})
  a.append({"action":"wait","wait_time_ms":100})
 a.append({"action":"mouseButtonUp","mouse_button":"left"})
a.append({"action":"mouseButtonClick","mouse_button":"left","x":float(sys.argv[6]),"y":float(sys.argv[7])} if len(sys.argv)>7 else {"action":"mouseButtonClick","mouse_button":"left","instance_path":"LocalPlayer.PlayerGui.ShodoPractice.Frame.Finish"})
subprocess.run(['python3','qa/mcp.py','user_mouse_input',json.dumps({"studio_id":id,"datamodel_type":"Client","actions":a})],check=True)
