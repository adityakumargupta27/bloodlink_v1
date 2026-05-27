import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://rsngnpcrugxywwnpxnuf.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJzbmducGNydWd4eXd3bnB4bnVmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4ODk1ODgsImV4cCI6MjA5NTQ2NTU4OH0.Eqi_KlakI9bVaLx_3ApFUwuFZd4N44l0a5GWP6GsTB8'

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
)