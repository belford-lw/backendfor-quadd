import 'dotenv/config';

import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

import * as argon2 from 'argon2';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  const adminExists = await prisma.user.findUnique({
    where: {
      username: 'admin',
    },
  });

  if (adminExists) {
    console.log('Admin already exists');
    return;
  }

  const passwordHash = await argon2.hash('Admin@123');

  await prisma.user.create({
    data: {
      fullName: 'System Admin',
      username: 'admin',
      passwordHash,
      role: Role.ADMIN,
    },
  });

  console.log('Admin created successfully');
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });