local UIS=game:GetService("UserInputService")
local Brush=require(script.Parent.Brush)
local Score=require(script.Parent.Scoring)
local Models=require(script.Parent.Models)
local M={}
function M.mount(playerGui)
local connections={}
local gui=Instance.new("ScreenGui")
gui.Name="ShodoPractice";gui.ResetOnSpawn=false;gui.IgnoreGuiInset=true;gui.ScreenInsets=Enum.ScreenInsets.None;gui.DisplayOrder=20
gui.Parent=playerGui
local bg=Instance.new("Frame");bg.Size=UDim2.fromScale(1,1);bg.BackgroundColor3=Color3.fromRGB(37,45,42);bg.BorderSizePixel=0;bg.Parent=gui
local C={paper=Color3.fromRGB(247,242,222),dark=Color3.fromRGB(38,45,41),muted=Color3.fromRGB(194,188,163),white=Color3.fromRGB(246,240,220),red=Color3.fromRGB(196,70,33),gold=Color3.fromRGB(213,183,124)}
local function label(parent,text,size,color)
 local l=Instance.new("TextLabel");l.Text=text;l.Font=Enum.Font.GothamMedium;l.TextSize=size;l.TextColor3=color;l.BackgroundTransparency=1;l.Parent=parent;return l
end
local function frame(parent,name,color)
 local f=Instance.new("Frame");f.Name=name;f.BorderSizePixel=0;f.BackgroundColor3=color;f.Parent=parent;return f
end
local function line(parent,position,size,color,alpha)
 local f=frame(parent,"Guide",color);f.Position=position;f.Size=size;f.BackgroundTransparency=alpha
end
local function button(parent,name,text,color)
 local b=Instance.new("TextButton");b.Name=name;b.Text=text;b.TextSize=18;b.Font=Enum.Font.GothamMedium;b.BackgroundColor3=color;b.TextColor3=C.white;b.BorderSizePixel=0;b.Parent=parent
 local corner=Instance.new("UICorner");corner.CornerRadius=UDim.new(0,8);corner.Parent=b;return b
end
local title=label(bg,"書道",28,C.white);title.TextXAlignment=Enum.TextXAlignment.Left
local subtitle=label(bg,"お手本を見て、右の半紙に書こう",15,C.muted);subtitle.TextXAlignment=Enum.TextXAlignment.Left
local sampleName=label(bg,"",16,C.muted);local writeTitle=label(bg,"半紙",16,C.muted)
local left=frame(bg,"Sample",C.paper);local right=frame(bg,"Writing",C.paper)
local function paper(f)
 f.ClipsDescendants=true
 local border=Instance.new("UIStroke");border.Color=C.gold;border.Thickness=1;border.Transparency=.5;border.Parent=f
 line(f,UDim2.fromScale(.5,0),UDim2.new(0,1,1,0),C.dark,.87)
 line(f,UDim2.fromScale(0,.5),UDim2.new(1,0,0,1),C.dark,.87)
 local inkLayer=frame(f,"BrushLayer",C.paper);inkLayer.BackgroundTransparency=1;inkLayer.Size=UDim2.fromScale(1,1);return inkLayer
end
local sample=paper(left);local ink=paper(right)
local resultLayer=frame(right,"Result",C.paper);resultLayer.BackgroundTransparency=1;resultLayer.Size=UDim2.fromScale(1,1)
local hit=Instance.new("TextButton");hit.Name="DrawingInput";hit.BackgroundTransparency=1;hit.Text="";hit.Size=UDim2.fromScale(1,1);hit.ZIndex=20;hit.Active=true;hit.Parent=right
local scoreText=label(bg,"",20,C.gold)
local undo=button(bg,"Undo","一画戻す",Color3.fromRGB(74,85,76));local clear=button(bg,"Clear","書き直し",Color3.fromRGB(74,85,76))
local finish=button(bg,"Finish","採点",Color3.fromRGB(165,64,36));local nextButton=button(bg,"Next","次の文字",Color3.fromRGB(75,100,83));nextButton.Visible=false
local index=1;local strokes={};local drawing=nil;local touch=nil;local complete=false;local activeLayer=nil
local function layout()
 local w,h=bg.AbsoluteSize.X,bg.AbsoluteSize.Y
 local s=math.floor(math.min((w-52)/2,h-150,430))
 s=math.max(90,s)
 local gap=12;local start=math.floor((w-2*s-gap)/2);local y=math.max(65,math.floor((h-s)/2)-8)
 local normal=w>=550
 title.Position=UDim2.fromOffset(start,12);title.Size=UDim2.fromOffset(90,32);title.TextSize=normal and 28 or 20
 subtitle.Position=UDim2.fromOffset(start+90,12);subtitle.Size=UDim2.fromOffset(math.max(0,2*s-90),32);subtitle.TextSize=normal and 16 or 11
 left.Position=UDim2.fromOffset(start,y);left.Size=UDim2.fromOffset(s,s)
 right.Position=UDim2.fromOffset(start+s+gap,y);right.Size=UDim2.fromOffset(s,s)
 sampleName.Position=UDim2.fromOffset(start,y-24);sampleName.Size=UDim2.fromOffset(s,22)
 writeTitle.Position=UDim2.fromOffset(start+s+gap,y-24);writeTitle.Size=UDim2.fromOffset(s,22)
 scoreText.Position=UDim2.fromOffset(start,y+s+2);scoreText.Size=UDim2.fromOffset(s*2+gap,28);scoreText.TextSize=normal and 19 or 14
 local bw=math.floor((2*s+gap-18)/4);local by=y+s+32
 for i,b in ipairs({undo,clear,finish,nextButton}) do
  if i==4 then i=3 end
  b.Position=UDim2.fromOffset(start+(i-1)*(bw+6),by);b.Size=UDim2.fromOffset(bw,38);b.TextSize=normal and 17 or 11
 end
end
bg:GetPropertyChangedSignal("AbsoluteSize"):Connect(layout);task.defer(layout)
local function redraw()
 ink:ClearAllChildren()
 for _,s in ipairs(strokes) do Brush.draw(ink,s,true,.052) end
end
local function reset()
 drawing=nil;touch=nil;strokes={};complete=false
 ink:ClearAllChildren();resultLayer:ClearAllChildren();scoreText.Text="";scoreText.TextColor3=C.gold;hit.Active=true;nextButton.Visible=false;finish.Visible=true
 sample:ClearAllChildren()
 local model=Models[index];sampleName.Text="お手本　"..model.name.."（"..model.reading.."）"
 for _,s in ipairs(model.paths) do Brush.draw(sample,s,true,.062) end
 writeTitle.Text="半紙　"..#model.paths.."画"
end
local function point(input)
 local p=Vector2.new(input.Position.X,input.Position.Y)-right.AbsolutePosition
 local s=right.AbsoluteSize
 return Vector2.new(math.clamp(p.X/math.max(s.X,1),0,1),math.clamp(p.Y/math.max(s.Y,1),0,1))
end

hit.InputBegan:Connect(function(input)
 if complete or drawing or #strokes>=12 then return end
 if input.UserInputType~=Enum.UserInputType.MouseButton1 and input.UserInputType~=Enum.UserInputType.Touch then return end
 drawing={point(input)};touch=input
 activeLayer=frame(ink,"ActiveStroke",C.paper);activeLayer.BackgroundTransparency=1;activeLayer.Size=UDim2.fromScale(1,1)
end)
table.insert(connections,UIS.InputChanged:Connect(function(input)
 if not drawing or not touch then return end
 if touch.UserInputType==Enum.UserInputType.Touch then if input~=touch then return end
 elseif input.UserInputType~=Enum.UserInputType.MouseMovement then return end
 local p=point(input)
 if (#drawing>=270) or (p-drawing[#drawing]).Magnitude<.007 then return end
 local previous=drawing[#drawing];table.insert(drawing,p)
 Brush.live(activeLayer,previous,p,.047)
end))
table.insert(connections,UIS.InputEnded:Connect(function(input)
 if not drawing or not touch then return end
 if touch.UserInputType==Enum.UserInputType.Touch then if input~=touch then return end
 elseif input.UserInputType~=Enum.UserInputType.MouseButton1 then return end
 local p=point(input);if (p-drawing[#drawing]).Magnitude>.004 then table.insert(drawing,p) end
 if #drawing>=2 then table.insert(strokes,drawing) end
 drawing=nil;touch=nil;activeLayer=nil;redraw()
end))
undo.Activated:Connect(function() if drawing or complete then return end;table.remove(strokes);redraw() end)
clear.Activated:Connect(reset)
finish.Activated:Connect(function()
 if drawing or complete then return end
 if #strokes==0 then scoreText.Text="まず一文字、書いてみよう";return end
 complete=true;hit.Active=false
 local n=Score.score(Models[index].paths,strokes)
 scoreText.Text=string.format("見本との類似度　%d%%　%s",n,n>=85 and "よくできました" or n>=60 and "もう少し" or "もう一度")
 if n>=60 then Brush.ring(resultLayer,C.red) end
 finish.Visible=false;nextButton.Visible=true
 print("SHODO_RESULT",Models[index].name,n,#strokes)
end)
nextButton.Activated:Connect(function() index=index%#Models+1;reset() end)
reset()
gui.Destroying:Connect(function() for _,c in ipairs(connections) do c:Disconnect() end end)
print("SHODO_READY")
return gui
end
return M
