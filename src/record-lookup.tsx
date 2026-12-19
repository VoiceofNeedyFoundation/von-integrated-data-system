import {useId,useRef,useState} from 'react'
import {useLanguage} from './i18n'

type Option=string|{value:string;label:string}
export function RecordLookup({id,name,label,value,options,onChange,disabled=false,required=false,invalid,describedBy}:{id?:string;name?:string;label:string;value:string;options:readonly Option[];onChange:(value:string)=>void;disabled?:boolean;required?:boolean;invalid?:boolean;describedBy?:string}){
  const {tx}=useLanguage()
  const uid=useId(),listId=uid+'-list'
  const [open,setOpen]=useState(false)
  const [query,setQuery]=useState('')
  const [active,setActive]=useState(0)
  const root=useRef<HTMLDivElement>(null)
  const items=options.map(option=>typeof option==='string'?{value:option,label:option}:option)
  const display=(label:string)=>{const day=label.match(/^Day (\d+) · (.*)$/);return day?tx('Day {day}').replace('{day}',day[1])+' · '+day[2]:tx(label)}
  const selected=items.find(option=>option.value===value)
  const matches=items.filter(option=>display(option.label).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())||option.value.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).slice(0,50)
  const choose=(next:string)=>{onChange(next);setOpen(false);setQuery('');setActive(0)}
  return <div className="record-lookup" ref={root} onBlur={event=>{if(!root.current?.contains(event.relatedTarget)){setOpen(false);setQuery('')}}}>
    <input type="hidden" name={name} value={value}/>
    <input id={id} role="combobox" aria-label={tx(label)} aria-expanded={open} aria-controls={listId} aria-autocomplete="list" aria-activedescendant={open&&matches[active]?uid+'-'+active:undefined} aria-invalid={invalid} aria-describedby={describedBy} autoComplete="off" disabled={disabled} required={required} value={open?query:display(selected?.label??'')} placeholder={tx('Type to search…')} onFocus={()=>{setOpen(true);setQuery('');setActive(0)}} onChange={event=>{setQuery(event.target.value);setOpen(true);setActive(0);if(value)onChange('')}} onKeyDown={event=>{
      if(event.key==='Escape'&&open){event.preventDefault();event.stopPropagation();setOpen(false);return}
      if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();setOpen(true);setActive(index=>Math.max(0,Math.min(matches.length-1,index+(event.key==='ArrowDown'?1:-1))))}
      if(event.key==='Enter'&&open){event.preventDefault();if(matches[active])choose(matches[active].value)}
    }}/>
    {open&&<div className="lookup-popover"><ul id={listId} role="listbox" aria-label={tx(label)}>{matches.map((option,index)=><li key={option.value} id={uid+'-'+index} role="option" aria-selected={value===option.value} data-active={index===active} onMouseDown={event=>event.preventDefault()} onClick={()=>choose(option.value)}>{display(option.label)}</li>)}</ul>{!matches.length&&<p role="status">{tx('No matching records')}</p>}{matches.length===50&&<p>{tx('Type to narrow the results.')}</p>}</div>}
  </div>
}
