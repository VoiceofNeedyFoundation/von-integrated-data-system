import type {Page} from './metrics.ts'
import type {DataSourceMode} from './data-source/types.ts'

export const ASSESSMENT_ENABLED = false

export function isPageEnabled(page:Page,mode:DataSourceMode='demo'){
  return mode==='supabase'?page==='Mobilisation':page!=='Assessment'||ASSESSMENT_ENABLED
}

export function landingPage(mode:DataSourceMode='demo'):Page{
  return mode==='supabase'?'Mobilisation':'Overview'
}

export function resolvePage(page:Page,mode:DataSourceMode='demo'):Page{
  return isPageEnabled(page,mode)?page:landingPage(mode)
}
