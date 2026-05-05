import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL     || 'https://placeholder.supabase.co'
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder'

export const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
})

export async function findProfile(name: string) {
  const { data, error } = await supabase
    .from('profiles').select('*')
    .eq('name_lower', name.trim().toLowerCase())
    .maybeSingle()
  if (error) throw error
  return data
}

export async function createProfile(name: string) {
  const { data, error } = await supabase
    .from('profiles')
    .insert({ name: name.trim(), name_lower: name.trim().toLowerCase() })
    .select().single()
  if (error) throw error
  return data
}

export async function verifyProfile(id: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('profiles').select('id').eq('id', id).maybeSingle()
  if (error) return false
  return !!data
}

export async function upsertTimesheets(records: object[]) {
  const { error } = await supabase
    .from('timesheets')
    .upsert(records, { onConflict: 'user_id,date' })
  if (error) throw error
}

export async function fetchTimesheets(userId: string) {
  const { data, error } = await supabase
    .from('timesheets').select('*')
    .eq('user_id', userId).order('date')
  if (error) throw error
  return data || []
}

export async function deleteTimesheet(id: string) {
  const { error } = await supabase.from('timesheets').delete().eq('id', id)
  if (error) throw error
}
