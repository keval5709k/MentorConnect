import { NextResponse, NextRequest } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { RowDataPacket } from 'mysql2';

interface MentorRow extends RowDataPacket {
  mid: number;
  company: string;
  experience: number;
  bio: string;
  name: string;
  email: string;
  avatar_url: string;
  skills: string | null;
}

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { searchParams } = new URL(request.url);
    const skill = searchParams.get('skill');
    const experience = searchParams.get('experience');

    let query = `
      SELECT mp.mid, mp.company, mp.experience, mp.bio, mp.avatar_url,
             u.name, u.email,
             GROUP_CONCAT(DISTINCT s.skill_name) as skills
      FROM MentorProfile mp
      JOIN Users u ON mp.uid = u.uid
      LEFT JOIN MentorSkills ms ON mp.mid = ms.mid
      LEFT JOIN Skills s ON ms.sid = s.sid
      WHERE mp.verified_by_admin = TRUE
    `;
    const params: (string | number)[] = [];

    if (skill) {
      query += ` AND mp.mid IN (
        SELECT ms2.mid FROM MentorSkills ms2
        JOIN Skills s2 ON ms2.sid = s2.sid
        WHERE s2.skill_name = ?
      )`;
      params.push(skill);
    }

    if (experience) {
      query += ` AND mp.experience >= ?`;
      params.push(parseInt(experience));
    }

    query += ` AND mp.mid NOT IN (
      SELECT c.mentor_id FROM Connections c WHERE c.user_id = ? AND c.status != 'rejected'
    )`;
    params.push(user.uid);

    query += ` GROUP BY mp.mid, mp.company, mp.experience, mp.bio, mp.avatar_url, u.name, u.email ORDER BY mp.experience DESC`;

    const [mentors] = await pool.query<MentorRow[]>(query, params);

    const result = mentors.map((m) => ({
      ...m,
      skills: m.skills ? m.skills.split(',') : [],
    }));

    return NextResponse.json({ mentors: result });
  } catch (error) {
    console.error('Mentors error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
