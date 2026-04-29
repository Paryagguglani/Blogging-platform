import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    "https://jhqihdzfrlvnjruddahw.supabase.co",
    "jhqihdzfrlvnjruddahw"
  )
}
