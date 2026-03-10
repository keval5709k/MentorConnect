import { NextResponse, NextRequest } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { RowDataPacket } from 'mysql2';

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const [mentors] = await pool.query<RowDataPacket[]>(`
      SELECT mp.mid, mp.uid, mp.company, mp.experience, mp.bio, mp.verified_by_admin,
             u.name, u.email,
             GROUP_CONCAT(s.skill_name) as skills
      FROM MentorProfile mp
      JOIN Users u ON mp.uid = u.uid
      LEFT JOIN MentorSkills ms ON mp.mid = ms.mid
      LEFT JOIN Skills s ON ms.sid = s.sid
      GROUP BY mp.mid, mp.uid, mp.company, mp.experience, mp.bio, mp.verified_by_admin, u.name, u.email
      ORDER BY mp.verified_by_admin ASC, mp.created_at DESC
    `);

    return NextResponse.json({ mentors });
  } catch (error) {
    console.error('Admin mentors error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { mid, verified } = await request.json();
    await pool.query('UPDATE MentorProfile SET verified_by_admin = ? WHERE mid = ?', [verified, mid]);
    return NextResponse.json({ message: verified ? 'Mentor approved' : 'Mentor rejected' });
  } catch (error) {
    console.error('Admin mentor update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
