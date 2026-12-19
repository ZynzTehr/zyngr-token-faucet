# ZYNGR Token Faucet

Motoko token canister (`ZYNGR`, total supply `1,000,000,000`) and React frontend
built on the Internet Computer (DFINITY `dfx 0.8.4`), without Internet Identity.

## Live Preview

Static frontend preview (GitHub Pages):
[ZYNGR Token Faucet](https://zynztehr.github.io/zyngr-token-faucet/)

GitHub Pages serves the built UI only; there is no live Motoko canister behind
it, so faucet, balance, and transfer requests return offline errors there.

![ZYNGR Token Faucet preview](screenshot.png)

## Local Setup

1. Install Node.js and `dfx` (`0.8.4` matches `dfx.json`).
2. Copy `.env.example` to `.env` and set your own `OWNER_PRINCIPAL` (`.env` is
   gitignored):

   ```sh
   cp .env.example .env
   ```

3. Install dependencies:

   ```sh
   npm ci --legacy-peer-deps
   ```

   `--legacy-peer-deps` is currently required because `@dfinity/agent` and
   `@dfinity/principal` are pinned at `0.10.3` while `@dfinity/auth-client`,
   `@dfinity/authentication`, and `@dfinity/identity` resolved to `0.10.4`.

4. Build the frontend:

   ```sh
   npm run build
   ```

   When `.dfx/` exists, `prebuild` syncs Candid declarations from `.dfx/` into
   `src/declarations/`. On a fresh clone without `.dfx/`, it keeps the
   checked-in `src/declarations/`.

5. Run locally with a replica (requires `dfx`):

   ```sh
   dfx start --background
   dfx deploy
   npm start
   ```

## Check Your Balance

1. Find out your principal id:

   ```sh
   dfx identity get-principal
   ```

2. Save it in `.env` as `OWNER_PRINCIPAL` (never commit `.env`), or load it into
   your shell:

   ```sh
   source .env
   OWNER_PUBLIC_KEY="principal \"${OWNER_PRINCIPAL}\""
   ```

   *(Or directly from `dfx`:
   `OWNER_PUBLIC_KEY="principal \"$( dfx identity get-principal )\""`.)*

3. Check that it worked:

   ```sh
   echo "$OWNER_PUBLIC_KEY"
   ```

4. Check the owner's balance:

   ```sh
   dfx canister call token balanceOf "( $OWNER_PUBLIC_KEY )"
   ```

## Charge the Canister

The faucet pays out via a self-call to `transfer`, so the `token` canister needs
its own token balance before `payOut()` can fund users.

1. Check canister ID:

   ```sh
   dfx canister id token
   ```

2. Save canister ID into a command line variable:

   ```sh
   CANISTER_PUBLIC_KEY="principal \"$( dfx canister id token )\""
   ```

3. Check that it worked:

   ```sh
   echo "$CANISTER_PUBLIC_KEY"
   ```

4. Transfer half a billion tokens to the canister Principal ID:

   ```sh
   dfx canister call token transfer "($CANISTER_PUBLIC_KEY, 500_000_000)"
   ```

## Deploy to the Live IC Network

Deploying to `--network ic` consumes cycles (real cost). Only run this when you
intentionally want to fund and deploy live canisters.

1. Create and deploy canisters:

   ```sh
   dfx deploy --network ic
   ```

2. Check and store the live canister ID:

   ```sh
   dfx canister --network ic id token
   LIVE_CANISTER_KEY="principal \"$( dfx canister --network ic id token )\""
   echo "$LIVE_CANISTER_KEY"
   ```

3. Transfer some tokens to the live canister:

   ```sh
   dfx canister --network ic call token transfer \
     "($LIVE_CANISTER_KEY, 50000000)"
   ```

4. Get the live frontend canister ID:

   ```sh
   dfx canister --network ic id token_assets
   ```

5. Open `https://<token_assets_canister_id>.raw.ic0.app`.

## Known Limitations

- **No Internet Identity**: Every browser visitor calls the canister as the
  anonymous principal (`2vxsx-fae`), so once one visitor claims from the faucet,
  everyone gets `"You already claimed tokens"`.
- **Hardcoded canister owner**: `src/token/main.mo` still hardcodes the initial
  `owner` principal because changing it to an init parameter requires
  `dfx`/`moc` to recompile and regenerate `src/declarations/`.
- **Canister `payOut()` concurrency**: `payOut()` checks
  `balances.get(msg.caller) == null` before
  `await transfer(msg.caller, amount)`, so simultaneous requests from the same
  caller can race across the async boundary.
- **CI scope**: GitHub Actions runs frontend webpack builds only (`dfx`/`moc`
  are not installed in CI).
