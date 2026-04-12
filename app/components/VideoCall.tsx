'use client';

import { useEffect, useState } from 'react';
import { JitsiMeeting } from '@jitsi/react-sdk';

interface VideoCallProps {
  sessionId: number;
  onCallEnd: () => void;
  userName: string;
}

export default function VideoCall({ sessionId, onCallEnd, userName }: VideoCallProps) {
  const [loadError, setLoadError] = useState('');
  const roomName = `MentorConnect-Session-${sessionId}`;

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
        setLoadError('Video Calls require a Secure Context! You are testing over an HTTP IP address, causing your browser to fatally block WebRTC APIs. Please run \`npx localtunnel --port 3000\` and use the secure link to magically fix this!');
    }
  }, []);

  if (loadError) {
    return (
      <div className="video-loading" style={{ position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0B0F19', zIndex: 9999 }}>
        <div className="video-error-icon" style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 800 }}>!</div>
        <p style={{ fontSize: '1.2rem', fontWeight: 600, color: 'white', maxWidth: '500px', textAlign: 'center', marginTop: 16 }}>{loadError}</p>
        <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={onCallEnd}>Back to Sessions</button>
      </div>
    );
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#0B0F19' }}>
      <JitsiMeeting
        domain="meet.jit.si"
        roomName={roomName}
        configOverwrite={{
          startWithAudioMuted: false,
          disableModeratorIndicator: true,
          enableEmailInStats: false,
          prejoinPageEnabled: false, // Jump straight into the meeting
        }}
        interfaceConfigOverwrite={{
           DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
           SHOW_JITSI_WATERMARK: false,
           SHOW_WATERMARK_FOR_GUESTS: false,
        }}
        userInfo={{
          displayName: userName || 'Guest',
          email: 'guest@mentorconnect.com'
        }}
        onApiReady={(externalApi) => {
          externalApi.addListener('readyToClose', () => {
             onCallEnd();
          });
        }}
        getIFrameRef={(iframeRef) => {
          iframeRef.style.height = '100%';
          iframeRef.style.width = '100%';
          iframeRef.style.border = 'none';
        }}
        spinner={() => (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', width: '100vw', background: '#0B0F19', color: '#F1F5F9', fontSize: '1.2rem', fontWeight: 600 }}>
            Establishing Secure Connection...
          </div>
        )}
      />
    </div>
  );
}
