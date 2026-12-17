import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFile,readdir} from 'node:fs/promises'
import {CONTACT_OUTCOMES,seed} from '../src/data.ts'
import {hasEnrollment} from '../src/registration.ts'
import {MAX_SQL_BYTES,dropdownLists,dropdownSql,seedFiles,seedGroups,sqlValue} from '../scripts/export-seed.ts'

test('Fictional export preserves every candidate, registration and visible enrollment reference',()=>{
  const source=seed()
  const groups=seedGroups(source)
  const rows=(table:string)=>groups.find(group=>group.table===table)!.rows
  const candidates=new Map(rows('candidates').map(row=>[row.candidate_id,row]))
  const registrations=new Map(rows('candidate_registrations').map(row=>[row.candidate_id,row]))
  const enrollments=new Map(rows('enrollments').map(row=>[row.candidate_id,row]))
  assert.equal(candidates.size,source.people.length)
  assert.equal(rows('training_batches').length,source.batches.length)
  assert.equal(registrations.size,source.people.filter(person=>person.registered).length)
  assert.equal(enrollments.size,source.people.filter(hasEnrollment).length)
  for(const person of source.people){
    const row=candidates.get(person.key)!
    assert.equal(row.full_name,person.name)
    assert.equal(row.mobile_number,person.phone||null)
    assert.equal(row.mobilisation_id,person.mobilisationId||person.candidateId)
    assert.equal(row.contact_outcome,person.contactOutcome||null)
    assert.equal(row.documents_verified_date,person.checks['Documents verified']||null)
    assert.equal(row.mobilizer_user_id,null)
    if(person.registered){
      const registration=registrations.get(person.key)!
      assert.equal(registration.registration_date,person.registration!.date)
      assert.equal(registration.legacy_registration_id,person.registration!.registrationId||null)
      // The source did not retain either piece of consent/declaration evidence.
      assert.equal(registration.consent_given,null)
      assert.equal(registration.declaration_accepted,null)
      if(hasEnrollment(person)){
        const enrollment=enrollments.get(person.key)!
        assert.equal(enrollment.batch_id,person.batch)
        assert.equal(enrollment.candidate_code,person.candidateId)
        assert.equal(enrollment.registration_id,registration.registration_id)
        assert.equal(enrollment.enrollment_date,person.enrolled)
      }else{
        assert.equal(enrollments.has(person.key),false)
        assert.ok(row.legacy_allocation)
      }
    }
  }
  assert.equal(rows('mobilisation_followups').length,0)
})

test('Committed seed chunks reproduce exactly and stay within the SQL editor byte limit',async()=>{
  const files=seedFiles(seedGroups())
  assert.ok(files.has('seed.sql'))
  assert.ok(files.size>1)
  assert.deepEqual(files,seedFiles(seedGroups()))
  const directory=new URL('../supabase/',import.meta.url)
  const names=(await readdir(directory)).filter(name=>/^seed(?:-[0-9]{3})?\.sql$/.test(name))
  assert.deepEqual(names.sort(),[...files.keys()].sort())
  for(const [name,content] of files){
    assert.ok(Buffer.byteLength(content)<=MAX_SQL_BYTES)
    assert.equal(await readFile(new URL(name,directory),'utf8'),content)
    assert.ok(content.includes('begin;\nset local standard_conforming_strings = on;'))
    assert.ok(content.endsWith('commit;\n'))
    assert.ok(content.includes('on conflict')||content.includes('setval('))
  }
})

test('Migration seeds the exact source dropdown values including every contact outcome',async()=>{
  assert.deepEqual(dropdownLists.contact_outcome,CONTACT_OUTCOMES)
  const migration=await readFile(new URL('../supabase/migrations/0001_slice1.sql',import.meta.url),'utf8')
  const inserted=migration.split('-- BEGIN GENERATED DROPDOWNS. Reproduced from src/data.ts by scripts/export-seed.ts.\n')[1].split('\n-- END GENERATED DROPDOWNS.')[0]
  assert.equal(inserted,dropdownSql())
  for(const [index,outcome] of CONTACT_OUTCOMES.entries()){
    assert.ok(inserted.includes("('contact_outcome', "+sqlValue(outcome)+', '+sqlValue(outcome)+', '+index+')'))
  }
})

test('Exporter escapes fictional text and rejects broken references and oversized rows',()=>{
  assert.equal(sqlValue("Fictional O'Brien \\ demo"),"'Fictional O''Brien \\ demo'")
  assert.throws(()=>sqlValue('invalid\0field'),/null character/)
  assert.throws(()=>sqlValue(Number.NaN),/numeric/)
  assert.throws(()=>seedFiles([{table:'candidates',key:'candidate_id',rows:[{candidate_id:'ಕ'.repeat(60_000)}]}]),/exceeds/)
  const source=seed()
  const person=source.people.find(hasEnrollment)!
  const broken={...source,people:source.people.map(item=>item===person?{...item,batch:'missing-fictional-batch'}:item)}
  assert.throws(()=>seedGroups(broken),/unresolved batch/)
  assert.throws(()=>seedGroups(source,{'Unknown mobiliser':'invalid'}),/staff map/)
})
