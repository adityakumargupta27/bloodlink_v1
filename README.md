# Blood Donation App (Expo + Supabase)

Simple, college-friendly React Native app built with Expo, NativeWind, React Hook Form, and Supabase.

## 1. Install

```bash
npm install
# or
yarn
```

## 2. Configure Supabase

1. Create a free project at https://supabase.com
2. In the SQL Editor, run the contents of `supabase.sql`
3. In **Authentication → Providers → Email**, disable "Confirm email" for easier testing (optional)
4. Copy your Project URL and anon key

Create a `.env` file (copy from `.env.example`):

```
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

> Expo reads these via `app.json` -> `extra` (uses `process.env` at build time). When running with Expo Go, prefix the command, e.g.:
>
> ```bash
> SUPABASE_URL=... SUPABASE_ANON_KEY=... npx expo start
> ```

## 3. Run (Expo Go compatible)

```bash
npx expo start
```

Scan the QR with the **Expo Go** app on Android/iOS.

## Project structure

```
App.tsx
src/
  components/   reusable UI (Button, Input, Card)
  hooks/        useAuth context
  navigation/   stack + tabs
  screens/      Splash, Login, Register, Home, Requests, CreateRequest, Donors, Profile, EditProfile
  services/     Supabase data access (users, requests)
  supabase/     Supabase client
  types/        shared TypeScript types
  utils/        form validators
supabase.sql    DB schema + RLS policies
```

## Features

- Email/password auth with persistent session (AsyncStorage)
- Create + browse blood requests
- Browse registered donors
- Edit profile, logout
- React Hook Form validation
- NativeWind (Tailwind) styling

## Notes

- All native modules used are part of the Expo SDK 51 managed workflow → works in **Expo Go**.
- For production, enable email confirmation and tighten RLS as needed.
