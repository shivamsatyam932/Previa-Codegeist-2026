import {initialStudio,makeCompany} from '../src/studio.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {initialWorkspace,sampleEvidence} from '../src/examples.mjs';

// Exercise the real resolver handler definitions with an in-memory Forge/Jira
// boundary. This is a mock integration test, not a live Atlassian installation.
const stubs={
 '@forge/resolver':"export default class Resolver { definitions={}; define(k,v){this.definitions[k]=v} getDefinitions(){return this.definitions} }",
 '@forge/kvs':"export const kvs={get:async k=>structuredClone(globalThis.__beforeShipMock.storage.get(k)),set:async(k,v)=>globalThis.__beforeShipMock.storage.set(k,structuredClone(v))};",
 '@forge/api':"export function route(parts,...values){return parts.reduce((x,p,i)=>x+p+(i<values.length?encodeURIComponent(values[i]):''),'')} export default {asUser:()=>({requestJira:(url,opts)=>globalThis.__beforeShipMock.request(url,opts)})};"
};
test('Forge resolver contract: scoped storage, Jira import, fresh evidence and authorized comment',async()=>{
  const output=await build({entryPoints:['src/index.js'],bundle:true,write:false,platform:'node',format:'esm',plugins:[{name:'forge-mock',setup(b){b.onResolve({filter:/^@forge\/(api|resolver|kvs)$/},a=>({path:a.path,namespace:'forge-mock'}));b.onLoad({filter:/.*/,namespace:'forge-mock'},a=>({contents:stubs[a.path],loader:'js'}))}}]});
  const issues=sampleEvidence.map(i=>({key:i.key,fields:{summary:i.summary,status:{name:i.status},updated:i.updated,issuetype:{name:i.type},assignee:{displayName:i.assignee},issuelinks:[]}}));
  const calls=[];
  globalThis.__beforeShipMock={storage:new Map(),request:async(url,opts)=>{
    calls.push({url,opts});
    if(url.startsWith('/rest/api/3/search/jql?')){assert.match(decodeURIComponent(url),/project = "PAY"/);return {ok:true,json:async()=>({issues,isLast:true})}}
    if(opts.method==='POST'){assert.equal(url,'/rest/api/3/issue/PAY-247/comment');const body=JSON.parse(opts.body);assert.equal(body.body.type,'doc');assert.match(JSON.stringify(body),/Previa/);return {ok:true,json:async()=>({id:'mock-comment-1'})}}
    const id=decodeURIComponent(url).match(/\/issue\/([^?]+)\?/)[1],value=issues.find(i=>i.key===id);
    return value?{ok:true,json:async()=>value}:{ok:false,status:404};
  }};
  try{
    const {handler}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].text).toString('base64'));
    const context={accountId:'mock-user-1',extension:{project:{key:'PAY'}}};
    const run=(name,payload={},ctx=context)=>handler[name]({context:ctx,payload});
    assert.deepEqual(await run('load'),{workspace:null,snapshot:null,projectKey:'PAY'});
    const w=initialWorkspace();w.scenarios[0].source='live';
    await run('save',{workspace:w});assert.equal((await run('load')).workspace.active,w.active);
    assert.equal((await run('load',{}, {accountId:'mock-user-2'})).workspace,null);
    const studio=initialStudio();studio.company=makeCompany({company:'QA',mark:'QA',name:'New release',service:'Gateway',owner:'QA',current:'1',target:'2',restore:4,deploy:8});studio.mode='company';await run('save',{workspace:studio});assert.equal((await run('load')).workspace.company.scenarios[0].services[0].name,'Gateway');assert.equal((await run('load',{}, {accountId:'mock-user-2'})).workspace,null);
    await assert.rejects(()=>run('importJira',{projectKey:'PAY" OR project = SECRET'}),/valid Jira project key/);
    const snapshot=await run('importJira',{});assert.equal(snapshot.issues.length,4);
    assert.equal((await run('load')).snapshot.projectKey,'PAY');
    await assert.rejects(()=>run('publish',{workspace:w,issueKey:'PAY-247',confirm:false}),/confirmation/);
    const demo=initialWorkspace();await assert.rejects(()=>run('publish',{workspace:demo,issueKey:'PAY-247',confirm:true}),/live scenario/);
    await assert.rejects(()=>run('publish',{workspace:w,issueKey:'OTHER-99',confirm:true}),/snapshot/);
    issues[0].fields.updated='2026-12-20T12:00:00Z';
    await assert.rejects(()=>run('publish',{workspace:w,issueKey:'PAY-247',confirm:true}),/evidence|changed|stale/i);
    assert.equal(calls.filter(x=>x.opts.method==='POST').length,0);
    await run('importJira',{projectKey:'PAY'});
    const r=await run('publish',{workspace:w,issueKey:'PAY-247',confirm:true,choice:'shortest'});
    assert.equal(r.published,true);assert.equal(r.commentId,'mock-comment-1');assert.equal(r.steps,5);
    assert.equal(calls.filter(x=>x.opts.method==='POST').length,1);
  }finally{delete globalThis.__beforeShipMock}
});
