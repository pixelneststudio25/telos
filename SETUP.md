# Telos
Static site, no build step. Deploy the folder to Vercel (telos-io.vercel.app). Push backend: see supabase/setup.sql (replace CHANGE_ME with CRON_SECRET) and supabase/send-push/index.ts. Header is now x-telos-secret, so redeploy the function and rerun setup.sql.
