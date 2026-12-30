local B={}
local ink=Color3.fromRGB(32,33,30)
local function segment(parent,a,b,thick,color,opacity)
 local d=b-a
 if d.Magnitude<.0005 then return end
 local f=Instance.new("Frame")
 f.Name="Ink"
 f.AnchorPoint=Vector2.new(.5,.5)
 local m=(a+b)/2
 f.Position=UDim2.fromScale(m.X,m.Y)
 f.Size=UDim2.fromScale(d.Magnitude+thick*.78,thick)
 f.Rotation=math.deg(math.atan2(d.Y,d.X))
 f.BackgroundColor3=color or ink
 f.BackgroundTransparency=opacity or 0
 f.BorderSizePixel=0
 local r=Instance.new("UICorner");r.CornerRadius=UDim.new(.5,0);r.Parent=f
 f.Parent=parent
end
function B.draw(parent,points,finished,scale,color)
 if #points<2 then return end
 local total=0
 for i=2,#points do total+=(points[i]-points[i-1]).Magnitude end
 local walked=0
 for i=2,#points do
  local a,b=points[i-1],points[i]
  local delta=(b-a).Magnitude
  local steps=math.max(1,math.ceil(delta/.014))
  for j=1,steps do
   local t=(walked+delta*(j-.5)/steps)/math.max(total,.001)
   local start=math.clamp(t/.09,.18,1)
   local tail=finished and math.clamp((1-t)/.19,.10,1) or 1
   local variation=1+.065*math.sin(t*12)
   local speedFactor=math.clamp(1.04-delta*.8,.80,1.04)
   local w=(scale or .044)*start*tail*variation*speedFactor
   segment(parent,a:Lerp(b,(j-1)/steps),a:Lerp(b,j/steps),w,color)
  end
  walked+=delta
 end
end
function B.live(parent,a,b,width)
 segment(parent,a,b,width or .047,ink)
end
function B.ring(parent,color)
 local center=Vector2.new(.50,.50)
 for i=1,72 do
  local a=(i-1)/72*math.pi*2; local b=i/72*math.pi*2
  local function pos(t) return center+Vector2.new(math.cos(t)*(.45+.008*math.sin(3*t)),math.sin(t)*(.45+.006*math.cos(5*t))) end
  segment(parent,pos(a),pos(b),.012*(.6+.4*math.sin(a*.5)),color,.04)
 end
end
return B
