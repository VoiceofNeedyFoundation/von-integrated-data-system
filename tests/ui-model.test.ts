import assert from 'node:assert/strict'
import {test} from 'node:test'
import {ACTIONS,formFields} from '../src/actions.ts'
import {AS_OF,newPerson,seed} from '../src/data.ts'
import {scoped,FILTERS} from '../src/metrics.ts'
import {reviseRegister} from '../src/mobilisation-register.ts'
import {chartColours} from '../src/chart-style.ts'

test('Chart series meet the specified 3:1 contrast against white',()=>{
  for(const colour of chartColours){
    const rgb=colour.slice(1).match(/../g)!.map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    const luminance=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722
    assert.ok(1.05/(luminance+.05)>=3,colour)
  }
})

test('Registration reuses the candidate identity as read-only fields',()=>{
  const store=seed(),person=store.people.find(p=>p.registered)!,scope=scoped(store,FILTERS)
  const action=ACTIONS.Mobilisation.find(a=>a.title==='Register candidate')!
  const fields=formFields(action,store,scope,{record:person.key})
  for(const key of ['name','phone','gender','disability','education','district'] as const){
    const field=fields.find(f=>f.key===key)!
    assert.equal(field.readOnly,true,key)
    assert.equal(field.value,person[key],key)
  }
})

test('Mobilisation identity edits persist without rewriting a registered identity',()=>{
  for(const registered of ['',AS_OF]){
    const person={...newPerson('C-UI',AS_OF),name:'Fictional Original',phone:'9000000000',registered}
    const store={people:[person],batches:[],employers:[],placementAttempts:[],threshold:12}
    const values={record:person.key,name:'Fictional Edited',phone:'9000000001',date:AS_OF,documents:'Pending',education:person.education,district:person.district,gender:person.gender,disability:person.disability,mobiliser:person.mobiliser,source:person.source}
    const next=reviseRegister(store,{}, {kind:'edit-mobilisation',values},new Date(AS_OF+'T12:00:00Z'))
    assert.equal(next.store.people[0].name,registered?person.name:values.name)
    assert.equal(next.register[person.key].outreach?.name,values.name)
    assert.equal(next.register[person.key].outreach?.phone,values.phone)
  }
})

test('Batch IDs sequence within centre/month and keep existing legacy IDs intact',async()=>{
  const {nextBatchId,batchLabel}=await import('../src/batch-display.ts')
  const store=seed(),before=store.batches.map(batch=>batch.id)
  const action=ACTIONS.Training.find(a=>a.title==='Create batch')!
  const values={centre:'Bengaluru North',project:store.batches[0].project,start:'2026-11-24',end:'2026-12-31',seats:'25'}
  const first=action.apply(store,values),second=action.apply(first,values)
  assert.equal(first.batches.at(-1)!.id,'2026-11-BLRN-01')
  assert.equal(second.batches.at(-1)!.id,'2026-11-BLRN-02')
  assert.equal(nextBatchId(second.batches,'Mysuru',values.start),'2026-11-MYS-01')
  assert.deepEqual(second.batches.slice(0,before.length).map(batch=>batch.id),before)
  assert.equal(batchLabel(first.batches.at(-1)!), 'Bengaluru North · Nov 2026 (01)')
})

test('Registration can collect a missing imported identity field without re-asking recorded fields',()=>{
  const store=seed(),person=store.people.find(p=>p.registered)!
  const current={...store,people:store.people.map(p=>p.key===person.key?{...p,gender:''}:p)}
  const action=ACTIONS.Mobilisation.find(a=>a.title==='Register candidate')!
  const fields=formFields(action,current,scoped(current,FILTERS),{record:person.key})
  assert.equal(fields.find(f=>f.key==='gender')!.readOnly,false)
  assert.equal(fields.find(f=>f.key==='gender')!.optional,false)
  assert.equal(fields.find(f=>f.key==='name')!.readOnly,true)
})
