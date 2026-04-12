'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import VideoCall from '../../components/VideoCall';

interface RoomData {
  session_id: number;
  url: string;
  role: 'mentor' | 'student';
  mentor_name: string;
  student_name: string;
  error?: string;
}

export default function VideoPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = Number(params.sessionId);

  const [roomData, setRoomData] = useState<RoomData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function authorize() {
      try {
        const res = await fetch(`/api/video/token?session_id=${sessionId}`);
        const data = await res.json();
        
        if (!res.ok) {
          setError(data.error || 'Cannot join this call');
          setLoading(false);
          return;
        }
        
        setRoomData(data);
        setLoading(false);
      } catch {
        setError('Failed to connect to the server');
        setLoading(false);
      }
    }
    authorize();
  }, [sessionId]);

  function handleCallEnd() {
    router.push('/sessions');
  }

  if (loading) {
    return (
      <div className="video-loading">
        <div className="loading-spinner" style={{ width: 40, height: 40, border: '4px solid var(--primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p>Creating secure meeting room...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="video-loading">
        <div className="video-error-icon">!</div>
        <p style={{ fontSize: '1.2rem', fontWeight: 600, textAlign: 'center', maxWidth: '500px' }}>{error}</p>
        <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => router.push('/sessions')}>
          Back to Sessions
        </button>
      </div>
    );
  }

  if (!roomData || !roomData.url) return null;

  const userName = roomData.role === 'mentor' ? roomData.mentor_name : roomData.student_name;

  return (
    <VideoCall
      sessionId={sessionId}
      url={roomData.url}
      userName={userName}
      onCallEnd={handleCallEnd}
    />
  );
}
