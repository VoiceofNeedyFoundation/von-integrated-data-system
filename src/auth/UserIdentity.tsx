import {useRef,useState} from 'react'
import {useLanguage} from '../i18n'
import {useAuth} from './context'

const roles=['Administrator','Mobilizer','Trainer','Placement Coordinator','Leadership']

export function UserIdentity(){
  const auth=useAuth()
  const {tx}=useLanguage()
  const [pending,setPending]=useState(false)
  const [error,setError]=useState(false)
  const saving=useRef(false)
  if(!auth)return null
  const name=[auth.user.user_metadata.full_name,auth.user.user_metadata.name,auth.user.email]
    .find(value=>typeof value==='string'&&value.trim())||tx('Signed-in user')
  const role=roles.includes(auth.user.app_metadata.role)?auth.user.app_metadata.role:'Role not assigned'
  const signOut=async()=>{
    if(saving.current)return
    saving.current=true;setPending(true);setError(false)
    try{await auth.signOut()}catch{setError(true)}
    finally{saving.current=false;setPending(false)}
  }
  return <div className="connected-identity">
    <span className="connected-identity-text"><strong title={name}>{name}</strong><small>{tx(role)}</small></span>
    <button type="button" className="button secondary" onClick={signOut} disabled={pending}>{tx(pending?'Signing out…':'Sign out')}</button>
    {error&&<p className="inline-error identity-error" role="alert">{tx('Unable to sign out. Try again.')}</p>}
  </div>
}
