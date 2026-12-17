import {useRef,useState} from 'react'
import type {FormEvent,ReactNode} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {useLanguage} from '../i18n'

export function SignIn({client,brand,initialError}:{client:SupabaseClient;brand:ReactNode;initialError:string}){
  const {tx}=useLanguage()
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [error,setError]=useState('')
  const [pending,setPending]=useState(false)
  const saving=useRef(false)
  const submit=async(event:FormEvent)=>{
    event.preventDefault()
    if(saving.current)return
    saving.current=true
    setPending(true)
    setError('')
    try{
      const {error}=await client.auth.signInWithPassword({email:email.trim(),password})
      if(error)throw error
    }catch{
      setError('Unable to sign in. Check your email and password and try again.')
    }finally{
      saving.current=false
      setPending(false)
    }
  }
  return <div className="loading-page auth-page">
    {brand}
    <section className="panel auth-panel" aria-labelledby="sign-in-title">
      <h1 id="sign-in-title">{tx('Sign in to Livelihood IDS')}</h1>
      <p>{tx('Invite-only access. Use the account provided by Voice of Needy.')}</p>
      <form className="action-form" onSubmit={submit} aria-busy={pending}>
        <div className="form-field"><label htmlFor="sign-in-email">{tx('Email address')}</label><input id="sign-in-email" type="email" autoComplete="username" required value={email} onChange={event=>setEmail(event.target.value)} disabled={pending}/></div>
        <div className="form-field"><label htmlFor="sign-in-password">{tx('Password')}</label><input id="sign-in-password" type="password" autoComplete="current-password" required value={password} onChange={event=>setPassword(event.target.value)} disabled={pending}/></div>
        {(error||initialError)&&<p className="inline-error" role="alert">{tx(error||initialError)}</p>}
        <button className="button primary" type="submit" disabled={pending}>{tx(pending?'Signing in…':'Sign in')}</button>
      </form>
    </section>
  </div>
}
