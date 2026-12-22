import {validate,solve,makeBrief} from './engine.mjs';
export function validateWorkspace(w){
 if(!w||w.schema!==1||!Array.isArray(w.scenarios)||w.scenarios.length<1||w.scenarios.length>12||!w.scenarios.some(s=>s.id===w.active)||!Array.isArray(w.audit)||w.audit.length>100)throw new Error('Invalid workspace or scenario limit (12).');
 if(w.selectedPlan!==undefined&&!['shortest','fastest','direct'].includes(w.selectedPlan))throw new Error('Invalid strategy selection.');
 if(w.preferences!==undefined&&(!w.preferences||typeof w.preferences!=='object'||Array.isArray(w.preferences)))throw new Error('Invalid workspace preferences.');
 if(w.audit.some(a=>!a||typeof a.type!=='string'||typeof a.detail!=='string'||typeof a.scenario!=='string'||typeof a.at!=='string'))throw new Error('Invalid journal entries.');
 if(w.demoEvidence!==undefined&&(!Array.isArray(w.demoEvidence)||w.demoEvidence.length>50||w.demoEvidence.some(e=>!e||typeof e.key!=='string'||typeof e.status!=='string'||typeof e.summary!=='string'||typeof e.updated!=='string')))throw new Error('Invalid example evidence.');
 if(JSON.stringify(w).length>160000)throw new Error('Workspace exceeds the 160 KB application limit.');
 const ids=new Set();
 for(const s of w.scenarios){if(typeof s.id!=='string'||!/^[a-zA-Z0-9_-]{1,60}$/.test(s.id)||ids.has(s.id)||!['demo','manual','live'].includes(s.source))throw new Error('Invalid scenario identity.');ids.add(s.id);validate(s)}
 return w;
}
export function normalizeIssue(i){
 const f=i.fields||{};
 return {key:i.key,summary:String(f.summary||'').slice(0,400),status:String(f.status?.name||'Unknown'),updated:String(f.updated||''),type:String(f.issuetype?.name||''),assignee:String(f.assignee?.displayName||'Unassigned'),links:(f.issuelinks||[]).slice(0,30).map(l=>({key:l.inwardIssue?.key||l.outwardIssue?.key,relation:l.inwardIssue?l.type?.inward:l.type?.outward})).filter(l=>l.key)};
}
// Compare instants, not Jira's endpoint-specific timestamp formatting.
function evidenceTime(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:?\d{2})$/.test(value))return NaN;
 return Date.parse(value);
}
export function preparePublish(s,snapshot,latest,targetKey,choice='shortest'){
 validate(s);
 if(s.source!=='live')throw new Error('Only a live Jira scenario can publish.');
 if(!snapshot||!Array.isArray(snapshot.issues)||!snapshot.issues.some(x=>x.key===targetKey))throw new Error('Import the Jira project and choose an issue in that snapshot.');
 if(!s.edges.length||!s.gates.length)throw new Error('Declare at least one dependency and one Jira-backed gate before publishing.');
 const keys=new Set([targetKey,...s.gates.map(g=>g.issueKey)]);
 for(const key of keys){
   const old=snapshot.issues.find(i=>i.key===key),fresh=latest.find(i=>i.key===key);
   const oldTime=evidenceTime(old?.updated),freshTime=evidenceTime(fresh?.updated);
   const reason=!old||!fresh?'missing issue':!Number.isFinite(oldTime)||!Number.isFinite(freshTime)?'missing or invalid update timestamp':oldTime!==freshTime?'update timestamp changed':old.status!==fresh.status?'status changed':null;
   if(reason)throw new Error('Evidence changed or unavailable for '+key+' ('+reason+'). Refresh Jira and review again.');
 }
 const result=solve(s,{evidence:latest,objective:choice==='fastest'?'duration':'steps',allowBridge:choice!=='direct'});
 if(result.status!=='compatible')throw new Error('No compatible plan with the current evidence.');
 return {result,brief:makeBrief(s,result)+'\nEvidence checked: '+[...keys].join(', ')};
}
