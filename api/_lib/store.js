import { HttpError } from "./http.js";

const DEFAULT_BIN_ID = "68fe2b7943b1c97be9824fce";

function binUrl() {
  const id = process.env.JSONBIN_BIN_ID || DEFAULT_BIN_ID;
  return `https://api.jsonbin.io/v3/b/${id}`;
}

// The key stays on the server. VITE_JSONBIN_KEY is only accepted as a fallback
// so an existing Vercel project keeps working while the variable is renamed.
function apiKey() {
  const key = process.env.JSONBIN_KEY || process.env.VITE_JSONBIN_KEY;
  if (!key) {
    throw new HttpError(
      500,
      "Server is not configured: set the JSONBIN_KEY environment variable"
    );
  }
  return key;
}

async function request(method, body) {
  const res = await fetch(binUrl(), {
    method,
    headers: {
      "X-Master-Key": apiKey(),
      "X-Bin-Meta": "false",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new HttpError(
      502,
      `The data store rejected the request (${res.status}). ${detail.slice(0, 120)}`.trim()
    );
  }

  return res.json();
}

export async function readData() {
  const payload = await request("GET");
  const record = payload && payload.record ? payload.record : payload;
  return {
    rooms: [],
    users: [],
    bookings: [],
    ...record,
  };
}

export async function writeData(record) {
  await request("PUT", record);
  return record;
}

export async function updateData(mutate) {
  const record = await readData();
  const next = await mutate(record);
  await writeData(next);
  return next;
}
