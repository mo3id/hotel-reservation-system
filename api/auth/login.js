import {
  createToken,
  hashPassword,
  publicUser,
  verifyPassword,
} from "../_lib/auth.js";
import {
  handleError,
  methodNotAllowed,
  readJsonBody,
  sendJson,
} from "../_lib/http.js";
import { readData, writeData } from "../_lib/store.js";
import { nextId, requireEmail, requireString } from "../_lib/validation.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);

  try {
    const body = await readJsonBody(req);
    const email = requireEmail(body.email);
    const password = requireString(body.password, "Password", { max: 128 });

    const record = await readData();
    const users = record.users || [];
    const user = users.find((u) => String(u.email).toLowerCase() === email);

    if (!user || !verifyPassword(password, user.passwordHash || user.password)) {
      sendJson(res, 401, { error: "Invalid email or password" });
      return;
    }

    // Rows created before this API existed have no numeric id and store the
    // password in plain text; repair both the first time that user signs in.
    let changed = false;
    if (!user.passwordHash) {
      user.passwordHash = hashPassword(password);
      delete user.password;
      changed = true;
    }
    if (typeof user.id !== "number") {
      user.id = nextId(users);
      changed = true;
    }
    if (changed) await writeData({ ...record, users });

    sendJson(res, 200, { user: publicUser(user), token: createToken(user) });
  } catch (error) {
    handleError(res, error);
  }
}
