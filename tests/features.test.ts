import assert from 'node:assert/strict'
import {test} from 'node:test'
import {PAGES} from '../src/metrics.ts'
import {isPageEnabled,landingPage,resolvePage} from '../src/features.ts'

test('Demo page availability and Overview landing remain unchanged',()=>{
  assert.equal(landingPage(),'Overview')
  for(const page of PAGES){
    assert.equal(isPageEnabled(page),page!=='Assessment')
    assert.equal(resolvePage(page),page==='Assessment'?'Overview':page)
  }
})

test('Supabase enables only Mobilisation and redirects every disabled workspace there',()=>{
  assert.equal(landingPage('supabase'),'Mobilisation')
  for(const page of PAGES){
    assert.equal(isPageEnabled(page,'supabase'),page==='Mobilisation')
    assert.equal(resolvePage(page,'supabase'),'Mobilisation')
  }
})
