
import { createClient } from '@supabase/supabase-js';

// Supabase Project Credentials
const SUPABASE_URL = 'https://nbrgaxaqrhukxdlywvxt.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5icmdheGFxcmh1a3hkbHl3dnh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMTA4MzMsImV4cCI6MjA4NDY4NjgzM30.lhCW70oGrbVlviTqinrY91UrGJ8akqu-yDhMh-ySVYo';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
