import {mkdir,readFile,readdir,unlink,writeFile} from 'node:fs/promises'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {join} from 'node:path'
import {AS_OF,CENTRES,CONTACT_OUTCOMES,DISABILITIES,DISTRICTS,DROPOUT,EDUCATION,GENDERS,MOBILISERS,NONJOIN,PROJECTS,QUALITY,SOURCES,seed} from '../src/data.ts'
import {hasEnrollment} from '../src/registration.ts'
import type {Store} from '../src/data.ts'

export const MAX_SQL_BYTES=150_000
const marker='-- Generated fictional seed by scripts/export-seed.ts.'
const codes=['BLRN','HSG','MYS','HBL']
const snapshot=AS_OF+'T00:00:00Z'
type Value=string|number|boolean|null|Record<string,unknown>
type Row=Record<string,Value>
export type SeedGroup={table:string;key:string;rows:Row[]}

export const dropdownLists:Record<string,readonly string[]>={
  gender:GENDERS,
  disability_type:DISABILITIES,
  education:EDUCATION,
  district:DISTRICTS,
  registration_source:SOURCES,
  contact_outcome:CONTACT_OUTCOMES,
  verification_status:QUALITY,
  nonjoin_reason:NONJOIN,
  dropout_reason:DROPOUT,
}

export function sqlValue(value:Value):string{
  if(value===null)return 'NULL'
  if(typeof value==='boolean')return value?'TRUE':'FALSE'
  if(typeof value==='number'){
    if(!Number.isFinite(value))throw Error('A seed numeric field is invalid.')
    return String(value)
  }
  const text=typeof value==='string'?value:JSON.stringify(value)
  if(text.includes('\0'))throw Error('A seed field contains an unsupported null character.')
  return "'"+text.replaceAll("'","''")+"'"
}

export function dropdownSql():string{
  const rows=Object.entries(dropdownLists).flatMap(([category,values])=>values.map((value,index)=>
    '  ('+[category,value,value,index].map(sqlValue).join(', ')+')'))
  return 'insert into public.dropdown_options (category, option_value, display_label, display_order) values\n'
    +rows.join(',\n')+'\non conflict (category, option_value) do nothing;'
}

const text=(value:string|undefined)=>value||null
const yesNo=(value:string|undefined)=>value==='Yes'?true:value==='No'?false:null
const audit={created_at:snapshot,updated_at:snapshot}
const centreId=(name:string)=>'CENTRE-'+String(CENTRES.indexOf(name)+1).padStart(2,'0')
const projectId=(name:string)=>'PROJECT-'+String(PROJECTS.indexOf(name)+1).padStart(2,'0')

function ensureUnique(values:string[],label:string){
  if(values.some(value=>!value)||new Set(values).size!==values.length)throw Error('Missing or repeated '+label+' in fictional seed.')
}

export function seedGroups(store:Store=seed(),staff:Record<string,string>={}):SeedGroup[]{
  for(const [name,id] of Object.entries(staff)){
    if(!MOBILISERS.includes(name)||!/^\w{8}-\w{4}-\w{4}-\w{4}-\w{12}$/.test(id)||!/^[0-9a-f-]+$/i.test(id)){
      throw Error('The staff map must use known demo mobiliser labels and UUIDs.')
    }
  }
  ensureUnique(store.people.map(person=>person.key),'candidate keys')
  ensureUnique(store.batches.map(batch=>batch.id),'batch IDs')
  ensureUnique(store.people.map(person=>person.mobilisationId||person.candidateId),'mobilisation IDs')
  const centres= CENTRES.map((name,index)=>({centre_id:centreId(name),centre_name:name,centre_code:codes[index],...audit}))
  const projects=PROJECTS.map(name=>({project_id:projectId(name),project_name:name,...audit}))
  const batches=store.batches.map(batch=>{
    if(!CENTRES.includes(batch.centre)||!PROJECTS.includes(batch.project))throw Error('A batch has an unresolved reference.')
    return {batch_id:batch.id,legacy_batch_id:batch.id,centre_id:centreId(batch.centre),project_id:projectId(batch.project),
      start_date:batch.start,end_date:batch.end,planned_intake:batch.seats,...audit}
  })
  const registrations:Row[]=[]
  const enrollments:Row[]=[]
  const followups:Row[]=[]
  const candidates=store.people.map(person=>{
    const registration=person.registration
    const enrolled=hasEnrollment(person)
    const missingAllocation=Boolean(person.registered&&!enrolled)
    const originalAllocation=missingAllocation||person.previousBatches.length?{
      batch_id:person.batch,centre_name:person.centre,project_name:person.project,
      enrollment_date:person.enrolled,previous_batch_ids:person.previousBatches,
    }:null
    if(person.registered){
      if(!registration)throw Error('A registered seed record has no profile payload.')
      const registrationId='R-'+String(registrations.length+1).padStart(6,'0')
      const status=person.trained?'completed':person.dropout&&!person.reentry?'dropout':'registered'
      registrations.push({registration_id:registrationId,candidate_id:person.key,
        legacy_registration_id:text(registration.registrationId),registration_date:registration.date,
        registration_status:status,full_name:person.name,mobile_number:text(person.phone),
        date_of_birth:text(registration.dateOfBirth),gender:text(person.gender),disability_type:text(person.disability),
        disability_percentage:registration.disabilityPercentage?Number(registration.disabilityPercentage):null,
        education:text(person.education),district:text(person.district),udid:text(registration.udid),
        aadhaar_last4:text(registration.aadhaarLast4),email:text(registration.email),address:text(registration.address),
        guardian_name:text(registration.guardianName),guardian_contact:text(registration.guardianContact),
        alternate_contact:text(registration.alternateContact),emergency_contact:text(registration.emergencyContact),
        medications:text(registration.medications),allergies:text(registration.allergies),
        residential_facility_required:yesNo(registration.residenceRequired),accommodation_needs:text(registration.accommodationNeeds),
        media_consent:yesNo(registration.mediaConsent),consent_given:null,consent_date:null,
        rules_acknowledged:yesNo(registration.rulesAcknowledged),declaration_accepted:null,
        manager_approval:text(registration.managerApproval),...audit})
      if(enrolled){
        const batch=store.batches.find(batch=>batch.id===person.batch)
        if(!batch||batch.centre!==person.centre||batch.project!==person.project)throw Error('An enrollment has an unresolved batch, centre or project.')
        enrollments.push({enrollment_id:'ENR-'+person.key,candidate_id:person.key,registration_id:registrationId,
          batch_id:batch.id,candidate_code:text(person.candidateId),enrollment_date:person.enrolled,attempt_number:1,
          enrollment_status:status==='registered'?'active':status,completion_date:text(person.trained),
          dropout_date:text(person.dropout),dropout_reason:text(person.dropoutReason),reentry_date:text(person.reentry),...audit})
      }
    }else if(enrolled){
      throw Error('An enrolled seed record is missing its registration.')
    }
    for(const [index,event] of person.events.entries()){
      if(!['Record contact response','Schedule outreach follow-up','Add candidate note'].includes(event.label))continue
      followups.push({followup_id:'OUT-'+person.key+'-'+String(index+1),candidate_id:person.key,
        followup_date:event.date,response:null,next_followup_date:null,note:text(event.note),
        source_event_id:person.key+':'+String(index+1),...audit})
    }
    return {candidate_id:person.key,mobilisation_id:person.mobilisationId||person.candidateId,legacy_key:person.key,
      participant_id:text(person.participantId),legacy_candidate_code:text(person.candidateId),
      previous_registration_id:text(person.previousRegistrationId),full_name:person.name,mobile_number:text(person.phone),
      date_of_birth:text(registration?.dateOfBirth),gender:text(person.gender),disability_type:text(person.disability),
      disability_percentage:registration?.disabilityPercentage?Number(registration.disabilityPercentage):null,
      education:text(person.education),district:text(person.district),email:text(registration?.email),
      address:text(registration?.address),guardian_name:text(registration?.guardianName),
      mobilization_start_date:person.contacted,mobilizer_user_id:staff[person.mobiliser]??null,
      legacy_mobilizer_name:text(person.mobiliser),registration_source:text(person.source),contact_outcome:text(person.contactOutcome),
      response:person.response,eligibility:person.eligibility,outcome:person.outcome,nonjoin_reason:text(person.nonjoin),
      next_contact_date:text(person.nextContact),documents_verified_date:text(person.checks['Documents verified']),
      verification_status:person.quality,possible_duplicate:person.duplicate,legacy_allocation:originalAllocation,...audit}
  })
  ensureUnique(registrations.map(row=>String(row.registration_id)),'registration IDs')
  ensureUnique(enrollments.map(row=>String(row.candidate_code)),'enrollment candidate codes')
  return [
    {table:'centres',key:'centre_id',rows:centres},
    {table:'projects',key:'project_id',rows:projects},
    {table:'training_batches',key:'batch_id',rows:batches},
    {table:'candidates',key:'candidate_id',rows:candidates},
    {table:'candidate_registrations',key:'registration_id',rows:registrations},
    {table:'enrollments',key:'enrollment_id',rows:enrollments},
    {table:'mobilisation_followups',key:'followup_id',rows:followups},
  ]
}

function insertStatements(group:SeedGroup):string[]{
  if(!group.rows.length)return []
  const columns=Object.keys(group.rows[0])
  const prefix='insert into public.'+group.table+' ('+columns.join(', ')+') values\n'
  const suffix='\non conflict ('+group.key+') do nothing;\n'
  const statements:string[]=[]
  let values:string[]=[]
  let bytes=Buffer.byteLength(prefix+suffix)
  for(const row of group.rows){
    if(Object.keys(row).join(',')!==columns.join(','))throw Error('Seed column order differs between rows.')
    const value='('+columns.map(column=>sqlValue(row[column])).join(', ')+')'
    const added=Buffer.byteLength(value)+2
    if(bytes+added>MAX_SQL_BYTES-8192){
      if(!values.length)throw Error('A seed row exceeds the SQL chunk limit.')
      statements.push(prefix+values.join(',\n')+suffix)
      values=[]
      bytes=Buffer.byteLength(prefix+suffix)
    }
    if(bytes+added>MAX_SQL_BYTES-8192)throw Error('A seed row exceeds the SQL chunk limit.')
    values.push(value)
    bytes+=added
  }
  if(values.length)statements.push(prefix+values.join(',\n')+suffix)
  return statements
}

const sequenceSync=`do $$
declare
  maximum bigint;
begin
  select max(substring(candidate_id from '^C-([0-9]+)$')::bigint) into maximum from public.candidates;
  if maximum > 0 and (maximum >= (select last_value from public.slice1_candidate_code_seq)
    or not (select is_called from public.slice1_candidate_code_seq)) then
    perform setval('public.slice1_candidate_code_seq', maximum, true);
  end if;
  select max(substring(registration_id from '^R-([0-9]+)$')::bigint) into maximum from public.candidate_registrations;
  if maximum > 0 and (maximum >= (select last_value from public.slice1_registration_id_seq)
    or not (select is_called from public.slice1_registration_id_seq)) then
    perform setval('public.slice1_registration_id_seq', maximum, true);
  end if;
end;
$$;\n`

export function seedFiles(groups:SeedGroup[]):Map<string,string>{
  const statements=groups.flatMap(insertStatements)
  statements.push(sequenceSync)
  const chunks:string[]=[]
  let chunk=''
  for(const statement of statements){
    if(Buffer.byteLength(chunk+statement)>MAX_SQL_BYTES-4096){chunks.push(chunk);chunk=''}
    chunk+=statement
  }
  if(chunk)chunks.push(chunk)
  const names=chunks.map((_,index)=>index===0?'seed.sql':'seed-'+String(index+1).padStart(3,'0')+'.sql')
  const counts=groups.map(group=>group.table+'='+group.rows.length).join(', ')
  const files=new Map<string,string>()
  chunks.forEach((sql,index)=>{
    const header=marker+'\n-- DEVELOPMENT ONLY. Run the reviewed migration first, then paste these files in this order:\n'
      +'-- '+names.join(', ')+'\n-- Chunk '+String(index+1)+' of '+chunks.length+'. '+counts+'\n'
      +'-- Re-running preserves existing rows (ON CONFLICT primary key DO NOTHING).\n'
    const content=header+'begin;\nset local standard_conforming_strings = on;\n'+sql+'commit;\n'
    if(Buffer.byteLength(content)>MAX_SQL_BYTES)throw Error('The generated SQL exceeds the chunk byte limit.')
    files.set(names[index],content)
  })
  return files
}

async function main(){
  const args=process.argv.slice(2)
  let output=fileURLToPath(new URL('../supabase/',import.meta.url))
  let staff:Record<string,string>={}
  while(args.length){
    const option=args.shift(),value=args.shift()
    if(!value)throw Error('Expected --output DIRECTORY or --staff-map JSON_FILE.')
    if(option==='--output')output=value
    else if(option==='--staff-map')staff=JSON.parse(await readFile(value,'utf8'))
    else throw Error('Unknown export option.')
  }
  const migration=await readFile(new URL('../supabase/migrations/0001_slice1.sql',import.meta.url),'utf8')
  const expected=dropdownSql()
  const actual=migration.split('-- BEGIN GENERATED DROPDOWNS. Reproduced from src/data.ts by scripts/export-seed.ts.\n')[1]?.split('\n-- END GENERATED DROPDOWNS.')[0]
  if(actual!==expected)throw Error('Migration dropdown seeds differ from src/data.ts. Review the unapplied migration before exporting.')
  const groups=seedGroups(seed(),staff)
  const files=seedFiles(groups)
  await mkdir(output,{recursive:true})
  for(const name of await readdir(output)){
    if(!/^seed(?:-[0-9]{3})?\.sql$/.test(name))continue
    if(!(await readFile(join(output,name),'utf8')).startsWith(marker))throw Error('Refusing to overwrite a seed file not generated by this script.')
  }
  for(const [name,content] of files)await writeFile(join(output,name),content)
  for(const name of await readdir(output)){
    if(/^seed(?:-[0-9]{3})?\.sql$/.test(name)&&!files.has(name))await unlink(join(output,name))
  }
  console.log(JSON.stringify({counts:Object.fromEntries(groups.map(group=>[group.table,group.rows.length])),
    chunks:[...files].map(([file,content])=>({file,bytes:Buffer.byteLength(content)}))},null,2))
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  main().catch(error=>{console.error(error instanceof Error?error.message:'Seed export failed.');process.exitCode=1})
}
