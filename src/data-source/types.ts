import type {Store} from '../data.ts'
import type {Command,RegisterState,saveRegister} from '../mobilisation-register.ts'
import type {loadSavedDetails,pageEntries,saveWorkflow} from '../workflow-register.ts'

export type DataSourceMode='demo'|'supabase'

export interface DataSource {
  readRegister():RegisterState
  initialStore(register:RegisterState):Store
  load(store:Store):Promise<{store:Store;register:RegisterState;revision:number}>
  saveCandidate(store:Store,register:RegisterState,command:Command,revision:number):ReturnType<typeof saveRegister>
  saveWorkflow:typeof saveWorkflow
  loadSavedDetails:typeof loadSavedDetails
  pageEntries:typeof pageEntries
}
