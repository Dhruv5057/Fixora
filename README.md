# Fixora

Customers submit home-service requests without signing in. Active staff search and filter requests, assign providers and review the activity history.

# Live Deployment & Demo

- **Live Application:** [Fixora](https://fixora-sigma-navy.vercel.app)
- **Demo Video:** [Watch the walkthrough](https://drive.google.com/file/d/14blP8BxdUN8DQuRIA2KAdv7CAbBToDdw/view?usp=drive_link)

## Local setup

Use Node.js 22.18 or newer in the Node 22 line, npm and a fresh Supabase project. Run these commands from the repository root.

```sh
npm ci
```

Create `.env.local` beside `package.json` with the project's URL and publishable key. Keep the file out of Git.

```dotenv
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

### Database

In the Supabase SQL Editor, run each file once in this order on the fresh project.

1. [Tables and indexes](supabase/migrations/001_initial_schema.sql)
2. [Status validation and history triggers](supabase/migrations/002_triggers.sql)
3. [Provider assignment function](supabase/migrations/003_assignment_function.sql)
4. [Permissions and row-level security](supabase/migrations/004_rls_policies.sql)
5. [Sample providers and requests](supabase/seed.sql)

### Staff access

A project administrator creates a user under Supabase Authentication → Users. Use a confirmed email and password. Copy the user's UID and replace both sample values below before running the statement in the SQL Editor.

```sql
INSERT INTO public.staff (id, name, is_active)
VALUES ('<auth-user-uuid>'::uuid, 'Demo Operator', true);
```

The name shown in the console comes from the staff profile. A Supabase login alone does not grant console access.

### Run and verify

```sh
npm run dev
```

Open [the home page](http://localhost:3000), submit a request and copy the ID. [Sign in](http://localhost:3000/login), search for the ID in [the dashboard](http://localhost:3000/dashboard) and assign a provider. Advance the request through **New → Contacted → Matched → Closed**. Check the timeline after each step. Closing locks the request. Sign out and verify that opening the dashboard redirects to login.

```sh
npm test
npm run lint
npm run build
```

The database test runs migrations and seed data in an isolated PGlite instance. It covers access rules, reassignment history, invalid transitions and closure.

## Architecture and permissions

The Next.js App Router serves the React interface and TypeScript API routes. The form uses React Hook Form and Zod. Supabase provides authentication and PostgreSQL storage.

- `POST /api/requests` validates input and returns a request ID. Anonymous users have insert access to selected request columns only.
- `POST /api/login` checks credentials and active staff membership. The server stores the access token in an HTTP-only cookie. `POST /api/logout` clears the cookie and requests sign-out.
- `GET /api/staff` returns a filtered page or request detail. `PATCH /api/staff` changes status or assigns a provider. Both require an active staff session.
- Database grants and row-level security restrict reads and updates. Staff can update the status column. The assignment function checks staff identity and provider eligibility before writing assignment history.

## Known limitations and future work

Staff accounts are provisioned manually. All active staff share the same permissions. Admin-only invitations and role-based access control were deferred due to time constraints. Expired sessions require a fresh login.

Use `localhost` consistently during local testing. Requests through `127.0.0.1` returned an origin mismatch in a local production-build check.

The five optional goals remain open. They cover status counts, duplicate warnings, provider ranking, abuse prevention and CSV export or an agenda. See [engineering decisions and proposed improvements](DECISIONS.md#optional-features-deferred) for scope and trade-offs.
