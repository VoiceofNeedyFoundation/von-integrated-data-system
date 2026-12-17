import assert from 'node:assert/strict'
import {test} from 'node:test'
import {seedLegacy} from '../src/data.ts'
import {applyRegister} from '../src/mobilisation-register.ts'
import type {RegisterState} from '../src/mobilisation-register.ts'
import {demoDataSource} from '../src/data-source/demo.ts'
import {selectDataSource} from '../src/data-source/index.ts'

test('The demo source returns the same seeded store and register overlay as before',t=>{
  // Freeze generated event IDs so independent legacy seed calls are comparable.
  t.mock.method(crypto,'randomUUID',()=>'00000000-0000-4000-8000-000000000000')
  const register:RegisterState={
    'K-0001':{patch:{name:'Fictional updated candidate',duplicate:true}},
  }
  const expected=applyRegister(seedLegacy(),register)
  const actual=demoDataSource.initialStore(register)
  assert.deepEqual(actual,expected)
  assert.equal(actual.people.find(person=>person.key==='K-0001')?.name,'Fictional updated candidate')
  assert.equal(selectDataSource(),demoDataSource)
  assert.equal(selectDataSource('demo'),demoDataSource)
  assert.notEqual(selectDataSource('supabase'),demoDataSource)
  assert.equal(selectDataSource('supabase').initialStore({}).people.length,0)
  assert.throws(()=>selectDataSource('unavailable'),/Unsupported VITE_DATA_SOURCE/)
})
