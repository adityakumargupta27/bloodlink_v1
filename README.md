# BloodLink

BloodLink connects donors and seekers through blood requests, donor search, donation history and blood drives. The desktop website runs an Express API backed by MongoDB. Its optional Web3 pledge uses an Ethereum-compatible wallet to sign and download a personal commitment. The original mobile app uses Expo and Supabase.

## Run the full website on a laptop

Install Node.js 24 and run these commands from the repository root:

```sh
npm ci
npm run laptop
```

Open **http://127.0.0.1:47832**, choose **Open community**, and register as a donor or seeker. Sign in with the account to use the community screens. Set PORT to change the listening port.

For Atlas, copy `.env.example` to `.env` and set the server-side MongoDB URI. Grant the database user read/write access to the BloodLink database and allow the laptop's IP in Atlas. Without a URI, the laptop launcher starts a loopback-only MongoDB and persists its files in `.local-mongo/`. The first local database launch requires internet access to download the MongoDB binary. Restart with the same database settings to retain accounts and requests.

Account registration supports donor and seeker roles. An authorized database administrator can enable camp management for a trusted existing account by updating its role to `admin` in the users collection.

## Web3 pledge

Open the site on localhost or HTTPS with a browser wallet. Choose **Connect wallet**, then **Sign donor pledge**. BloodLink verifies the signature locally and offers a JSON download containing the wallet address, signed message and signature. The message includes the site origin, timestamp and a random nonce. No transaction, gas payment or health details are required. To independently check the file with ethers v6, compare `verifyMessage(pledge.message, pledge.signature)` to `pledge.address`.

## Tests

Run `npm test` for integration tests against a temporary MongoDB instance. The suite covers accounts, authorization, profile changes, donor search, requests, camp registration, donation history and logout. Run `npx tsc --noEmit --incremental false` for the TypeScript check.

## Deploy on Vercel

Import the repository or deploy with the Vercel CLI. The committed configuration exports the frontend to dist and routes /api requests to a Node.js function. Add MONGODB_URI as a sensitive production environment variable. MONGODB_DB defaults to bloodlink. Allow your deployment's outbound traffic in Atlas. Redeploy after changing environment variables.

## Mobile app

For the original native client, configure SUPABASE_URL and SUPABASE_ANON_KEY locally and apply supabase.sql in your Supabase project. Run the Android or iOS npm script to open Expo. The native Supabase and web MongoDB installations use separate data stores.
