import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://akypqdrdsmromoncrhvz.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFreXBxZHJkc21yb21vbmNyaHZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYxNTQ2NDUsImV4cCI6MjA5MTczMDY0NX0.JUiEeYJj5hbs6G-XxGg39UEH59vQS4rkP2mztWBib6A';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
