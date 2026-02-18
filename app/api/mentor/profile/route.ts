import { NextResponse, NextRequest } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { RowDataPacket } from 'mysql2';

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const [profiles] = await pool.query<RowDataPacket[]>(`
      SELECT mp.mid, mp.company, mp.experience, mp.bio, mp.verified_by_admin,
             GROUP_CONCAT(s.skill_name) as skills
      FROM MentorProfile mp
      LEFT JOIN MentorSkills ms ON mp.mid = ms.mid
      LEFT JOIN Skills s ON ms.sid = s.sid
      WHERE mp.uid = ?
      GROUP BY mp.mid
    `, [user.uid]);

    if (profiles.length === 0) {
      return NextResponse.json({ profile: null });
    }

    const profile = { ...profiles[0] } as Record<string, unknown>;
    profile.skills = typeof profile.skills === 'string' ? (profile.skills as string).split(',') : [];
    return NextResponse.json({ profile });
  } catch (error) {
    console.error('Mentor profile error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { company, experience, bio, skills } = await request.json() as {
      company?: string;
      experience?: number;
      bio?: string;
      skills?: string[];
    };

    await pool.query(
      'UPDATE MentorProfile SET company = ?, experience = ?, bio = ? WHERE uid = ?',
      [company || '', experience || 0, bio || '', user.uid]
    );

    const [profileRows] = await pool.query<RowDataPacket[]>('SELECT mid FROM MentorProfile WHERE uid = ?', [user.uid]);
    if (profileRows.length === 0) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    const mid = profileRows[0].mid;

    await pool.query('DELETE FROM MentorSkills WHERE mid = ?', [mid]);
    if (skills && skills.length > 0) {
      for (const skillName of skills) {
        const [existing] = await pool.query<RowDataPacket[]>('SELECT sid FROM Skills WHERE skill_name = ?', [skillName]);
        let sid: number;
        if (existing.length > 0) {
          sid = existing[0].sid;
        } else {
          const [result] = await pool.query<RowDataPacket[]>('INSERT INTO Skills (skill_name) VALUES (?)', [skillName]);
          sid = (result as unknown as { insertId: number }).insertId;
        }
        await pool.query('INSERT IGNORE INTO MentorSkills (mid, sid) VALUES (?, ?)', [mid, sid]);
      }
    }

    return NextResponse.json({ message: 'Profile updated' });
  } catch (error) {
    console.error('Mentor profile update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
