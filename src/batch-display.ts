import type {Batch} from './data.ts'

// Same provisional fictional-centre codes as the approved slice 1 SQL/export.
// VoN must confirm these before a real launch.
export const centreCodes:Record<string,string>={'Bengaluru North':'BLRN',Hesaraghatta:'HSG',Mysuru:'MYS',Hubballi:'HBL'}
export function nextBatchId(batches:readonly Batch[],centre:string,start:string){
  const code=centreCodes[centre]
  if(!code||!/^\d{4}-\d{2}-\d{2}$/.test(start))return ''
  const prefix=start.slice(0,7)+'-'+code+'-'
  const last=batches.filter(batch=>batch.id.startsWith(prefix)).reduce((max,batch)=>Math.max(max,Number(batch.id.slice(prefix.length))||0),0)
  return prefix+String(last+1).padStart(2,'0')
}
export function batchLabel(batch:Batch){
  const date=new Intl.DateTimeFormat('en-IN',{month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(batch.start+'T00:00:00Z'))
  const sequence=batch.id.match(/-(\d+)$/)?.[1]?.padStart(2,'0')??'01'
  return batch.centre+' · '+date+' ('+sequence+')'
}
