import { PrismaClient } from "@prisma/client";
// S3: Prisma used to run with log: ['query', ...] — every SQL statement
// WITH its parameters (password hashes, activation tokens, ...) landed in
// the server logs. Query logging stays off; only warnings/errors remain.
const prisma = new PrismaClient({
  log: ["warn", "error"],
});

export default prisma;
