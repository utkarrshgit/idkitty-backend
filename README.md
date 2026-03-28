# IDKitty Backend

The server behind IDKitty. Handles identity registration, challenge generation, and signature verification. No passwords stored — ever.

Built at **HackOlympus** by [@swaayyam](https://x.com/swaayyam) & [@uutkarrsh](https://x.com/uutkarrsh).

---

## What it does

- Registers a DID (decentralized identity) and anchors it on the Polygon blockchain
- Issues a one-time challenge when someone wants to log in
- Verifies that the challenge was signed with the right private key
- Issues a JWT if verification passes

That's it. No password column. No password reset flow. No secrets to leak.

---

## Stack

| Layer | Tech |
|---|---|
| Runtime | Node.js |
| Framework | Express |
| Database | MongoDB (Mongoose) |
| Blockchain | Polygon Amoy testnet |
| Web3 | ethers.js |
| Auth | JWT |

---

## API

### Identity

| Method | Endpoint | What it does |
|---|---|---|
| `POST` | `/api/identity/register` | Register a new DID + public key |
| `GET` | `/api/identity/:did` | Look up an identity by DID |

### Auth

| Method | Endpoint | What it does |
|---|---|---|
| `GET` | `/api/auth/challenge/:did` | Get a one-time challenge to sign |
| `POST` | `/api/auth/verify` | Submit signed challenge, get a JWT back |

---

## Running locally

```bash
git clone https://github.com/utkarrshgit/idkitty-backend.git
cd idkitty-backend
npm install
```

Copy the example env file and fill it in:

```bash
cp .env.example .env
```

```bash
npm run dev
```

Runs at `http://localhost:5001`

---

## Environment variables

| Variable | What it's for |
|---|---|
| `PORT` | Port to run the server on (default `5001`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs — make it random and long |
| `POLYGON_RPC_URL` | RPC endpoint for Polygon Amoy |
| `PRIVATE_KEY` | Wallet private key used to interact with the contract |
| `CONTRACT_ADDRESS` | Address of the deployed DID registry contract |
| `CORS_ORIGIN` | Frontend URL allowed to call this API |

---

## Frontend

→ [swayam-mishra/IDKitty-web](https://github.com/swayam-mishra/IDKitty-web)
