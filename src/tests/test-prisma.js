const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

console.log("Prisma keys:", Object.keys(prisma));
console.log("Is userProfile undefined?", prisma.userProfile === undefined);
console.log("Is userProfile findUnique defined?", prisma.userProfile ? typeof prisma.userProfile.findUnique : "N/A");

process.exit(0);
