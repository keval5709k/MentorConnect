import { NextResponse, NextRequest } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { RowDataPacket } from 'mysql2';

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get('session_id');

  if (!sessionId) {
    return NextResponse.json({ error: 'session_id is required' }, { status: 400 });
  }

  if (!process.env.DAILY_API_KEY) {
    return NextResponse.json({ 
      error: 'Server is missing DAILY_API_KEY. Please configure it in .env' 
    }, { status: 500 });
  }

  try {
    // 1. Verify user is in this approved session
    const [sessions] = await pool.query<RowDataPacket[]>(`
      SELECT s.*, mp.uid as mentor_uid, u_student.name as student_name, u_mentor.name as mentor_name
      FROM Sessions s
      JOIN MentorProfile mp ON s.mentor_id = mp.mid
      JOIN Users u_student ON s.user_id = u_student.uid
      JOIN Users u_mentor ON mp.uid = u_mentor.uid
      WHERE s.session_id = ?
    `, [sessionId]);

    if (sessions.length === 0) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const session = sessions[0];
    const isMentor = session.mentor_uid === user.uid;
    const isStudent = session.user_id === user.uid;

    if (!isMentor && !isStudent) {
      return NextResponse.json({ error: 'You are not a participant of this session' }, { status: 403 });
    }
    if (session.status !== 'approved') {
      return NextResponse.json({ error: 'Session is not approved' }, { status: 403 });
    }

    // 2. Create the Daily.co room using API
    const roomName = `mentorconnect-session-${sessionId}`;
    
    // We check if the room exists by trying to create it or fetch it.
    // Daily.co /rooms endpoint lets us create one.
    const createRoomRes = await fetch('https://api.daily.co/v1/rooms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.DAILY_API_KEY}`,
      },
      body: JSON.stringify({
        name: roomName,
        privacy: 'public'
      })
    });

    let roomData: any = {};
    try {
      roomData = await createRoomRes.json();
    } catch (e) {
      console.warn('Failed to parse Daily API JSON Response:', e);
    }
    
    // If the room already exists (error code "room-already-exists"), we just fetch its details
    let roomUrl = roomData.url;
    if (!createRoomRes.ok) {
      if (roomData.error === 'invalid-request-error' && roomData.info && roomData.info.includes('already exists')) {
         const getRoomRes = await fetch(`https://api.daily.co/v1/rooms/${roomName}`, {
           headers: { Authorization: `Bearer ${process.env.DAILY_API_KEY}` }
         });
         const existingRoom = await getRoomRes.json();
         roomUrl = existingRoom.url;
      } else {
        throw new Error(roomData.info || 'Failed to create room');
      }
    }

    console.log(`\n\n=== [MentorConnect Video] Room generated: ${roomUrl} ===\n\n`);

    return NextResponse.json({
      session_id: session.session_id,
      url: roomUrl,
      role: isMentor ? 'mentor' : 'student',
      mentor_name: session.mentor_name,
      student_name: session.student_name,
    });
  } catch (error) {
    console.error('Daily API error:', error);
    return NextResponse.json({ error: 'Internal server error while creating Daily Room' }, { status: 500 });
  }
}
