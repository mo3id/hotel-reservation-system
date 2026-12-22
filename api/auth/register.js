import { createToken, hashPassword, publicUser } from "../_lib/auth.js";
import {
  handleError,
  methodNotAllowed,
  readJsonBody,
  sendJson,
} from "../_lib/http.js";
import { readData, writeData } from "../_lib/store.js";
import {
  nextId,
  requireEmail,
  requirePassword,
  requireString,
} from "../_lib/validation.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);

  try {
    const body = await readJsonBody(req);
    const name = requireString(body.name, "Full name", { max: 80 });
    const email = requireEmail(body.email);
    const password = requirePassword(body.password);

    const record = await readData();
    const users = record.users || [];

    if (users.some((u) => String(u.email).toLowerCase() === email)) {
      sendJson(res, 409, { error: "An account with that email already exists" });
      return;
    }

    const user = {
      id: nextId(users),
      name,
      email,
      passwordHash: hashPassword(password),
      role: "user",
      createdAt: new Date().toISOString(),
    };

    await writeData({ ...record, users: [...users, user] });

    sendJson(res, 201, { user: publicUser(user), token: createToken(user) });
  } catch (error) {
    handleError(res, error);
  }
}
