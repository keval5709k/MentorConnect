import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET() {
  try {
    const [skills] = await pool.query<RowDataPacket[]>('SELECT * FROM Skills ORDER BY skill_name ASC');
    return NextResponse.json({ skills });
  } catch (error) {
    console.error('Skills error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
