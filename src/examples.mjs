const stages=(bridge=false)=>bridge?[{id:'v1',label:'v1 · Current',minutes:8},{id:'bridge',label:'v1+v2 · Bridge',minutes:14},{id:'v2',label:'v2 · Target',minutes:10}]:[{id:'v1',label:'v1 · Current',minutes:5},{id:'v2',label:'v2 · Target',minutes:8}];
const svc=(id,name,owner,bridge,description)=>({id,name,owner,stages:stages(bridge),description});
const edge=(id,name,provider,consumer,offers,needs)=>({id,name,provider,consumer,offers,needs});
export const sampleEvidence=[
 {key:'PAY-247',summary:'Validate minor-unit conversion across legacy payment consumers',status:'Done',updated:'2026-12-18T11:20:00Z',type:'Task',assignee:'Payments team',links:[]},
 {key:'PAY-252',summary:'Approve removal of legacy amount field after contract tests',status:'Done',updated:'2026-12-19T09:40:00Z',type:'Task',assignee:'Release engineering',links:[]},
 {key:'PAY-258',summary:'Verify settlement and refund reconciliation',status:'In Progress',updated:'2026-12-19T11:25:00Z',type:'Task',assignee:'Finance platform',links:[]},
 {key:'PAY-260',summary:'Prepare incident rollback runbook',status:'Done',updated:'2026-12-19T10:40:00Z',type:'Task',assignee:'Site reliability',links:[]}
];
const payment={
 id:'payments',name:'Payments API migration',description:'Move from decimal amount to integer minor units without breaking Checkout or Refunds. Contract tokens refer to separately verified semantics, not only field names.',source:'demo',
 services:[
 svc('payments','Payments API','Payments platform',true,'Publishes payment amounts. The bridge supports both validated contract versions.'),
 svc('checkout','Checkout','Commerce experience',false,'Consumes payment amount during customer checkout.'),
 svc('refund','Refunds','Finance platform',false,'Reads payment amount to reconcile refunds.'),
 svc('ledger','Ledger','Finance platform',false,'Consumes the stable transaction-record contract.')
 ],
 edges:[
 edge('checkout-amount','Checkout amount','payments','checkout',{v1:['amount.decimal'],bridge:['amount.decimal','amount.minorUnits'],v2:['amount.minorUnits']},{v1:['amount.decimal'],v2:['amount.minorUnits']}),
 edge('refund-amount','Refund amount','payments','refund',{v1:['amount.decimal'],bridge:['amount.decimal','amount.minorUnits'],v2:['amount.minorUnits']},{v1:['amount.decimal'],v2:['amount.minorUnits']}),
 edge('ledger-record','Transaction record','payments','ledger',{v1:['record.v1'],bridge:['record.v1'],v2:['record.v1']},{v1:['record.v1'],v2:['record.v1']})
 ],
 gates:[{id:'minor-unit',name:'Conversion evidence',service:'payments',stage:'bridge',issueKey:'PAY-247',status:'Done'},{id:'retirement',name:'Legacy retirement approval',service:'payments',stage:'v2',issueKey:'PAY-252',status:'Done'}]
};
const direct={id:'catalogue',name:'Catalogue additive release',description:'The provider adds a new contract while retaining the previous one.',source:'demo',services:[svc('catalogue','Catalogue API','Product platform',false,''),svc('web','Web storefront','Commerce',false,'')],edges:[edge('catalogue-web','Catalogue response','catalogue','web',{v1:['catalogue.v1'],v2:['catalogue.v1','catalogue.v2']},{v1:['catalogue.v1'],v2:['catalogue.v2']})],gates:[]};
const impossible={id:'coupled',name:'Coupled service deadlock',description:'Both sides must change together, but there is no intermediate dual-contract stage.',source:'demo',services:[svc('identity','Identity API','Identity platform',false,''),svc('portal','Customer portal','Experience',false,'')],edges:[edge('identity-portal','Session format','identity','portal',{v1:['session.v1'],v2:['session.v2']},{v1:['session.v1'],v2:['session.v2']})],gates:[]};
const held=structuredClone(payment);held.id='approval';held.name='Approval held';held.gates[1].issueKey='PAY-258';held.gates[1].name='Refund reconciliation';
export const examples=[payment,direct,impossible,held];
export function newCase(source='manual'){return {id:'case-'+Date.now().toString(36),name:source==='live'?'New Jira release':'New rehearsal',description:'Declare the services, compatibility contracts and evidence before rehearsing.',source,services:[svc('service-1','Service A','Unassigned',false,'')],edges:[],gates:[]}}
export function initialWorkspace(){return {scenarios:structuredClone(examples),active:examples[0].id,audit:[],selectedPlan:'shortest',preferences:{inspector:true},schema:1}}
