import { NextResponse, NextRequest } from 'next/server';
import pool from '@/lib/db';
import { hashPassword, signToken } from '@/lib/auth';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, role } = await request.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (!['user', 'mentor'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    const [existing] = await pool.query<RowDataPacket[]>('SELECT uid FROM Users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const hashed = hashPassword(password);
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashed, role]
    );

    if (role === 'mentor') {
      await pool.query('INSERT INTO MentorProfile (uid) VALUES (?)', [result.insertId]);
    }

    const token = signToken({ uid: result.insertId, name, email, role });

    const response = NextResponse.json({
      message: 'Registration successful',
      user: { uid: result.insertId, name, email, role },
    });

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
