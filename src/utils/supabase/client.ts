import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    "https://jhqihdzfrlvnjruddahw.supabase.co",
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpocWloZHpmcmx2bmpydWRkYWh3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczOTczOTUsImV4cCI6MjA5Mjk3MzM5NX0.l8pk1qRs7Cetoid0T6Xls-onFx_PZd7-r_9GLJeU8tc"
  )
}
