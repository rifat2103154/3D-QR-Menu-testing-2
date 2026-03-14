import { createClient } from '@supabase/supabase-js';

// ==========================================
// SUPABASE CONFIGURATION
// ==========================================
// Replace the URL and Key below with your own 
// from your Supabase project settings (Project Settings -> API).

const SUPABASE_URL = "https://olwsgpkabsnslvlfqmof.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_5lPCdnAB73Hl0P7j7kwQtA_X9AHjLca";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY);
