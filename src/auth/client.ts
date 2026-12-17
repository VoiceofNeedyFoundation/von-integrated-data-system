import {createClient} from '@supabase/supabase-js'
import type {SupabaseClient} from '@supabase/supabase-js'

let client:SupabaseClient|undefined

export function getSupabaseClient():SupabaseClient{
  if(client)return client
  const url=import.meta.env.VITE_SUPABASE_URL
  const key=import.meta.env.VITE_SUPABASE_ANON_KEY
  if(!url||!key)throw Error('Supabase sign-in is not configured.')
  try{
    client=createClient(url,key,{auth:{detectSessionInUrl:false}})
    return client
  }catch{
    throw Error('Supabase sign-in is not configured.')
  }
}
