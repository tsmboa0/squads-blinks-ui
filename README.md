# squads-blinks-ui

OSS Next.js host for **Squads Protocol v4** human vote / execute.

ZeroClaw (or any agent) **Initiates** proposals on-chain. This app never holds keys and never notifies the agent. It only:

1. Renders a Dialect **Blink** for Approve / Reject / Execute
2. Serves a **Solana Pay** transaction-request for Execute-only QR scans
3. Generates **QR PNGs** for Telegram delivery

Default public deploy: `https://squads-blinks.vercel.app`  
Self-host for privacy (bring your own RPC).

## Identity

Every surface is keyed by:

| Param | Meaning |
|-------|---------|
| `proposal` | Proposal PDA |
| `transaction` | Vault transaction PDA |

## Surfaces

| Route | Role |
|-------|------|
| `/vote?proposal=&transaction=` | Dialect Blink page (wallet in-app browser) |
| `/api/actions/vote` | Solana Actions GET/POST behind the Blink |
| `/api/pay/execute` | Solana Pay tx-request (execute only) |
| `/api/qr?kind=vote\|execute&proposal=&transaction=` | PNG for Telegram |
| `/actions.json` | Actions unfurl map |

## Telegram delivery contract (agent)

After Initiate succeeds, send **one** Telegram message:

1. **Photo** — `GET {base}/api/qr?kind=vote&proposal=…&transaction=…`  
   Payload is a **Phantom browse** HTTPS universal link to `/vote` (Approve **and** Reject in the Blink).
2. **Buttons** (plain `https://` only — Telegram requirement):
   - Phantom: `https://phantom.app/ul/browse/<urlencoded vote url>?ref=<origin>`
   - Solflare: `https://solflare.com/ul/v1/browse/<urlencoded vote url>?ref=<origin>`

When the agent’s on-chain poll sees status **Approved**, send an execute message:

1. **Photo** — `GET {base}/api/qr?kind=execute&proposal=…&transaction=…`  
   Payload is `solana:https://…/api/pay/execute?proposal=…&transaction=…`
2. Optional: same wallet browse buttons again if the user prefers the Blink Execute button

The agent owns all status polling and follow-up chat. This UI does not callback ZeroClaw.

## Env

```bash
cp .env.example .env.local
```

| Variable | Default |
|----------|---------|
| `NEXT_PUBLIC_RPC_URL` | `https://api.devnet.solana.com` |
| `NEXT_PUBLIC_CLUSTER` | `devnet` |
| `NEXT_PUBLIC_SITE_URL` | request origin / Vercel URL |

Squads program id (mainnet + devnet): `SQDS4ep65T869zMMBKyuUq6aD6EgTu8psMjkvj52pCf`

## Develop

```bash
npm install
npm run dev
```

### Generate a real proposal (uses `squads-wasip2-codec`)

You do **not** need the ZeroClaw plugin. From the sibling codec repo:

```bash
# fund ~/.config/solana/id.json on devnet first
cd ../squads-wasip2-codec
BLINKS_UI_ORIGIN=http://localhost:3000 \
  cargo run --manifest-path tools/devnet-initiate/Cargo.toml
```

Paste the printed `/vote?proposal=…&transaction=…` URL into the browser (or open
the vote QR). Connect the **same** keypair on **devnet**, then Approve → Execute.

See `squads-wasip2-codec/tools/devnet-initiate/README.md`.

## Dialect security (buttons disabled?)

Dialect’s Blink UI defaults to `securityLevel="only-trusted"`, which only enables
actions listed in the [dial.to registry](https://actions-registry.dial.to/all).
Localhost and new self-hosted domains are `unknown`, so buttons stay disabled.

This app sets `securityLevel="non-malicious"` on `/vote` so unknown (but not
flagged malicious) Action hosts work — including local dev and OSS self-host.
Production operators can still submit their domain to Dialect’s registry later
for wallet unfurls outside this page.

## Stack

- Next.js App Router
- `@dialectlabs/blinks` + `@solana/actions`
- Hand-ported Squads account decode + vote/execute ix builders (byte-compatible with [`squads-wasip2-codec`](https://github.com/tsmboa/squads-wasip2-codec))

## License

MIT
