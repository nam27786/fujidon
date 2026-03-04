// Import directly from the generated Prisma client path to avoid Bun resolving the TypeScript stub
import pkg from ".prisma/client";
const { PrismaClient } = pkg;
export const db = new PrismaClient();
