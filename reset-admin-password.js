import 'dotenv/config';
import { db } from './config/db.jsx';
import { adminUsersTable } from './config/schema.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function main() {
  const email = process.argv[2];
  const newPassword = process.argv[3];

  if (!email || !newPassword) {
    console.log('Usage: npx tsx reset-admin-password.js <email> <new_password>');
    process.exit(1);
  }

  try {
    console.log(`Resetting password for ${email}...`);
    
    const existing = await db
      .select()
      .from(adminUsersTable)
      .where(eq(adminUsersTable.email, email))
      .then(rows => rows[0]);

    if (!existing) {
      console.log(`User with email ${email} not found.`);
      process.exit(1);
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await db
      .update(adminUsersTable)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(adminUsersTable.id, existing.id));

    console.log(`Password for ${email} has been successfully reset.`);
  } catch (error) {
    console.error('Error resetting password:', error);
  }
  process.exit(0);
}

main();
