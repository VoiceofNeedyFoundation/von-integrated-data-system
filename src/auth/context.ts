import {createContext,useContext} from 'react'
import type {User} from '@supabase/supabase-js'
import type {Language} from '../i18n'

export type AuthIdentity={
  user:User
  language:Language
  setLanguage:(language:Language)=>void
  signOut:()=>Promise<void>
}

export const AuthContext=createContext<AuthIdentity|null>(null)
export const useAuth=()=>useContext(AuthContext)
