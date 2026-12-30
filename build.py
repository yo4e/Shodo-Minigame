from pathlib import Path
from xml.etree import ElementTree as X
p=Path(__file__).resolve().parent
xml=X.Element("roblox",version="4")
for v in ("null","nil"):X.SubElement(xml,"External").text=v
def obj(kind,name=None,parent=xml,**props):
 x=X.SubElement(parent,"Item",{"class":kind,"referent":"RBX"+str(len(list(xml.iter("Item"))))})
 pr=X.SubElement(x,"Properties")
 X.SubElement(pr,"string",name="Name").text=name or kind
 for k,v in props.items(): X.SubElement(pr,"bool" if isinstance(v,bool) else "ProtectedString",name=k).text=str(v).lower() if isinstance(v,bool) else v
 return x
obj("Workspace",StreamingEnabled=False);obj("Players",CharacterAutoLoads=False);obj("Lighting");obj("StarterGui")
sp=obj("StarterPlayer",AutoJumpEnabled=False);ss=obj("StarterPlayerScripts",parent=sp)
src=p/"src"; main=obj("LocalScript","Shodo",ss,Source=(src/"Main.client.luau").read_text())
for f in sorted(src.glob("*.luau")):
 if f.name!="Main.client.luau":obj("ModuleScript",f.stem,main,Source=f.read_text())
X.indent(xml);X.ElementTree(xml).write(p/"dist"/"Shodo.rbxlx",encoding="utf-8",xml_declaration=True)
