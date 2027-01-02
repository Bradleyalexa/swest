// Membuat rahasia untuk Vercel. Jalankan di komputermu sendiri:
//   node scripts/generate-secrets.mjs
// Lalu tempel hasilnya di Vercel → Settings → Environment Variables.
// Jangan di-commit, jangan dikirim ke siapa pun.
import { randomBytes, randomInt } from "node:crypto";

const pin = String(randomInt(0, 1_000_000)).padStart(6, "0");

console.log(`VAULT_PIN=${pin}
VAULT_SESSION_SECRET=${randomBytes(32).toString("base64url")}
JOBS_DATA_KEY=${randomBytes(32).toString("base64url")}`);
