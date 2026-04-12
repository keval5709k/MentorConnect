import { NextResponse, NextRequest } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { RowDataPacket } from 'mysql2';

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    let sessions: RowDataPacket[];
    if (user.role === 'mentor') {
      const [profileRows] = await pool.query<RowDataPacket[]>('SELECT mid FROM MentorProfile WHERE uid = ?', [user.uid]);
      if (profileRows.length === 0) return NextResponse.json({ sessions: [] });

      [sessions] = await pool.query<RowDataPacket[]>(`
        SELECT s.*, u.name as user_name, u.email as user_email
        FROM Sessions s
        JOIN Users u ON s.user_id = u.uid
        WHERE s.mentor_id = ?
        ORDER BY s.session_date DESC, s.session_time DESC
      `, [profileRows[0].mid]);
    } else {
      [sessions] = await pool.query<RowDataPacket[]>(`
        SELECT s.*, u.name as mentor_name, mp.company
        FROM Sessions s
        JOIN MentorProfile mp ON s.mentor_id = mp.mid
        JOIN Users u ON mp.uid = u.uid
        WHERE s.user_id = ?
        ORDER BY s.session_date DESC, s.session_time DESC
      `, [user.uid]);
    }

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error('Sessions error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { mentor_id, date, time, notes } = await request.json() as {
      mentor_id: number;
      date: string;
      time: string;
      notes?: string;
    };

    if (!mentor_id || !date || !time) {
      return NextResponse.json({ error: 'Mentor, date, and time are required' }, { status: 400 });
    }

    const [existing] = await pool.query<RowDataPacket[]>(
      'SELECT session_id FROM Sessions WHERE mentor_id = ? AND session_date = ? AND session_time = ? AND status != ?',
      [mentor_id, date, time, 'rejected']
    );

    if (existing.length > 0) {
      return NextResponse.json({ error: 'Time slot already booked for this mentor' }, { status: 409 });
    }

    await pool.query(
      'INSERT INTO Sessions (mentor_id, user_id, session_date, session_time, notes) VALUES (?, ?, ?, ?, ?)',
      [mentor_id, user.uid, date, time, notes || '']
    );

    return NextResponse.json({ message: 'Session requested' });
  } catch (error) {
    console.error('Session create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { session_id, status, meeting_link } = await request.json() as {
      session_id: number;
      status?: string;
      meeting_link?: string;
    };

    if (status) {
      await pool.query('UPDATE Sessions SET status = ? WHERE session_id = ?', [status, session_id]);
    }
    if (meeting_link !== undefined) {
      await pool.query('UPDATE Sessions SET meeting_link = ? WHERE session_id = ?', [meeting_link, session_id]);
    }

    return NextResponse.json({ message: 'Session updated' });
  } catch (error) {
    console.error('Session update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
