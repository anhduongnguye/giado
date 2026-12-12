import { execFileSync, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { renameSync, rmSync, writeFileSync } from "node:fs";

const npm = process.env.npm_execpath;
if (!npm) {
  throw new Error("Hãy chạy npm run db:types từ thư mục dự án.");
}

const databaseTarget = process.argv[2] ?? "--remote";
const generated = spawnSync(
  process.execPath,
  [
    npm, "exec", "--yes", "--package=supabase@3.6.0", "--", "supabase",
    "gen", "types", "typescript", "--schema", "public", databaseTarget,
  ],
  { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
);

if (generated.error || generated.status !== 0) {
  throw new Error("Supabase CLI không thể sinh kiểu cho database.", { cause: generated.error });
}

if (!/^export type Database =/m.test(generated.stdout)) {
  throw new Error("Kết quả từ Supabase CLI thiếu kiểu Database.");
}

const types = execFileSync(
  process.execPath,
  [npm, "exec", "--no", "--", "biome", "format", "--stdin-file-path=database.types.ts"],
  { encoding: "utf8", input: generated.stdout },
);

const target = new URL("../src/server/db/database.types.ts", import.meta.url);
const temporary = new URL(`./.database.types.${randomUUID()}.tmp`, target);

try {
  writeFileSync(temporary, types, { flag: "wx" });
  renameSync(temporary, target);
} finally {
  rmSync(temporary, { force: true });
}

console.log("Đã cập nhật src/server/db/database.types.ts.");
