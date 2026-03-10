import { NextResponse, NextRequest } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const [users] = await pool.query<RowDataPacket[]>(
      'SELECT uid, name, email, role, created_at FROM Users ORDER BY created_at DESC'
    );
    return NextResponse.json({ users });
  } catch (error) {
    console.error('Admin users error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { uid, role } = await request.json();

    if (!uid || !['user', 'mentor', 'admin'].includes(role)) {
      return NextResponse.json({ error: 'Invalid uid or role' }, { status: 400 });
    }

    // Prevent admin from changing their own role
    if (uid === user.uid) {
      return NextResponse.json({ error: 'Cannot change your own role' }, { status: 400 });
    }

    // Get current role
    const [[currentUser]] = await pool.query<RowDataPacket[]>(
      'SELECT role FROM Users WHERE uid = ?', [uid]
    );
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update role
    await pool.query('UPDATE Users SET role = ? WHERE uid = ?', [role, uid]);

    // If promoting to mentor, create MentorProfile if it doesn't exist
    if (role === 'mentor') {
      const [[existing]] = await pool.query<RowDataPacket[]>(
        'SELECT mid FROM MentorProfile WHERE uid = ?', [uid]
      );
      if (!existing) {
        await pool.query(
          'INSERT INTO MentorProfile (uid, company, experience, bio, verified_by_admin) VALUES (?, ?, 0, ?, FALSE)',
          [uid, '', '']
        );
      }
    }

    return NextResponse.json({ message: `User role updated to ${role}` });
  } catch (error) {
    console.error('Admin user update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { uid } = await request.json();

    if (!uid) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    // Prevent admin from deleting themselves
    if (uid === user.uid) {
      return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 });
    }

    const [result] = await pool.query<ResultSetHeader>('DELETE FROM Users WHERE uid = ?', [uid]);

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Admin user delete error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
