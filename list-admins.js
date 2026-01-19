import 'dotenv/config';
import { db } from './config/db.jsx';
import { adminUsersTable } from './config/schema.js';

async function main() {
  try {
    console.log('Fetching admin users...');
    const admins = await db.select().from(adminUsersTable);
    if (admins.length === 0) {
        console.log('No admin users found.');
    } else {
        console.log('Admin Users found:');
        admins.forEach(admin => {
            console.log(`- Email: ${admin.email}, Name: ${admin.name}, Role: ${admin.role}, Active: ${admin.isActive}`);
            // We can't show the password, but we can confirm it exists
            console.log(`  (Password hash present: ${!!admin.passwordHash})`);
        });
    }
  } catch (error) {
    console.error('Error fetching admins:', error);
  }
  process.exit(0);
}

main();
