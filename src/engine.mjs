/** Previa — deterministic, bounded compatibility planner. No network or AI. */
export const LIMITS = { services:8, edges:32, gates:24, states:6561 };
const fail = m => { throw new Error(m); };
const isString = (v,n=120) => typeof v==='string' && v.length>0 && v.length<=n;
const id = v => isString(v,40) && /^[a-zA-Z0-9_-]+$/.test(v);
const arr = v => Array.isArray(v);
export function validate(s) {
  if(!s || !isString(s.name,100) || !arr(s.services) || s.services.length<1 || s.services.length>LIMITS.services) fail('Use 1–8 services and a named scenario.');
  if(!arr(s.edges)||s.edges.length>LIMITS.edges||!arr(s.gates)||s.gates.length>LIMITS.gates) fail('Too many dependencies or gates.');
  const by=new Map();
  for(const v of s.services) {
    if(!id(v.id)||by.has(v.id)||!isString(v.name)||!isString(v.owner||'Unassigned')||!arr(v.stages)||v.stages.length<2||v.stages.length>3) fail('Each service needs a unique ID and 2–3 stages.');
    const seen=new Set();
    for(const st of v.stages) {
      if(!id(st.id)||seen.has(st.id)||!isString(st.label)||!Number.isFinite(st.minutes)||st.minutes<0||st.minutes>1440) fail('Invalid version stage or duration.');
      seen.add(st.id);
    }
    by.set(v.id,v);
  }
  const eids=new Set();
  for(const e of s.edges) {
    if(!id(e.id)||eids.has(e.id)||!by.has(e.provider)||!by.has(e.consumer)||e.provider===e.consumer||!isString(e.name)) fail('Invalid dependency.');
    eids.add(e.id);
    for(const [field,sid] of [['offers',e.provider],['needs',e.consumer]]) {
      if(!e[field]||typeof e[field]!=='object') fail('Every edge needs an explicit contract map.');
      for(const st of by.get(sid).stages){
        const list=e[field][st.id];
        if(!arr(list)||list.length>20||list.some(x=>!isString(x,80))) fail('Define explicit contract tokens for every version. Empty lists mean none.');
      }
    }
  }
  const gids=new Set();
  for(const g of s.gates){
    if(!id(g.id)||gids.has(g.id)||!by.has(g.service)||!by.get(g.service).stages.slice(1).some(x=>x.id===g.stage)||!isString(g.name)||!isString(g.issueKey,40)||!isString(g.status,60)) fail('Invalid gate: use an existing non-baseline stage and evidence key.');
    gids.add(g.id);
  }
  return s;
}
export const initial = s => s.services.map(()=>0);
export const target = s => s.services.map(v=>v.stages.length-1);
export const stateKey = x=>x.join(',');
export function evaluate(s,state) {
  const indexes=new Map(s.services.map((v,i)=>[v.id,i]));
  const violations=[];
  for(const e of s.edges){
    const p=s.services[indexes.get(e.provider)], c=s.services[indexes.get(e.consumer)];
    const ps=p.stages[state[indexes.get(p.id)]], cs=c.stages[state[indexes.get(c.id)]];
    const offers=e.offers[ps.id], needs=e.needs[cs.id];
    const missing=needs.filter(n=>!offers.includes(n));
    if(missing.length) violations.push({type:'contract',edge:e.id,provider:p.name,consumer:c.name,providerStage:ps.label,consumerStage:cs.label,missing,message:c.name+' '+cs.label+' needs '+missing.join(', ')+'; '+p.name+' '+ps.label+' does not provide it.'});
  }
  return violations;
}
export function checkGate(g,evidence) {
  const e=evidence.find(x=>x.key===g.issueKey);
  return {gate:g,issue:e||null,passed:!!e&&e.status.toLowerCase()===g.status.toLowerCase()};
}
export function transition(s,from,next,{evidence=[],checkGates=true,rollback=false}={}){
  const changed=from.map((v,i)=>v!==next[i]?i:-1).filter(i=>i>=0);
  if(changed.length!==1) return [{type:'invalid',message:'Only one service may change per step.'}];
  const i=changed[0], v=s.services[i], st=v.stages[next[i]];
  const violations=evaluate(s,next);
  // In a rolling one-service transition, previous and next version both have to
  // satisfy the unchanged peers. Previous state is already checked; explicitly check it.
  violations.push(...evaluate(s,from));
  if(checkGates&&!rollback) for(const g of s.gates.filter(g=>g.service===v.id&&g.stage===st.id)){
    if(!checkGate(g,evidence).passed) violations.push({type:'gate',gate:g.id,message:g.name+' requires '+g.issueKey+' in '+g.status+'.'});
  }
  return violations;
}
function neighbors(s,state,allowBridge,rollback){
  const out=[];
  s.services.forEach((v,i)=>{
    for(let j=0;j<v.stages.length;j++){
      if(rollback?j>=state[i]:j<=state[i])continue;
      if(!allowBridge&&j!==0&&j!==v.stages.length-1)continue;
      const next=[...state];next[i]=j;out.push({next,i,j});
    }
  });return out;
}
class Heap{
  a=[];
  push(x){let i=this.a.length;this.a.push(x);while(i>0){let p=(i-1)>>1;if(this.a[p].cost<=x.cost)break;this.a[i]=this.a[p];i=p;}this.a[i]=x}
  pop(){const a=this.a, root=a[0], last=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1].cost<a[j].cost)j++;if(a[j].cost>=last.cost)break;a[i]=a[j];i=j}a[i]=last}return root}
}
export function solve(s,{allowBridge=true,objective='steps',evidence=[],checkGates=true,rollback=false,start,end}={}){
  validate(s);
  start=start|| (rollback?target(s):initial(s));end=end||(rollback?initial(s):target(s));
  const validState=x=>arr(x)&&x.length===s.services.length&&x.every((n,i)=>Number.isInteger(n)&&n>=0&&n<s.services[i].stages.length);
  if(!validState(start)||!validState(end))fail('Invalid starting or target state.');
  const first=evaluate(s,start),last=evaluate(s,end);
  if(first.length||last.length)return {status:'blocked',reason:first.length?'Baseline is incompatible.':'Target is incompatible.',steps:[],visited:0,rejected:0,blockers:(first.length?first:last).slice(0,10),initial:start,goal:end};
  const queue=new Heap(), root=stateKey(start), goal=stateKey(end), records=new Map([[root,{cost:0,state:start,prev:null}]]), blockers=[], unique=new Set();
  queue.push({key:root,cost:0});let visited=0,rejected=0,found=false;
  while(queue.a.length){
    const item=queue.pop(), cur=records.get(item.key);
    if(item.cost!==cur.cost)continue;
    if(++visited>LIMITS.states)return {status:'limited',reason:'Search limit reached; no conclusion.',steps:[],visited,rejected,blockers,initial:start,goal:end};
    if(item.key===goal){found=true;break}
    for(const {next,i,j} of neighbors(s,cur.state,allowBridge,rollback)){
      const errs=transition(s,cur.state,next,{checkGates,evidence,rollback});
      if(errs.length){rejected++;for(const err of errs){if(!unique.has(err.message)&&blockers.length<16){unique.add(err.message);blockers.push({...err,attempt:s.services[i].name+' → '+s.services[i].stages[j].label,state:next});}}continue}
      const v=s.services[i], st=v.stages[j], bridge=j>0&&j<v.stages.length-1;
      const weight=objective==='duration'?st.minutes+0.0001:objective==='bridges'?(bridge?100:1):1;
      const k=stateKey(next), cost=cur.cost+weight;
      if(!records.has(k)||records.get(k).cost>cost){records.set(k,{cost,state:next,prev:item.key,i,j,bridge});queue.push({key:k,cost});}
    }
  }
  if(!found)return {status:'blocked',reason:'No compatible path under the current model and stage policy.',steps:[],visited,rejected,blockers,initial:start,goal:end};
  const steps=[];let k=goal;
  while(k!==root){const v=records.get(k),p=records.get(v.prev),svc=s.services[v.i],stage=svc.stages[v.j];steps.push({service:svc.id,name:svc.name,owner:svc.owner,from:svc.stages[p.state[v.i]].label,to:stage.label,fromStage:svc.stages[p.state[v.i]].id,stage:stage.id,minutes:stage.minutes,bridge:v.bridge,state:v.state});k=v.prev}
  steps.reverse();return {status:'compatible',reason:'All modeled intermediate states satisfy declared contracts and applicable gates.',steps,visited,rejected,blockers,initial:start,goal:end,minutes:steps.reduce((a,b)=>a+b.minutes,0),bridges:steps.filter(x=>x.bridge).length};
}
export function analyze(s,evidence=[]){
  const direct=solve(s,{evidence,allowBridge:false});
  const shortest=solve(s,{evidence});
  const fastest=solve(s,{evidence,objective:'duration'});
  const unconstrained=solve(s,{checkGates:false,evidence});
  const rollback=shortest.status==='compatible'?solve(s,{rollback:true,evidence,start:shortest.goal}):null;
  const recovery=shortest.status==='compatible'?shortest.steps.map((step,i)=>({step:i+1,label:step.name+' · '+step.to,result:solve(s,{rollback:true,evidence,start:step.state})})):[]; 
  return {direct,shortest,fastest,unconstrained,rollback,recovery,gates:s.gates.map(g=>checkGate(g,evidence))};
}
export function stateLabels(s,state){return s.services.map((v,i)=>({service:v.name,stage:v.stages[state[i]].label}));}
export function pairMatrix(s,e){
  const p=s.services.find(v=>v.id===e.provider),c=s.services.find(v=>v.id===e.consumer);
  return {provider:p,consumer:c,cells:c.stages.map(cs=>p.stages.map(ps=>({pass:e.needs[cs.id].every(x=>e.offers[ps.id].includes(x)),missing:e.needs[cs.id].filter(x=>!e.offers[ps.id].includes(x))})))};
}
export function makeBrief(s,result){
  if(result.status!=='compatible')return 'Previa rehearsal: '+s.name+'\nNo compatible plan found under the current declared model.\n'+result.reason;
  return ['Previa rehearsal: '+s.name,'Model-compatible plan; not a production safety guarantee.','Estimated serial duration: '+result.minutes+' minutes.','Sequence:',...result.steps.map((x,i)=>(i+1)+'. '+x.name+': '+x.from+' → '+x.to+(x.bridge?' (temporary compatibility stage)':'')+' · '+x.minutes+' min'),'Declared dependencies: '+s.edges.length,'Human approval and independent actual deployment validation are required.'].join('\n');
}
/** Candidate generator, not a compatibility assertion. Union offers/requirements
 * are hypothetical and must be independently validated before adoption. */
export function suggestBridges(s,evidence=[]){
  validate(s);
  if(solve(s,{evidence,checkGates:false}).status==='compatible')return [];
  const candidates=[];
  for(const v of s.services.filter(v=>v.stages.length===2&&s.edges.some(e=>e.provider===v.id))){
    const model=structuredClone(s),svc=model.services.find(x=>x.id===v.id);
    const bridgeId=svc.stages.some(st=>st.id==='bridge')?'temporary-bridge':'bridge';
    svc.stages.splice(1,0,{id:bridgeId,label:'Proposed dual-contract bridge',minutes:12});
    const declarations=[];
    for(const e of model.edges){
      for(const [role,field] of [['provider','offers'],['consumer','needs']]){
        if(e[role]!==v.id)continue;
        const [old,,goal]=svc.stages;
        e[field][bridgeId]=[...new Set([...e[field][old.id],...e[field][goal.id]])];
        declarations.push({name:e.name,field,tokens:e[field][bridgeId]});
      }
    }
    const r=solve(model,{evidence});
    if(r.status==='compatible')candidates.push({service:v.name,id:v.id,model,result:r,declarations});
  }
  return candidates.sort((a,b)=>a.result.steps.length-b.result.steps.length||a.result.minutes-b.result.minutes);
}
