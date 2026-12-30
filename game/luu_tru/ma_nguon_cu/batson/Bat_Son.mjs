// Coordinates relative to the initial root. Feed samples sequentially at 60 Hz.
function resolveSkill(skill, targetsAtFrame, interrupt=Infinity, D=1000){
 const seen=new Map(),events=[],count=[];
 for(const [k,h] of skill.hits.entries()){
  if(!seen.has(h.group))seen.set(h.group,new Set());
  let seenGroup=seen.get(h.group);count[k]=0;
  for(let f=h.window[0];f<=h.window[1]&&f<interrupt;f++){
   const [x,y,z,a,b,c]=h.trace[f-h.window[0]],dx=a-x,dy=b-y,dz=c-z;
   const list=[];
   for(const t of targetsAtFrame(f)){
    if(t.flying||t.dead||seenGroup.has(t.id))continue;
    const u=Math.min(1,Math.max(0,((t.x-x)*dx+(t.y-y)*dy+(t.z-z)*dz)/(dx*dx+dy*dy+dz*dz||1)));
    const p=[x+u*dx,y+u*dy,z+u*dz];
    if(Math.hypot(p[0]-t.x,p[1]-t.y,p[2]-t.z)<=h.radius+t.radius)list.push({t,p,u})
   }
   list.sort((a,b)=>a.u-b.u||a.t.id-b.t.id);
   for(const {t,p} of list){
    if(count[k]>=h.limit)break;
    const pierce=skill.clip.startsWith('11')&&k===2&&[0,1].every(i=>events.some(e=>e.k===i&&e.id===t.id)) ? .25 : 0;
    const damage=Math.round(D*h.multiplier*(1-(t.armor||0)*(1-pierce)));
    events.push({f,k,id:t.id,p,damage,pierce,canDisplace:!t.big&&!t.boss});
    seenGroup.add(t.id);count[k]++;
   }
  }
 }
 return events;
}
// Pass pre-filtered targets in local space, relative to the initial root pose.
// This adapter emits events. The game owns AI observations, motion and crowd control.
export class BatSon {
 constructor(data,D=1000){this.data=data;this.D=D;this.energy=0;this.cd={};this.active=null}
 key(i){return i===10?1:i}
 ready(i,now){return !this.active&&now>=(this.cd[this.key(i)]||0)&&(i!==13||this.energy>=100)}
 choose(o,now){
  const plan=[[13,(o.near>=6||o.leader&&o.escorts>=2)&&(!o.holdUlt||o.manualUlt)],[12,o.telegraph],[7,o.near>=4&&o.sectors>=3],[11,o.recentHeavyHit],[o.externalMovement?10:1,o.clearLane&&o.blockers>=3&&o.leader],[9,o.allyThreat&&!o.explosiveRisk],[4,o.pouncing],[5,o.lifted],[8,o.leaderInReach],[3,o.bigInReach],[6,o.bothSides],[2,o.inReach]];
  return plan.find(([i,ok])=>ok&&this.ready(i,now))?.[0]??0
 }
 start(i,now){
  if(!this.ready(i,now))return null;
  const skill=this.data.skills[i-1];if(!skill)return null;
  if(i===13)this.energy-=100;
  this.cd[this.key(i)]=now+skill.cooldown;
  this.active={i,skill,now,f:-1,snapshots:[],awarded:false};
  return skill.clip
 }
 cancel(){this.active=null}
 tick(now,targetsAtFrame,emit){
  const a=this.active;if(!a)return;
  const end=Math.round(a.skill.seconds*60),stop=Math.min(end,Math.floor((now-a.now)*60+1e-6));
  if(stop<=a.f)return;
  for(let f=a.f+1;f<=stop;f++){
   if(this.active!==a)return;
   a.f=f;
   if(!a.skill.hits.some(h=>f>=h.window[0]&&f<=h.window[1]))continue;
   a.snapshots[f]=targetsAtFrame(f).map(t=>({...t}));
   for(const ev of resolveSkill(a.skill,k=>a.snapshots[k]||[],f+1,this.D)){
    if(ev.f!==f||this.active!==a)continue;
    if(!a.awarded&&a.i!==13){this.energy=Math.min(100,this.energy+([1,7,10,11,12].includes(a.i)?15:10));a.awarded=true}
    emit({...ev,clip:a.skill.clip,bone:a.skill.hits[ev.k].bone,action:a.skill.hits[ev.k].action});
   }
  }
  if(stop===end&&this.active===a)this.active=null
 }
}
export {resolveSkill};
