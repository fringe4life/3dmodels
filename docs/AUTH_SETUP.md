# Better Auth Setup Guide

## What's Been Configured

✅ **Better Auth with Drizzle ORM** - Fully integrated with your existing database
✅ **Database Tables** - All Better Auth tables have been created and migrated
✅ **API Routes** - Better Auth API endpoints are set up at `/api/auth/[...all]`
✅ **Middleware** - Route protection is configured via `src/proxy.ts`
✅ **Session Management** - Cookie caching enabled for improved performance
✅ **UI Components** - Sign-in/sign-up pages and authentication buttons
✅ **Like Button Integration** - Model likes require authentication
✅ **Email/Password Auth** - Enabled with auto sign-in
✅ **GitHub OAuth** - Configured for social authentication

## Environment Variables

All environment variables are validated using Valibot in `src/utils/env.ts`. Create a `.env` file in your project root with these variables:

```bash
# Site Configuration
NEXT_PUBLIC_SITE_URL="http://localhost:3000"  # or your production URL

# Better Auth
BETTER_AUTH_SECRET="your-secret-key-here-change-this-in-production"

# GitHub OAuth
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# Turso (libSQL)
TURSO_DATABASE_URL="libsql://your-db.turso.io"
TURSO_DATABASE_AUTH="your-turso-auth-token"

# Legacy Neon URL (kept in .env.schema; unused by app)
DATABASE_URL="your-neon-database-connection-string"
```

**Note**: The client-side auth client uses `NEXT_PUBLIC_SITE_URL` for `baseURL`. Auth tables: `bun run auth:generate` (writes `src/db/schema/auth.ts` from `src/lib/auth.cli.config.ts`), then `bun run db:generate` / `db:migrate`. Runtime auth (secrets, OAuth, cookies) lives in `src/lib/auth/index.ts` (`server-only`).

## How to Get GitHub OAuth Credentials

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in the application details:
   - **Application name**: Your app name
   - **Homepage URL**: `http://localhost:3000` (or your production URL)
   - **Authorization callback URL**: `http://localhost:3000/api/auth/callback/github` (or your production URL)
4. Click "Register application"
5. Copy the **Client ID** and generate a **Client Secret**
6. Add them to your `.env` file

## Features Available

### Authentication

- **Email/Password** - Users can sign up and sign in with email and password
- **GitHub OAuth** - Users can sign in with their GitHub account
- **Session Management** - Automatic session handling with cookie caching (5-minute cache)
- **Route Protection** - Protect routes that require authentication via middleware

### Like Functionality

- **Authentication Required** - Users must be signed in to like models
- **User Feedback** - Clear indication of authentication status and like state

### UI Integration

- **Navbar** - Shows user avatar (GitHub image if available), name/email, and sign-in/out buttons
- **Model Cards** - Like buttons require authentication
- **Sign-in/Sign-up Pages** - Clean, professional authentication interface

## Schema, adapter and mounting

- Better Auth 1.7 with email/password and GitHub OAuth, cookie caching on (5-minute session cache).
- Tables live in `src/db/schema/auth.ts` and are **generated**: `bun run auth:generate` writes them from `src/lib/auth.cli.config.ts` (CLI config, no secrets), then `db:generate` / `db:migrate` apply them.
- The Drizzle adapter uses `@better-auth/drizzle-adapter/relations-v2` with `advanced.database.joins` and `provider: "sqlite"` — `src/lib/auth/index.ts` at runtime, `src/lib/auth.cli.config.ts` for generate.
- `account.issuer` is dropped in the Better Auth 1.7 migration `src/db/migrations/20260911114623_better_auth_1_7_3_drop_issuer/`.
- Mounted on ElysiaJS at `src/app/api/[[...slugs]]/route.ts` with `basePath` `/api/auth`; the OpenAPI spec comes from `better-auth-openapi.ts`.
- Runtime auth (secrets, OAuth, cookies) is `server-only` in `src/lib/auth/index.ts`; the session kernel (`getUser`, types, `HasAuth`, sign-out) sits beside it.

| Table          | Holds                                  |
| -------------- | -------------------------------------- |
| `user`         | accounts with email/password and OAuth |
| `account`      | provider accounts (GitHub)             |
| `session`      | sessions, cookie cached                |
| `verification` | email verification tokens              |

## Adding More Providers

To add more authentication providers (Google, Discord, etc.):

1. Add the provider configuration to `src/lib/auth/index.ts`:

   ```typescript
   socialProviders: {
     github: { ... },
     google: {
       clientId: ENV.GOOGLE_CLIENT_ID,
       clientSecret: ENV.GOOGLE_CLIENT_SECRET,
     },
   }
   ```
2. Declare `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.schema` (`@type=string`), then fill them in `.env` and run `bun run env:typegen`.
3. Add an `images.remotePatterns` entry in `next.config.ts` for the provider's avatar host, so `next/image` can load `user.image` in the avatar.
4. Update the sign-in UI to include the new provider button.

## Environment variables

Varlock owns validation. `.env.schema` declares the names, types and validation, and typed server access is `import { ENV } from "varlock/env"` (types in `src/env.d.ts`). Client code uses `process.env.NEXT_PUBLIC_*` directly. See [VARLOCK.md](./VARLOCK.md).

## Next Steps

1. **Add Environment Variables** - Create `.env` with all required variables
2. **Test Authentication** - Try signing up/signing in with email/password and GitHub
3. **Customize UI** - Adjust the sign-in/sign-up pages and authentication UI to match your design
4. **Add More Providers** - Consider adding Google, Discord, or other providers
5. **Configure Production** - Update environment variables for production deployment

## Security Notes

- `BETTER_AUTH_SECRET` must be a strong random string in production (`openssl rand -base64 32`).
- Use HTTPS in production.
- Keep `GITHUB_CLIENT_SECRET` and `BETTER_AUTH_SECRET` out of version control. `.env` is gitignored; `.env.schema` is the committed declaration and holds no values.
- Consider rate limiting for the auth endpoints.

## Regenerating the auth schema

`src/db/schema/auth.ts` is generated: `bun run auth:generate` writes it from `src/lib/auth.cli.config.ts`. Change the CLI config and regenerate rather than editing the schema by hand, then `db:generate` / `db:migrate`.
