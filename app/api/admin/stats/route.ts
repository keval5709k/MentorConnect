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
    const [[{ totalUsers }]] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) as totalUsers FROM Users');
    const [[{ totalMentors }]] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) as totalMentors FROM MentorProfile');
    const [[{ pendingMentors }]] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) as pendingMentors FROM MentorProfile WHERE verified_by_admin = FALSE');
    const [[{ totalSessions }]] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) as totalSessions FROM Sessions');
    const [[{ completedSessions }]] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) as completedSessions FROM Sessions WHERE status = 'completed'");
    const [[{ approvedSessions }]] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) as approvedSessions FROM Sessions WHERE status = 'approved'");
    const [[{ pendingSessions }]] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) as pendingSessions FROM Sessions WHERE status = 'pending'");

    // Recent users (last 5)
    const [recentUsers] = await pool.query<RowDataPacket[]>(
      'SELECT uid, name, email, role, created_at FROM Users ORDER BY created_at DESC LIMIT 5'
    );

    // Recent sessions (last 5)
    const [recentSessions] = await pool.query<RowDataPacket[]>(`
      SELECT s.session_id, s.session_date, s.session_time, s.status,
             u.name as user_name, mu.name as mentor_name
      FROM Sessions s
      JOIN Users u ON s.user_id = u.uid
      JOIN MentorProfile mp ON s.mentor_id = mp.mid
      JOIN Users mu ON mp.uid = mu.uid
      ORDER BY s.created_at DESC LIMIT 5
    `);

    return NextResponse.json({
      totalUsers,
      totalMentors,
      pendingMentors,
      totalSessions,
      completedSessions,
      approvedSessions,
      pendingSessions,
      recentUsers,
      recentSessions,
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
