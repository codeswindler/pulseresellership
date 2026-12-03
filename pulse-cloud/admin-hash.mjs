import { randomBytes, scryptSync } from "node:crypto";

// Read one password from standard input so it is not part of the command line.
const chunks = [];
let length = 0;
for await (const chunk of process.stdin) {
  length += chunk.length;
  if (length > 512) throw new Error("Provide one password under 512 bytes.");
  chunks.push(chunk);
}
const password = Buffer.concat(chunks).toString("utf8").replace(/\r?\n$/, "");
if (password.length < 16) throw new Error("Use a password of at least 16 characters.");
const salt = randomBytes(16);
console.log(salt.toString("hex") + ":" + scryptSync(password, salt, 64).toString("hex"));
