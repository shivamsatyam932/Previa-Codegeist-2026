import Resolver from '@forge/resolver';
import api,{route} from '@forge/api';
import {kvs} from '@forge/kvs';
import {createHash} from 'node:crypto';
import {validateStudio} from './studio.mjs';
import {validateWorkspace,normalizeIssue,preparePublish} from './workspace.mjs';
const resolver=new Resolver();
const owner=ctx=>{if(!ctx.accountId)throw new Error('Sign into Jira to use Previa.');return createHash('sha256').update(ctx.accountId).digest('hex').slice(0,40)};
const key=(ctx,suffix)=>'releaseweave-'+owner(ctx)+'-'+suffix;
async function readJson(res,label){if(!res.ok)throw new Error(label+' failed (HTTP '+res.status+'). Verify Jira permissions and try again.');return res.json()}
const jiraKey=v=>{if(typeof v!=='string'||!(/^[A-Z][A-Z0-9_]{0,19}-[0-9]{1,12}$/i.test(v)))throw new Error('Enter a valid Jira issue key.');return v.toUpperCase()};
const fields='summary,status,updated,issuetype,assignee,issuelinks';
async function fetchIssue(v){const k=jiraKey(v);return normalizeIssue(await readJson(await api.asUser().requestJira(route`/rest/api/3/issue/${k}?fields=${fields}`,{headers:{Accept:'application/json'}}),'Read '+k))}
resolver.define('load',async({context})=>({workspace:await kvs.get(key(context,'workspace'))||null,snapshot:await kvs.get(key(context,'snapshot'))||null,projectKey:context.extension?.project?.key||null}));
resolver.define('save',async({context,payload})=>{const w=payload.workspace?.schema===2?validateStudio(payload.workspace):validateWorkspace(payload.workspace);await kvs.set(key(context,'workspace'),w);return {saved:true,at:new Date().toISOString()}});
resolver.define('importJira',async({context,payload})=>{
 const project=String(payload.projectKey||context.extension?.project?.key||'').trim().toUpperCase();
 if(!/^[A-Z][A-Z0-9_]{0,19}$/.test(project))throw new Error('Enter a valid Jira project key.');
 const jql='project = "'+project+'" ORDER BY updated DESC';
 const data=await readJson(await api.asUser().requestJira(route`/rest/api/3/search/jql?jql=${jql}&maxResults=50&fields=${fields}`,{headers:{Accept:'application/json'}}),'Jira project search');
 const snapshot={source:'jira',projectKey:project,at:new Date().toISOString(),issues:(data.issues||[]).map(normalizeIssue),truncated:!!data.nextPageToken||data.isLast===false};
 await kvs.set(key(context,'snapshot'),snapshot);
 return snapshot;
});
resolver.define('publish',async({context,payload})=>{
 if(payload.confirm!==true)throw new Error('Explicit confirmation is required.');
 const w=validateWorkspace(payload.workspace),s=w.scenarios.find(x=>x.id===w.active);
 const target=jiraKey(payload.issueKey),snapshot=await kvs.get(key(context,'snapshot'));
 if(!snapshot||s.source!=='live')throw new Error('Create a live scenario and import Jira evidence.');
 const keys=[...new Set([target,...s.gates.map(g=>jiraKey(g.issueKey))])];
 if(keys.some(k=>!snapshot.issues.some(i=>i.key===k)))throw new Error('Every evidence key and target must be present in the imported snapshot.');
 const fresh=[];for(let i=0;i<keys.length;i+=5)fresh.push(...await Promise.all(keys.slice(i,i+5).map(fetchIssue)));
 const {result,brief}=preparePublish(s,snapshot,fresh,target,payload.choice);
 const body={body:{type:'doc',version:1,content:brief.split('\n').map(line=>({type:'paragraph',content:[{type:'text',text:line||' '}]}))}};
 const comment=await readJson(await api.asUser().requestJira(route`/rest/api/3/issue/${target}/comment`,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify(body)}),'Publish Jira comment');
 return {published:true,issueKey:target,commentId:String(comment.id),at:new Date().toISOString(),steps:result.steps.length};
});
export const handler=resolver.getDefinitions();
