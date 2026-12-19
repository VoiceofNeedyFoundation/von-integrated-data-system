import {createContext,useContext,useEffect,useId,useRef,useState} from 'react'
import type {FormEvent,ReactNode} from 'react'
import {ArrowUpRight,ChevronDown,ChevronLeft,ChevronRight,ChevronsUpDown,Download,Info,Search,Inbox,X} from 'lucide-react'
import {Bar,BarChart,CartesianGrid,LabelList,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts'
import type {Metric,Scope} from './metrics'
import type {ChartSpec,Selection} from './analytics'
import {retentionCurve,trend} from './analytics'
import {retention} from './metrics'
import type {Store} from './data'
import {formFields} from './actions'
import type {Action} from './actions'
import {useLanguage} from './i18n'
import {useSave} from './save'
import {RecordLookup} from './record-lookup'
import {FieldError} from './mobilisation-rules'

export const integer=(n:number)=>new Intl.NumberFormat('en-IN').format(n)
export const valueText=(n:number|null,unit='')=>n===null?'—': (unit==='%'||unit===' pts'?n.toFixed(1):new Intl.NumberFormat('en-IN',{maximumFractionDigits:1}).format(n))+unit
export function Badge({children}: {children:string}) {
  const {tx}=useLanguage()
  const tone = /^(verified|active|suitable|complete|same employer|different employer|enrolled|eligible|retained)$/i.test(children)?'teal':/missing|overdue|unreachable|exit|drop|rejected|did not/i.test(children)?'brick':/pending|partial|review|unverified|stale/i.test(children)?'amber':'slate'
  if(children==='Not ready'||children.startsWith('Pending: registration')||! /missing|overdue|unreachable|exit|drop|rejected|did not|pending|partial|review|unverified|stale|^ready$/i.test(children))return <span className="quiet-status">{tx(children)}</span>
  return <span className={'badge '+tone}><span/>{tx(children)}</span>
}
export function Empty({title='No records match this view',detail='Change the filters or clear the current selection.'}:{title?:string;detail?:string}){
  const {tx}=useLanguage()
  return <div className="empty"><Inbox size={24}/><strong>{tx(title)}</strong><p>{tx(detail)}</p></div>
}
export function MetricCard({m,icon,colour,onClick,simple=false,targetTotal}:{m:Metric;prior?:Metric;icon:ReactNode;colour:string;onClick?:()=>void;page:string;simple?:boolean;targetTotal?:number}){
  const {tx}=useLanguage()
  const id=useId()
  const display=m.unavailable?tx('Not tracked yet'):m.value===null?'—':simple&&m.unit==='%'?Math.round(m.value)+'%':valueText(m.value,m.unit)
  const context=m.name.includes('Average attendance')?'':m.den!==undefined?(m.name.includes('Training completion')?`${integer(m.num??0)} of ${integer(m.den)} registered candidates`:m.name.includes('Assessment completion')?`${integer(m.num??0)} of ${integer(m.den)} candidates who completed training`:m.employerRecords?tx('{num} of {den} employers').replace('{num}',integer(m.num??0)).replace('{den}',integer(m.den)):`${integer(m.num??0)} of ${integer(m.den)} candidates`):targetTotal!==undefined&&m.value!==null?`${Math.round(100*m.value/Math.max(1,targetTotal))}% of target`:''
  return <div className="metric">
    <div className="metric-top"><span className={'metric-icon '+colour}>{icon}</span><span className="tip-wrap"><button type="button" className="tip" aria-label={'Definition of '+m.name} aria-describedby={id}><Info size={15}/></button><span id={id} role="tooltip" className="tooltip">{tx(m.detail)}</span></span></div>
    {onClick?<button className="metric-main" onClick={onClick} aria-label={tx(m.name)+' '+display+' · view candidates'}><span className="metric-label">{tx(m.name)}</span><span className={m.unavailable?'metric-unavailable':'metric-value'}>{display}</span></button>:<div className="metric-main"><span className="metric-label">{tx(m.name)}</span><span className={m.unavailable?'metric-unavailable':'metric-value'}>{display}</span></div>}
    <div className="metric-context"><span>{context||'\u00a0'}</span></div>
  </div>
}
export type RecordRow={searchValues?:string[];filterValues?:{batch?:string;project?:string};actions?:ReactNode;edit?:()=>void;sortValues?:Record<string,string|number>;id:string;status:string;values:Record<string,string|number>;open:()=>void}
export type Column={key:string;label:string;status?:boolean;className?:string}
export function Table({title,rows,columns,notify,compact=false,initialSort,action,statusOptions,hideStatus=false,emptyTitle,showEdit=false,plainFirst=false,staticRows=false,filters,namedExport=false}:{title:string;description?:string;rows:RecordRow[];columns:Column[];notify:(s:string)=>void;compact?:boolean;initialSort?:string;action?:ReactNode;statusOptions?:readonly string[];hideStatus?:boolean;emptyTitle?:string;showEdit?:boolean;plainFirst?:boolean;staticRows?:boolean;filters?:ReactNode;namedExport?:boolean}){
  const {tx}=useLanguage()
  const [search,setSearch]=useState('')
  const [filter,setFilter]=useState('')
  const [local,setLocal]=useState({batch:'',project:''})
  useEffect(()=>{setLocal(current=>{const batch=!current.batch||rows.some(row=>row.filterValues?.batch===current.batch)?current.batch:'';const project=!current.project||rows.some(row=>row.filterValues?.project===current.project)?current.project:'';return batch===current.batch&&project===current.project?current:{batch,project}})},[rows])
  const [sort,setSort]=useState({key:initialSort||'',asc:false})
  const [page,setPage]=useState(0)
  const [selected,setSelected]=useState('')
  useEffect(()=>{const clear=()=>setSelected('');document.addEventListener('close',clear,true);return()=>document.removeEventListener('close',clear,true)},[])
  const searchId=useId()
  const states=statusOptions??[...new Set(rows.map(r=>r.status))].sort()
  const matching=rows.filter(r=>(!local.batch||!rows.some(row=>row.filterValues?.batch===local.batch)||r.filterValues?.batch===local.batch)&&(!local.project||!rows.some(row=>row.filterValues?.project===local.project)||r.filterValues?.project===local.project)&&(!filter||r.status===filter)&&[...Object.values(r.values),...r.searchValues??[]].some(v=>String(v).toLowerCase().includes(search.trim().toLowerCase())))
  if(sort.key)matching.sort((a,b)=>{
    const l=a.sortValues?.[sort.key]??a.values[sort.key], r=b.sortValues?.[sort.key]??b.values[sort.key]
    const compare=typeof l==='number'&&typeof r==='number'?l-r:String(l??'').localeCompare(String(r??''),undefined,{numeric:true})
    return sort.asc?compare:-compare
  })
  const [size,setSize]=useState(compact?6:8)
  const total=Math.ceil(matching.length/size)
  const safe=Math.min(page,Math.max(0,total-1))
  const shown=matching.slice(safe*size,(safe+1)*size)
  const numericColumns=new Set(columns.filter(column=>rows.some(row=>typeof row.values[column.key]==='number'||typeof row.values[column.key]==='string'&&/^₹?[\d,]+(?:\.\d+)?(?:%|\s*\/\s*\d+)?$/.test(String(row.values[column.key])))).map(column=>column.key))
  const exportRows=()=>{
    const quote=(v:string|number)=>{const text=String(v);return '"'+(/^[=+\-@\t\r]/.test(text)?"'"+text:text).replaceAll('"','""')+'"'}
    const csv=[columns.map(c=>quote(c.label)).join(','),...matching.map(r=>columns.map(c=>quote(r.values[c.key]??'')).join(','))].join('\r\n')
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}))
    const link=document.createElement('a');link.href=url; link.download=title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-demo.csv'; link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000);notify(tx(namedExport?'Exported {count} fictional records from {title}.':'Exported {count} fictional records.').replace('{count}',integer(matching.length)).replace('{title}',tx(title)))
  }
  return <section className={'panel table-panel '+(compact?'compact':'')+(staticRows?' static-record-rows':'')} aria-label={tx(title)}>
    <div className="panel-heading"><div><h2>{tx(title)}</h2></div><div className="table-heading-actions"><button className="icon-button" title={tx('Export')} aria-label={tx('Export')} onClick={exportRows} disabled={!matching.length}><Download size={17}/></button></div></div>
    <div className="table-tools"><label className="table-search" htmlFor={searchId}><Search size={16}/><input id={searchId} aria-label={tx('Search name or ID')} placeholder={tx('Search name or ID')} value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}}/></label>{filters}{(['batch','project'] as const).map(key=>{const options=[...new Set(rows.map(row=>row.filterValues?.[key]).filter((v):v is string=>Boolean(v)))];return options.length>1?<label className="select-control" key={key}>{key==='batch'?<RecordLookup label="Batch" value={options.includes(local[key])?local[key]:''} options={[{value:'',label:'All batches'},...options]} onChange={value=>{setLocal({...local,batch:value});setPage(0)}}/>:<select aria-label={tx('Project')} value={options.includes(local[key])?local[key]:''} onChange={e=>{setLocal({...local,project:e.target.value});setPage(0)}}><option value="">{tx('All projects')}</option>{options.map(option=><option key={option}>{option}</option>)}</select>}</label>:null})}{!hideStatus&&<label className="select-control"><select aria-label={tx('Filter table status')} value={filter} onChange={e=>{setFilter(e.target.value);setPage(0)}}><option value="">{tx('Status: All')}</option>{states.map(s=><option key={s} value={s}>{tx(s)}</option>)}</select><ChevronDown size={14}/></label>}{action&&<div className="table-toolbar-actions">{action}</div>}</div>
    {shown.length?<div className="scroll-table" tabIndex={0} role="region" aria-label={tx('Scrollable table: {title}').replace('{title}',tx(title))}><table className={columns.some(c=>c.key==='name')?'has-name':undefined}><thead><tr>{columns.map(c=><th className={[numericColumns.has(c.key)?'numeric-cell':'',c.key==='name'?'candidate-name-cell':''].join(' ')} key={c.key} aria-sort={sort.key===c.key?(sort.asc?'ascending':'descending'):'none'}><button onClick={()=>{setSort({key:c.key,asc:sort.key!==c.key||!sort.asc});setPage(0)}}>{tx(c.label)}<ChevronsUpDown size={12}/></button></th>)}{rows.some(row=>row.actions)&&<th>{tx('Actions')}</th>}{showEdit&&<th className="candidate-edit-cell" scope="col">{tx('Edit')}</th>}</tr></thead><tbody>{shown.map(row=><tr key={row.id} className={selected===row.id?'is-active':undefined} onClickCapture={()=>setSelected(row.id)} tabIndex={staticRows?undefined:0} onClick={plainFirst?undefined:row.open} onKeyDown={event=>{if(plainFirst||event.target!==event.currentTarget)return;if(event.key==='Enter'||event.key===' '){event.preventDefault();row.open()}}} aria-label={staticRows?undefined:'Open '+String(row.values[columns[0]?.key]??row.id)}>{columns.map((c,i)=>{
      const cell=row.values[c.key]??'—'
      return <td className={[c.className??'',numericColumns.has(c.key)?'numeric-cell':'',c.key==='name'?'candidate-name-cell':''].join(' ')} key={c.key}>{i===0&&!plainFirst?<button className="record-link" onClick={e=>{e.stopPropagation();row.open()}}>{cell}<ArrowUpRight size={12}/></button>:c.status?<Badge>{String(cell)}</Badge>:c.key==='registrationId'?tx(String(cell)):cell}</td>
    })}{rows.some(item=>item.actions)&&<td>{row.actions}</td>}{showEdit&&<td className="candidate-edit-cell">{row.edit&&<button className="record-link" type="button" aria-label={tx('Edit {record}').replace('{record}',String(row.values.name??row.id))} onClick={event=>{event.stopPropagation();row.edit?.()}}>{tx('Edit')}</button>}</td>}</tr>)}</tbody></table></div>:<Empty title={emptyTitle}/> }
    <div className="table-footer"><label className="page-size">{tx('Rows per page')} <select aria-label={tx('Rows per page')} value={size} onChange={e=>{setSize(Number(e.target.value));setPage(0)}}>{[...new Set([compact?6:8,20,50])].map(n=><option key={n} value={n}>{n}</option>)}</select></label><span>{matching.length?integer(safe*size+1)+'–'+integer(safe*size+shown.length)+' of '+integer(matching.length):'0'} {tx('records')}</span><div><button aria-label="Previous page" className="icon-button" disabled={safe===0} onClick={()=>setPage(safe-1)}><ChevronLeft size={17}/></button><span>{total?safe+1:0} / {total}</span><button aria-label="Next page" className="icon-button" disabled={safe+1>=total} onClick={()=>setPage(safe+1)}><ChevronRight size={17}/></button></div></div>
  </section>
}
const RequestCloseContext=createContext<null|(()=>void)>(null)
export function Drawer({title,close,children,notices,modal=false}:{title:string;subtitle?:string;close:()=>void;children:ReactNode;notices?:ReactNode;modal?:boolean}){
  const {tx}=useLanguage()
  const ref=useRef<HTMLDialogElement>(null)
  const heading=useId()
  const baseline=useRef<string|null>(null)
  const interacted=useRef(false)
  const signature=()=>JSON.stringify([...ref.current?.querySelectorAll<HTMLFormElement>('form')??[]].map(form=>[...new FormData(form).entries()].map(([key,value])=>[key,typeof value==='string'?value:value.name])))
  useEffect(()=>{const timer=requestAnimationFrame(()=>{baseline.current=signature()});return()=>cancelAnimationFrame(timer)},[])
  const requestClose=()=>{if(ref.current?.querySelector('form[aria-busy=true]'))return;if(interacted.current&&baseline.current!==null&&baseline.current!==signature()&&!window.confirm(tx('Discard unsaved changes?')))return;close()}

  useEffect(()=>{const dialog=ref.current;dialog?.showModal();return ()=>{dialog?.close()}},[])
  return <dialog className={'drawer '+(modal?'form-modal':'')} ref={ref} onInputCapture={()=>{interacted.current=true}} onChangeCapture={()=>{interacted.current=true}} onClickCapture={event=>{if((event.target as HTMLElement).closest('form button'))interacted.current=true}} aria-labelledby={heading} onCancel={e=>{e.preventDefault();requestClose()}} onClick={e=>{if(e.target===e.currentTarget){const {left,right,top,bottom}=e.currentTarget.getBoundingClientRect();if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)requestClose()}}}><div className="drawer-heading"><div><h2 id={heading}>{tx(({'Add Placement Record':'Add placement record','Add Follow-up Record':'Add follow-up record','Upload target list':'Import candidates'} as Record<string,string>)[title]??title)}</h2></div><button className="icon-button" aria-label={tx('Close drawer')} onClick={requestClose}><X size={21}/></button></div><RequestCloseContext.Provider value={requestClose}><div className="drawer-content">{children}</div></RequestCloseContext.Provider>{notices}</dialog>
}
export function BackButton({close}:{close:()=>void}){
  const {tx}=useLanguage()
  const requestClose=useContext(RequestCloseContext)??close
  return <button className="back-link" onClick={requestClose}>‹ {tx('Back to previous view')}</button>
}
export function FormFooter({close,saving=false,reading=false,label='Save update'}:{close:()=>void;saving?:boolean;reading?:boolean;label?:string}){
  const {tx}=useLanguage()
  const guardedClose=useContext(RequestCloseContext)??close
  return <div className="form-footer"><button type="button" className="button secondary" onClick={guardedClose} disabled={saving}>{tx('Cancel')}</button><button type="submit" className="button primary" disabled={reading||saving}>{tx(saving?'Saving…':reading?'Reading file…':label)}</button></div>
}
export function ActionForm({action,store,scope,defaults,save,close,commit,lockedCandidate=false,readOnly=false,resetOnRecordChange=false,fieldFeedback=false,formSummary,children,submitLabel}:{action:Action;submitLabel?:string;store:Store;scope:Scope;defaults?:Record<string,string>;save?:(s:Store)=>void;close:()=>void;commit?:(values:Record<string,string>)=>Promise<void>;lockedCandidate?:boolean;readOnly?:boolean;resetOnRecordChange?:boolean;fieldFeedback?:boolean;formSummary?:(values:Record<string,string>)=>ReactNode;children?:ReactNode}){
  const {tx,language}=useLanguage()
  const [values,set]=useState(defaults??{})
  const {saving,error,setError,run}=useSave()
  const [reading,setReading]=useState(false)
  const uid=useId()
  const fields=formFields(action,store,scope,values)
  const [issues,setIssues]=useState<FieldError[]>([])
  const formRef=useRef<HTMLFormElement>(null)
  useEffect(()=>{
    if(!issues.length||saving)return
    const first=formRef.current?.querySelector<HTMLElement>('[aria-invalid=true]')
    const target=first?.matches('div')?first.querySelector('button'):first
    target?.focus()
    first?.scrollIntoView({block:'center'})
  },[issues,saving])
  const formatIssue=(issue:FieldError)=>{
    const stamps=Object.fromEntries(Object.entries(issue.dates).map(([key,date])=>[key,new Intl.DateTimeFormat(language==='kn'?'kn-IN':'en-IN',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(date))]))
    const format=(message:string)=>tx(message).replace(/\{(\w+)\}/g,(_match,key)=>stamps[key]??(key==='field'||key==='limitLabel'||key==='response'?tx(String(issue.values[key]??'')):String(issue.values[key]??'')))
    return issue.message.startsWith('Row {row}: ')?format('CSV row {row}.')+' '+format(issue.message.slice(11)):format(issue.message)
  }
  const setValue=(key:string,value:string)=>{
    set(current=>{
      if(resetOnRecordChange&&key==='batch')return {batch:value,record:''}
      if(resetOnRecordChange&&key==='record')return {batch:current.batch,record:value}
      const next={...current,[key]:value}
      if(key==='employer'||key==='record')delete next.vacancy
      if(commit&&key==='placementEmployer')delete next.placementVacancy
      if(key==='record'){
        delete next.session
        if(action.title==='Register candidate'){delete next.centre;delete next.batch;delete next.date}
        if(action.title==='Enroll candidate')delete next.batch
        if(action.title==='Mark session / module complete')delete next.module
      }
      if(key==='centre')next.batch=''
      if(key==='batch'&&action.title==='Update candidate readiness')next.record=''
      if(key==='mode'){delete next.session;delete next.module}
      return next
    })
    setError('')
    if(fieldFeedback)setIssues(current=>current.filter(issue=>issue.field!==key))
  }
  const submit=(e:FormEvent)=>{
    e.preventDefault()
    if(reading||saving||readOnly)return
    const cleaned=Object.fromEntries(fields.map(f=>[f.key,(values[f.key]??f.value??'').trim()]))
    const missing=fields.filter(f=>!f.optional&&!cleaned[f.key])
    if(missing.length){
      if(fieldFeedback)setIssues(missing.map(f=>new FieldError(f.key,f.options?.length===0&&f.placeholder?f.placeholder:f.type==='file'?'Choose a CSV file and try again.':'Complete {field}.',{field:f.label})))
      else setError('Complete all required fields.')
      return
    }
    if(fieldFeedback){
      const invalid=fields.find(f=>f.type==='number'&&cleaned[f.key]&&(Number(cleaned[f.key])<Number(f.min)||Number(cleaned[f.key])>Number(f.max)))
      if(invalid){
        setIssues([new FieldError(invalid.key,'{field} ({value}) must be between {min} and {max}. Enter a value in that range.',{field:invalid.label,value:cleaned[invalid.key],min:invalid.min??'',max:invalid.max??''})])
        return
      }
      setIssues([])
    }
    void run(async()=>{
      const target=action.target
      if(target&&!fields.find(f=>f.key==='record')?.options?.some(option=>typeof option==='string'?option===cleaned.record:option.value===cleaned.record)){
        if(fieldFeedback&&!commit){setIssues([new FieldError('record','Choose an available record before saving.')]);return}
        if(!fieldFeedback)throw new Error('Choose an available record before saving.')
      }
      try{
        if(commit){await commit(cleaned);return}
        save?.(action.apply(store,cleaned))
      }catch(error){
        if(!fieldFeedback||!(error instanceof FieldError))throw error
        setIssues([error])
      }
    })
  }
  return <form ref={formRef} noValidate={fieldFeedback} onSubmit={submit} className="action-form" aria-busy={saving}><fieldset className="action-fields" disabled={saving||readOnly}><p className="form-intro">{tx('Use fictional information only. Required fields are marked with an asterisk.')}</p>{formSummary?.(Object.fromEntries(fields.map(f=>[f.key,values[f.key]??f.value??''])))}{fields.map(f=>{
    const fieldId=uid+f.key, value=values[f.key]??f.value??''
    const issue=issues.find(item=>item.field===f.key)
    const feedback={'aria-invalid':issue?true:undefined,'aria-describedby':[f.hint?fieldId+'-hint':'',issue?fieldId+'-error':''].filter(Boolean).join(' ')||undefined}
    const props={...feedback,id:fieldId,name:f.key,required:!f.optional,value,onChange:(e:{target:{value:string}})=>setValue(f.key,e.target.value)}
    const yesNo=f.options?.length===2&&f.options.every(x=>typeof x==='string'&&['Yes','No'].includes(x))
    const control=f.readOnly||lockedCandidate&&f.key==='record'?<input {...props} readOnly placeholder={f.placeholder?tx(f.placeholder):undefined} value={f.options?.map(option=>typeof option==='string'?{value:option,label:option}:option).find(option=>option.value===value)?.label??value}/>:yesNo?<div className="toggle-field" role="group" {...feedback} aria-label={tx(f.label)}><input type="hidden" name={f.key} value={value}/>{f.options!.map(x=>{const option=String(x);return <button type="button" key={option} data-field={f.key} value={option} aria-pressed={value===option} onClick={()=>setValue(f.key,option)}>{tx(option)}</button>})}</div>:f.options&&(f.options.length>15||['record','batch','employer','vacancy','placementEmployer','placementVacancy'].includes(f.key))?<RecordLookup id={fieldId} name={f.key} label={f.label} value={value} options={f.options} onChange={next=>setValue(f.key,next)} required={!f.optional} invalid={Boolean(issue)} describedBy={feedback['aria-describedby']}/>:f.options?<select {...props} disabled={lockedCandidate&&f.key==='record'}><option value="">{tx(f.options.length?'Select an option':f.placeholder??'No eligible options')}</option>{f.options.map(x=>{const opt=typeof x==='string'?{value:x,label:x}:x;const day=f.key==='session'&&action.title==='Mark session / module complete'?opt.label.match(/^Day (\d+) · (.*)$/):null;return <option value={opt.value} key={opt.value}>{day?tx('Day {day}').replace('{day}',day[1])+' · '+day[2]:tx(opt.label)}</option>})}</select>
      :f.type==='textarea'?<textarea {...props} rows={3}/>
      :f.type==='resume'?<input id={fieldId} name={f.key} type="file" accept=".pdf,.txt,application/pdf,text/plain" required onChange={e=>setValue(f.key,e.target.files?.[0]?.name??'')}/>
      :f.type==='file'?<input {...feedback} id={fieldId} name={f.key} type="file" accept=".csv,text/csv" required onChange={async e=>{const file=e.target.files?.[0];if(!file)return;setReading(true);try{if(file.size>250000)throw Error('Choose a CSV smaller than 250 KB.');setValue(f.key,await file.text())}catch(err){setValue(f.key,'');const message=err instanceof Error?err.message:'Unable to read file.';if(fieldFeedback)setIssues([new FieldError(f.key,message)]);else setError(message)}finally{setReading(false)}}}/>
      :<input {...props} readOnly={f.readOnly} placeholder={f.placeholder?tx(f.placeholder):undefined} type={f.type||'text'} min={f.min} max={f.max}/>
    return <div className="form-field" key={f.key}>{f.section&&<h3 className="form-section-title">{tx(f.section)}</h3>}<label htmlFor={fieldId}>{tx(f.label)}{!f.optional?' *':f.readOnly?'':' '+tx('(optional)')}</label>
      {control}
      {issue&&<p id={fieldId+'-error'} role="alert" className="inline-error">{formatIssue(issue)}</p>}
      {f.hint&&<small id={fieldId+'-hint'} className="field-hint">{tx(f.hint)}</small>}
    </div>
  })}{children}</fieldset>{error&&<p role="alert" className="inline-error">{tx(error)}</p>}{readOnly?<div className="form-footer"><button type="button" className="button secondary" onClick={close}>{tx('Close')}</button></div>:<FormFooter close={close} saving={saving} reading={reading} label={submitLabel??action.saveLabel??(({'Add candidate':'Save candidate','Register candidate':'Register candidate','Upload target list':'Import candidates','Add Placement Record':'Save placement','Add Follow-up Record':'Save follow-up','Add employer':'Save employer','Create batch':'Create batch'} as Record<string,string>)[action.title]??action.title)}/>}</form>
}
export function Panel({title,children,extra,className=''}:{title:string;description?:string;children:ReactNode;extra?:ReactNode;className?:string;commentPage?:string}){
  const {tx}=useLanguage()
  return <section className={'panel '+className}><div className="panel-heading"><div><h2>{tx(title)}</h2></div>{extra&&<div className="panel-extras">{extra}</div>}</div>{children}</section>
}
export function BarPanel({spec,select,page}:{spec:ChartSpec;select:(s:Selection)=>void;page:string}){
  const {tx}=useLanguage()
  const usable=spec.rows.some(r=>r.value!==null||r.second!==undefined)
  const visual=spec.rows.slice(0,10)
  const max=Math.max(1,...visual.flatMap(r=>spec.unit==='%'?[Math.abs(r.value??0)]:[Math.abs(r.value??0),r.second??0]))
  return <Panel title={spec.title} description={spec.subtitle} className="bar-panel" commentPage={page}>
    {spec.second&&<div className="legend bars-legend"><span><i className="dot" style={{background:'#009fe3'}}/>{spec.primary}</span><span><i className="dot" style={{background:'#bfeafb'}}/>{spec.second}</span></div>}
    {usable?<div className="bar-body">{visual.map(r=><div className="bar-row" key={r.label} aria-label={r.label+' '+valueText(r.value,spec.unit)+(r.second!==undefined?' of '+r.second:'')}>
      <span className="bar-label">{tx(r.label)}</span><span className="bar-track"><i className="bar-background" style={{width:(spec.unit!=='%'&&r.second!==undefined?100*r.second/max:0)+'%'}}/><i className={r.value!==null&&r.value<0?'bar-negative':''} style={{width:(r.value===null?0:100*Math.abs(r.value)/max)+'%'}}/></span>
      <strong>{valueText(r.value,spec.unit)}{r.second!==undefined?(spec.unit==='%'?' ('+integer(r.second)+')':'/'+integer(r.second)):''}</strong>
    </div>)}</div>:<Empty/>}
  </Panel>
}
export function VerticalBarPanel({spec,select,page}:{spec:ChartSpec;select:(s:Selection)=>void;page:string}){
  const {tx}=useLanguage()
  const visual=spec.rows.slice(0,8)
  const max=Math.max(1,...visual.map(row=>Math.abs(row.value??0)))
  return <Panel title={spec.title} className="vertical-bar-panel" commentPage={page}>
    {visual.some(row=>row.value!==null)?<div className="vertical-bar-scroll" tabIndex={0} role="region" aria-label={tx(spec.title)+' vertical bar chart'}><div className="vertical-bars">{visual.map((row,index)=><div key={row.label} aria-label={`${tx(row.label)} ${valueText(row.value,spec.unit)}`}><strong>{valueText(row.value,spec.unit)}</strong><span className="vertical-column"><i style={{background:chartColours[index%chartColours.length],height:(row.value===null?0:100*Math.abs(row.value)/max)+'%'}}/></span><span>{tx(row.label)}</span></div>)}</div></div>:<Empty/>}
  </Panel>
}
export {chartColours} from './chart-style'
import {chartColours} from './chart-style'
const trendLabels=['Mobilised','Registered','Trained','Placed'] as const
export function useSmallScreen(){
  const [small,setSmall]=useState(()=>window.matchMedia('(max-width:690px)').matches)
  useEffect(()=>{const query=window.matchMedia('(max-width:690px)');const update=()=>setSmall(query.matches);query.addEventListener('change',update);return()=>query.removeEventListener('change',update)},[])
  return small
}
export function TrendPanel({scope,select,title='Monthly program activity',page}:{scope:Scope;select:(s:Selection)=>void;title?:string;page:string}){
  const {tx}=useLanguage()
  const data=trend(scope)
  const [series,setSeries]=useState<string[]>([...trendLabels])
  const [mobileSeries,setMobileSeries]=useState<string>('Mobilised')
  const [table,setTable]=useState(false)
  const small=useSmallScreen()
  const visible=small?[mobileSeries]:series
  const uid=useId().replaceAll(':','')
  const latest=data.at(-1)
  return <Panel title={title} className="trend-panel" commentPage={page}>
    <p className="chart-takeaway">{tx('{month}: {count} candidates mobilised').replace('{month}',latest?.name??'').replace('{count}',integer(latest?.Mobilised??0))}</p>
    <div className="chart-controls">{small?<label>{tx('Series')}<select aria-label={tx('Series')} value={mobileSeries} onChange={e=>setMobileSeries(e.target.value)}>{trendLabels.map(key=><option key={key} value={key}>{tx(key)}</option>)}</select></label>:<div className="legend series">{trendLabels.map((key,i)=><button key={key} aria-pressed={series.includes(key)} onClick={()=>setSeries(s=>s.includes(key)?s.length>1?s.filter(x=>x!==key):s:[...s,key])}><i className="dot" style={{background:chartColours[i]}}/>{tx(key)}</button>)}</div>}<button className="button secondary" aria-pressed={table} onClick={()=>setTable(!table)}>{tx(table?'View as chart':'View as table')}</button></div>
    <p className="field-hint">{latest?.name} · {tx('In progress')} · {tx('Current month counts are provisional.')}</p>
    {scope.people.length?table?<div className="scroll-table"><table><thead><tr><th>{tx('Month')}</th>{trendLabels.filter(k=>visible.includes(k)).map(k=><th key={k} className="numeric-cell">{tx(k)}</th>)}</tr></thead><tbody>{data.map(d=><tr key={d.value}><td>{d.name}{d===latest?' · '+tx('In progress'):''}</td>{trendLabels.filter(k=>visible.includes(k)).map(k=><td key={k} className="numeric-cell">{integer(d[k])}</td>)}</tr>)}</tbody></table></div>:<div className="chart-frame"><ResponsiveContainer width="100%" height={300} minWidth={0}><BarChart data={data} margin={{top:64,right:16,left:-15,bottom:0}} barCategoryGap="22%">
      <defs>{trendLabels.map((k,i)=><pattern key={k} id={uid+i} width={6+i*2} height={6+i*2} patternUnits="userSpaceOnUse" patternTransform={'rotate('+i*30+')'}><rect width="100%" height="100%" fill={chartColours[i]}/>{i>0&&<path d="M0 0 V10" stroke="white" strokeWidth={i===1?1:2}/>}</pattern>)}</defs>
      <CartesianGrid stroke="var(--chart-grid,#d3e3e9)" strokeWidth={.5} vertical={false}/><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{fill:'var(--muted)',fontSize:14}}/><YAxis tickLine={false} axisLine={false} allowDecimals={false} tick={{fill:'var(--muted)',fontSize:14}}/><Tooltip/>{trendLabels.map((k,i)=>visible.includes(k)&&<Bar key={k} dataKey={k} name={tx(k)} fill={'url(#'+uid+i+')'} radius={[4,4,0,0]} maxBarSize={38} isAnimationActive={false}><LabelList dataKey={k} content={props=>{const {index,x,y,width,value}=props;return index===data.length-1?<text x={Number(x)+Number(width)/2} y={Number(y)-8} textAnchor={small?'end':'start'} transform={small?undefined:'rotate(-35 '+(Number(x)+Number(width)/2)+' '+(Number(y)-8)+')'} fill={chartColours[i]} fontSize={12}>{tx(k)} {value}</text>:null}}/></Bar>)}
    </BarChart></ResponsiveContainer></div>:<Empty/>}
  </Panel>
}
export function RetentionPanel({scope,select,title='Employment retention by milestone',page}:{scope:Scope;select:(s:Selection)=>void;title?:string;page:string}){
  const data=retentionCurve(scope)
  return <Panel title={title} description="Nested retention cohorts; candidates not yet due are excluded from that milestone" commentPage={page}>
    {data.some(d=>d.den)?<><div className="chart-frame"><ResponsiveContainer width="100%" height={240} minWidth={0}><BarChart data={data} margin={{top:8,right:12,left:-12}}><CartesianGrid vertical={false} stroke="#dff4fc"/><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{fontSize:14,fill:'#477083'}}/><YAxis domain={[0,100]} tickFormatter={v=>v+'%'} tickLine={false} axisLine={false} tick={{fontSize:14,fill:'#477083'}}/><Tooltip formatter={v=>v+'%'} /><Bar dataKey="Retained" fill="#009fe3" radius={[8,8,0,0]} maxBarSize={64} isAnimationActive={false}/></BarChart></ResponsiveContainer></div><div className="retention-keys">{data.map(r=><div key={r.name}><strong>{r.name}</strong><span>{r.den?r.num+' of '+r.den+' eligible candidates':'Not yet due'}</span></div>)}</div></>:<Empty title="No retention milestones due" detail="Select an earlier cohort to see follow-up outcomes."/>}
  </Panel>
}
