import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const missingEnvVars = [
  !supabaseUrl ? "NEXT_PUBLIC_SUPABASE_URL" : null,
  !supabaseAnonKey ? "NEXT_PUBLIC_SUPABASE_ANON_KEY" : null,
].filter(Boolean);

if (missingEnvVars.length > 0) {
  throw new Error(
    `Missing Supabase environment variable(s): ${missingEnvVars.join(
      ", ",
    )}. Add them to .env.local before using the Supabase client.`,
  );
}

export const supabase = createClient(
  supabaseUrl as string,
  supabaseAnonKey as string,
);
