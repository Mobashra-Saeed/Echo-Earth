import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://zozudljzakzhqjqseitk.supabase.co";
const SUPABASE_KEY = "sb_publishable_hLvSbeu3rrQqVZbPbB4-ww_rOftOZCJ";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);