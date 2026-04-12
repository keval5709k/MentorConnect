import { NextResponse, NextRequest } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { RowDataPacket } from 'mysql2';

export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { mentor_id, action } = await request.json() as { mentor_id: number; action: string };

    if (action === 'connect') {
      await pool.query(
        'INSERT INTO Connections (user_id, mentor_id, status) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE status = VALUES(status)',
        [user.uid, mentor_id, 'pending']
      );
      return NextResponse.json({ message: 'Connection request sent' });
    } else if (action === 'skip') {
      await pool.query(
        'INSERT INTO Connections (user_id, mentor_id, status) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE status = VALUES(status)',
        [user.uid, mentor_id, 'rejected']
      );
      return NextResponse.json({ message: 'Mentor skipped' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Connection error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const [connections] = await pool.query<RowDataPacket[]>(`
      SELECT c.id, c.user_id, c.mentor_id, c.status, c.created_at,
             u.name as mentor_name, mp.company, mp.experience, mp.mid,
             GROUP_CONCAT(s.skill_name) as skills
      FROM Connections c
      JOIN MentorProfile mp ON c.mentor_id = mp.mid
      JOIN Users u ON mp.uid = u.uid
      LEFT JOIN MentorSkills ms ON mp.mid = ms.mid
      LEFT JOIN Skills s ON ms.sid = s.sid
      WHERE c.user_id = ? AND c.status IN ('pending', 'accepted')
      GROUP BY c.id, c.user_id, c.mentor_id, c.status, c.created_at, u.name, mp.company, mp.experience, mp.mid
    `, [user.uid]);

    const result = connections.map((c) => ({
      ...c,
      skills: typeof c.skills === 'string' ? c.skills.split(',') : [],
    }));

    return NextResponse.json({ connections: result });
  } catch (error) {
    console.error('Connections error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
