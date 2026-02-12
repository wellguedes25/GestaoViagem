import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://lkeujgrondgflhgitejm.supabase.co'
const supabaseAnonKey = 'sb_publishable_9ZZdvKiGw29hCEJrGLLKtg_dMV8LAku'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
