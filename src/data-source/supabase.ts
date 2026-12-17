import type {Store} from '../data.ts'
import type {DataSource} from './types.ts'

// Step (d) provides the authenticated shell. Database reads and writes are
// added in step (e). Keep this mode isolated from demo/browser records.
const emptyStore=():Store=>({people:[],batches:[],employers:[],placementAttempts:[],threshold:12})

export const supabaseDataSource:DataSource={
  readRegister:()=>({}),
  initialStore:emptyStore,
  load:async()=>({store:emptyStore(),register:{},revision:0}),
  saveCandidate:async()=>{throw Error('Connected data is not available yet.')},
  saveWorkflow:async()=>{throw Error('Connected data is not available yet.')},
  loadSavedDetails:async()=>undefined,
  pageEntries:async()=>[],
}
