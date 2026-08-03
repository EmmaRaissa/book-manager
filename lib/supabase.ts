import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    "Configuration Supabase manquante. Copiez .env.example vers .env.local puis ajoutez vos valeurs."
  );
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey);
