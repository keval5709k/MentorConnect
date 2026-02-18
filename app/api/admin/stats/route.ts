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

    return NextResponse.json({
      totalUsers,
      totalMentors,
      pendingMentors,
      totalSessions,
      completedSessions,
      approvedSessions,
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
