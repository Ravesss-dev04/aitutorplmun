import { NextResponse } from 'next/server';
import { db } from '@/config/db';
import { adminUsersTable } from '@/config/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    const users = await db.select().from(adminUsersTable);
    return NextResponse.json({ users });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch admin users' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { email, password, name, role = 'admin', isActive = true } = await request.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const existing = await db
      .select()
      .from(adminUsersTable)
      .where(eq(adminUsersTable.email, email))
      .then(rows => rows[0]);

    const passwordHash = await bcrypt.hash(password, 10);

    if (existing) {
      const updated = await db
        .update(adminUsersTable)
        .set({ passwordHash, name: name || existing.name, role, isActive, updatedAt: new Date() })
        .where(eq(adminUsersTable.id, existing.id))
        .returning();
      return NextResponse.json({ success: true, user: updated[0] });
    }

    const created = await db
      .insert(adminUsersTable)
      .values({ email, passwordHash, name: name || email.split('@')[0], role, isActive })
      .returning();
    return NextResponse.json({ success: true, user: created[0] }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create admin user' }, { status: 500 });
  }
}
