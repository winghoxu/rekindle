// These services are not bound on every install; their callers handle an absent binding.
export interface OptionalBindings {
  LIVE_LINE?: DurableObjectNamespace;
  MEMORY_BUCKET?: R2Bucket;
}
