'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import VideoCall from '../../components/VideoCall';

interface RoomData {
  session_id: number;
  role: 'mentor' | 'student';
  userName: string;
  error?: string;
}

export default function VideoPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId: paramSessionId } = use(params);
  const router = useRouter();

  const [roomData, setRoomData] = useState<RoomData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function authorize() {
      try {
        const sessionId = parseInt(paramSessionId, 10);
        if (isNaN(sessionId)) throw new Error('Invalid Session ID');

        // Fetch sessions and user directly to compute credentials securely
        const [sessionRes, userRes] = await Promise.all([
          fetch('/api/sessions'),
          fetch('/api/auth/me')
        ]);
        
        if (!sessionRes.ok || !userRes.ok) throw new Error('Authorization failed');
        
        const sessionsData = await sessionRes.json();
        const userData = await userRes.json();
        
        const session = sessionsData.sessions.find((s: any) => s.session_id === sessionId);
        if (!session) throw new Error('Session not found or not authorized');
        if (session.status !== 'approved') throw new Error('Session is not fully approved yet');

        const isMentor = session.mentor_uid === userData.user?.uid;
        
        setRoomData({
            session_id: session.session_id,
            role: isMentor ? 'mentor' : 'student',
            userName: isMentor ? session.mentor_name : session.user_name
        });
        setLoading(false);
      } catch (err: any) {
        setError(err.message || 'Failed to connect to the server');
        setLoading(false);
      }
    }
    authorize();
  }, [paramSessionId]);

  function handleCallEnd() {
    router.push('/sessions');
  }

  if (loading) {
    return (
      <div className="video-loading" style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0B0F19', color: '#F1F5F9' }}>
        <p>Securing Jitsi meeting room...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="video-loading" style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0B0F19', color: '#F1F5F9' }}>
        <div className="video-error-icon" style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 800 }}>!</div>
        <p style={{ fontSize: '1.2rem', fontWeight: 600, textAlign: 'center', maxWidth: '500px', marginTop: '16px' }}>{error}</p>
        <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => router.push('/sessions')}>
          Back to Sessions
        </button>
      </div>
    );
  }

  if (!roomData) return null;

  return (
    <VideoCall
      sessionId={roomData.session_id}
      userName={roomData.userName}
      role={roomData.role}
      onCallEnd={handleCallEnd}
    />
  );
}
