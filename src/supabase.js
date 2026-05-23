import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if credentials are local and valid
export const isSupabaseConfigured = 
  !!supabaseUrl && 
  !!supabaseAnonKey && 
  supabaseUrl !== 'https://your-project-id.supabase.co' &&
  !supabaseUrl.includes('your-project-id');

// Graceful initializer
export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

if (!isSupabaseConfigured) {
  console.warn(
    "🔔 Supabase Credentials Missing: Operating in high-fidelity Graceful Fallback Mode (offline mock memory). " +
    "To enable permanent cloud persistence, plug your API credentials into .env.local!"
  );
}

// Session Identity Helper (solves anonymous user persistent sessions without requiring login)
export function getUserSessionId() {
  const SESSION_KEY = 'faithguide_user_session_id';
  let sessionId = localStorage.getItem(SESSION_KEY);
  
  if (!sessionId) {
    // Generate a RFC4122 v4 UUID helper
    sessionId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
    localStorage.setItem(SESSION_KEY, sessionId);
  }
  
  return sessionId;
}
