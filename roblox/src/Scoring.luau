local S={}
local function length(path)
 local l=0
 for i=2,#path do l+=(path[i]-path[i-1]).Magnitude end
 return l
end
local function resample(path, n)
 local out={}
 if #path<2 then return out end
 local len=length(path)
 if len<.025 then return out end
 local seg,used=2,0
 for k=0,n-1 do
  local target=len*k/(n-1)
  while seg<#path and used+(path[seg]-path[seg-1]).Magnitude<target do
   used+=(path[seg]-path[seg-1]).Magnitude;seg+=1
  end
  local delta=path[seg]-path[seg-1]
  local f=math.clamp((target-used)/math.max(delta.Magnitude,1e-8),0,1)
  out[k+1]=path[seg-1]+delta*f
 end
 return out
end
function S.score(target,actual)
 if #actual==0 then return 0,{} end
 local scores={}
 local total=0
 for i,ref in ipairs(target) do
  local drawn=actual[i]
  local value=0
  if drawn and #drawn>=2 then
   local a,b=resample(ref,24),resample(drawn,24)
   if #a==24 and #b==24 then
    local e=0
    for k=1,24 do e+=(a[k]-b[k]).Magnitude^2 end
    local rms=math.sqrt(e/24)
    local ratio=length(drawn)/math.max(length(ref),.001)
    local endpoints=((a[1]-b[1]).Magnitude+(a[24]-b[24]).Magnitude)/2
    local fit=math.exp(-math.pow(rms/.18,1.65))
    local shape=math.exp(-math.abs(math.log(math.max(.001,ratio)))*1.6)
    local route=math.exp(-endpoints/.24)
    value=100*fit*(.55+.25*shape+.20*route)
   end
  end
  scores[i]=math.floor(value+.5)
  total+=value
 end
 local extras=math.max(0,#actual-#target)
 return math.floor(math.clamp(total/#target*(.60^extras),0,100)+.5),scores
end
return S
