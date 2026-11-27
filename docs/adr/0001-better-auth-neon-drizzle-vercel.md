# Better Auth, Postgres on Neon, Drizzle, deployed on Vercel

Hosts sign in with Google or email and password through Better Auth, which keeps users and sessions in our own Postgres database on Neon. We use Drizzle to access the database and deploy on Vercel. We picked a self-hosted auth library over a hosted service like Clerk so host data stays in one database with no per-user fees. We skipped phone OTP because every SMS in Bangladesh costs money.
