import {seedLegacy} from '../data.ts'
import {applyRegister,readRegister,saveRegister} from '../mobilisation-register.ts'
import {identityLedgerKey,identityLock,migrateCandidateLifecycle} from '../registration.ts'
import {applyWorkflowPatches,backupCandidateLifecycle,loadSavedDetails,loadWorkflow,pageEntries,saveWorkflow,verifyWorkflowRevision} from '../workflow-register.ts'
import type {DataSource} from './types.ts'

export const demoDataSource:DataSource={
  readRegister,
  initialStore:register=>applyRegister(seedLegacy(),register),
  load:store=>{
    const load=async()=>{
      const latestRegister=readRegister()
      const {patches,revision}=await loadWorkflow()
      if(!localStorage.getItem(identityLedgerKey))await backupCandidateLifecycle(latestRegister,patches)
      const ledger=JSON.parse(localStorage.getItem(identityLedgerKey)??'{}')
      const migrated=migrateCandidateLifecycle(applyWorkflowPatches(applyRegister(store,latestRegister),patches),ledger)
      localStorage.setItem(identityLedgerKey,JSON.stringify(migrated.ledger))
      return {store:migrated.store,register:latestRegister,revision}
    }
    return navigator.locks?navigator.locks.request(identityLock,load):load()
  },
  saveCandidate:(store,register,command,revision)=>saveRegister(store,register,command,()=>verifyWorkflowRevision(revision)),
  saveWorkflow,
  loadSavedDetails,
  pageEntries,
}
