import {demoDataSource} from './demo.ts'
import {supabaseDataSource} from './supabase.ts'
import type {DataSource,DataSourceMode} from './types.ts'

export function selectDataSource(name='demo'):DataSource{
  if(name==='demo')return demoDataSource
  if(name==='supabase')return supabaseDataSource
  throw Error('Unsupported VITE_DATA_SOURCE. Choose demo or supabase.')
}

export const dataSource=selectDataSource(import.meta.env?.VITE_DATA_SOURCE)
export const sourceMode:DataSourceMode=dataSource===supabaseDataSource?'supabase':'demo'
