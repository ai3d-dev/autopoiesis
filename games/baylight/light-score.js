// The score stores metres on the Ferry Building, independent of screen size.
export function parseLines(rows){
 if(!Array.isArray(rows)||rows.length>5)return null
 let cue=''
 const lines=[]
 for(const row of rows){
  if(typeof row!=='string'||/[\p{Cc}\p{Cs}\p{Bidi_Control}\p{Zl}\p{Zp}]/u.test(row))return null
  const line=row.trim()
  if(!line&&rows.length===1)break
  const request=/^cue +(.{1,74})$/u.exec(line)
  if(request){
   if(cue||lines.length)return null
   cue=request[1]
   continue
  }
  const [who,...pairs]=line.split(/ +/)
  if((who!=='player'&&who!=='partner')||lines.length===4||pairs.length<2||pairs.length>24)return null
  const points=[]
  for(const pair of pairs){
   const match=/^(-?\d{1,2}),(\d{1,2})$/.exec(pair)
   if(!match)return null
   const x=Number(match[1])||0,y=Number(match[2])
   if(Math.abs(x)>98||y>76)return null
   points.push([x,y])
  }
  lines.push({who,points})
 }
 return {cue,lines}
}

// Only the shared cue and committed strokes travel to the other player.
export function scoreLines({cue,lines=[]}){
 const rows=cue?['cue '+cue]:[]
 for(const {who,points} of lines)rows.push(who+' '+points.map(([x,y])=>x+','+y).join(' '))
 return rows
}

// Best-first Douglas–Peucker. Spend each point on the largest remaining
// departure from a segment, even if most samples are clustered elsewhere.
export function simplify(points,limit=20){
 const path=[]
 for(const [x,y] of points){
  if(!Number.isFinite(x)||!Number.isFinite(y))continue
  const a=Math.max(-98,Math.min(98,Math.round(x)))||0
  const b=Math.max(0,Math.min(76,Math.round(y)))
  const last=path.at(-1)
  if(!last||a!==last[0]||b!==last[1])path.push([a,b])
 }
 const budget=Math.min(24,Math.max(0,Math.floor(limit)))
 if(path.length<3||budget<2)return path.slice(0,budget)
 const keep=[0,path.length-1]
 while(keep.length<budget){
  let highest=.25,split=-1,slot
  for(let k=1;k<keep.length;k++){
   const start=keep[k-1],end=keep[k]
   const [x,y]=path[start],dx=path[end][0]-x,dy=path[end][1]-y
   const length2=dx*dx+dy*dy
   for(let i=start+1;i<end;i++){
    const u=path[i][0]-x,v=path[i][1]-y
    // A closed stroke starts with coincident endpoints.
    const t=length2?Math.max(0,Math.min(1,(dx*u+dy*v)/length2)):0
    const error=(u-t*dx)**2+(v-t*dy)**2
    if(error>highest){highest=error;split=i;slot=k}
   }
  }
  if(split===-1)break
  keep.splice(slot,0,split)
 }
 return keep.map(i=>path[i])
}
