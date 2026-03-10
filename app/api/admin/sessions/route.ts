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
    const [sessions] = await pool.query<RowDataPacket[]>(`
      SELECT s.session_id, s.session_date, s.session_time, s.status,
             s.meeting_link, s.notes, s.created_at,
             u.name as user_name, u.email as user_email,
             mu.name as mentor_name, mu.email as mentor_email
      FROM Sessions s
      JOIN Users u ON s.user_id = u.uid
      JOIN MentorProfile mp ON s.mentor_id = mp.mid
      JOIN Users mu ON mp.uid = mu.uid
      ORDER BY s.created_at DESC
    `);

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error('Admin sessions error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { session_id, status } = await request.json();

    if (!session_id || !['pending', 'approved', 'rejected', 'completed'].includes(status)) {
      return NextResponse.json({ error: 'Invalid session_id or status' }, { status: 400 });
    }

    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE Sessions SET status = ? WHERE session_id = ?', [status, session_id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    return NextResponse.json({ message: `Session status updated to ${status}` });
  } catch (error) {
    console.error('Admin session update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { session_id } = await request.json();

    if (!session_id) {
      return NextResponse.json({ error: 'Session ID required' }, { status: 400 });
    }

    const [result] = await pool.query<ResultSetHeader>(
      'DELETE FROM Sessions WHERE session_id = ?', [session_id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Session deleted successfully' });
  } catch (error) {
    console.error('Admin session delete error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
