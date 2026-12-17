import {demoDataSource} from './demo.ts'
import type {DataSource} from './types.ts'

export function selectDataSource(name='demo'):DataSource{
  if(name==='demo')return demoDataSource
  throw Error('Unsupported VITE_DATA_SOURCE. Only demo is available.')
}

export const dataSource=selectDataSource(import.meta.env?.VITE_DATA_SOURCE)
