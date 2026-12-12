import { randomBytes, scryptSync } from "node:crypto";
import {
  appendFileSync,
  closeSync,
  existsSync,
  openSync,
  readFileSync,
  unlinkSync,
} from "node:fs";
import { parseEnv } from "node:util";

const envFile = new URL("../.env.development.local", import.meta.url);
const lockFile = new URL(
  "../.env.development.local.admin-setup.lock",
  import.meta.url,
);
const lock = openSync(lockFile, "wx", 0o600);

try {
  const existingEnv = existsSync(envFile)
    ? parseEnv(readFileSync(envFile, "utf8"))
    : {};

  if (
    existingEnv.ADMIN_DEMO_EMAIL ||
    existingEnv.ADMIN_DEMO_PASSWORD_HASH ||
    existingEnv.ADMIN_DEMO_SESSION_SECRET
  ) {
    console.log("Cấu hình Admin demo đã có trong .env.development.local.");
  } else {
    const email = "admin@example.test";
    const password = randomBytes(12).toString("base64url");
    const salt = randomBytes(16);
    const hash = scryptSync(password, salt, 64).toString("hex");
    const secret = randomBytes(32).toString("base64url");

    appendFileSync(
      envFile,
      `
# Tài khoản Admin demo trên máy phát triển
ADMIN_DEMO_EMAIL=${email}
ADMIN_DEMO_PASSWORD_HASH=${salt.toString("hex")}:${hash}
ADMIN_DEMO_SESSION_SECRET=${secret}
`,
      { mode: 0o600 },
    );

    console.log(
      `Đã tạo tài khoản Admin demo.\nEmail: ${email}\nMật khẩu: ${password}`,
    );
  }
} finally {
  closeSync(lock);
  unlinkSync(lockFile);
}
