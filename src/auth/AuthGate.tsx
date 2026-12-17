import {useEffect,useState} from 'react'
import type {ReactNode} from 'react'
import type {Session} from '@supabase/supabase-js'
import {sourceMode} from '../data-source'
import {LanguageProvider,translate} from '../i18n'
import type {Language} from '../i18n'
import {getSupabaseClient} from './client'
import {AuthContext} from './context'
import {SignIn} from './SignIn'

function SupabaseAuthGate({children,brand}:{children:ReactNode;brand:ReactNode}){
  const [language,setLanguage]=useState<Language>('en')
  const tx=(value:string)=>translate(value,language)
  const [connection]=useState(()=>{
    try{return {client:getSupabaseClient()}}
    catch{return {client:null}}
  })
  const client=connection.client
  const [session,setSession]=useState<Session|null>(null)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  useEffect(()=>{document.documentElement.lang=language},[language])
  useEffect(()=>{
    if(!client)return
    let active=true
    let notified=false
    const {data:{subscription}}=client.auth.onAuthStateChange((_event,next)=>{
      notified=true
      if(active){setSession(next);setLoading(false);setError('')}
    })
    void client.auth.getSession().then(({data,error})=>{
      if(!active||notified)return
      if(error){setError('Unable to restore your session. Sign in again.');setSession(null)}
      else setSession(data.session)
      setLoading(false)
    }).catch(()=>{
      if(active&&!notified){setError('Unable to restore your session. Sign in again.');setLoading(false)}
    })
    return()=>{active=false;subscription.unsubscribe()}
  },[client])
  const signOut=async()=>{
    if(!client)return
    try{
      const {error}=await client.auth.signOut({scope:'local'})
      if(error)throw error
      setSession(null)
    }catch{
      throw Error('Unable to sign out. Try again.')
    }
  }
  return <LanguageProvider value={{language,tx}}>
    {!session&&<div className="auth-language language-toggle" role="group" aria-label={tx('Language')}>
      <button aria-pressed={language==='en'} onClick={()=>setLanguage('en')}>{tx('EN')}</button><button aria-pressed={language==='kn'} onClick={()=>setLanguage('kn')}>{tx('ಕನ್ನಡ')}</button>
    </div>}
    {!client?<div className="loading-page auth-page">{brand}<p className="inline-error" role="alert">{tx('Supabase sign-in is not configured.')}</p></div>
      :loading?<div className="loading-page" role="status">{brand}<span className="spinner"/>{tx('Checking your session…')}</div>
      :session?<AuthContext.Provider key={session.user.id} value={{user:session.user,language,setLanguage,signOut}}>{children}</AuthContext.Provider>
      :<SignIn client={client} brand={brand} initialError={error}/>}
  </LanguageProvider>
}

export function AuthGate({children,brand}:{children:ReactNode;brand:ReactNode}){
  return sourceMode==='demo'?<>{children}</>:<SupabaseAuthGate brand={brand}>{children}</SupabaseAuthGate>
}
