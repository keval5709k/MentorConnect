'use client';

import { useEffect, useRef, useState } from 'react';
import DailyIframe from '@daily-co/daily-js';

interface VideoCallProps {
  sessionId: number;
  url: string;
  userName: string;
  onCallEnd: () => void;
}

export default function VideoCall({ sessionId, url, userName, onCallEnd }: VideoCallProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const callFrameRef = useRef<any>(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
        setLoadError('Video Calls require a Secure Context! You are testing over an HTTP IP address, causing your browser to fatally block WebRTC APIs. Please run \`npx localtunnel --port 3000\` and use the secure link to magically fix this!');
        return;
    }

    if (!containerRef.current) return;
    
    let isMounted = true;
    let callFrame: any = null;

    async function initVideo() {
      try {
        // Destroy any hanging global instances from StrictMode or previous sessions
        const existingFrame = DailyIframe.getCallInstance();
        if (existingFrame) {
          await existingFrame.destroy();
        }
        
        if (!isMounted || !containerRef.current) return;

        // Create the Daily Prebuilt UI iframe
        callFrame = DailyIframe.createFrame(containerRef.current, {
          iframeStyle: {
            width: '100%',
            height: '100%',
            border: '0',
            backgroundColor: '#0B0F19'
          },
          showLeaveButton: true,
          showFullscreenButton: true,
          theme: {
            colors: {
              accent: '#6366F1',
              accentText: '#FFFFFF',
              background: '#0B0F19',
              backgroundAccent: '#1F2937', 
              baseText: '#F1F5F9',
              border: '#1E293B',
              mainAreaBg: '#0B0F19',
              mainAreaBgAccent: '#111827',
              mainAreaText: '#F1F5F9',
              supportiveText: '#94A3B8',
            }
          }
        });

        // Join the room using the secure URL and auto-set user name
        if (url) {
          callFrame.join({ url, userName }).catch((err: any) => {
            if (!isMounted) return; 
            console.error('Failed to join Daily room', err);
            setLoadError('Media access blocked or Room URL is invalid. If testing via IP address, please use a secure HTTPS tunnel.');
          });
        } else {
          if (isMounted) setLoadError('Room URL is missing.');
        }

        // Handle when the user clicks the "Leave" button inside Daily UI
        callFrame.on('left-meeting', () => {
          if (!isMounted) return;
          onCallEnd();
        });
        
        callFrame.on('error', (e: any) => {
          if (!isMounted) return;
          console.error('Daily.co error:', e);
        });

      } catch (e) {
        if (isMounted) {
          console.error('Setup failed', e);
          setLoadError('Failed to initialize video environment.');
        }
      }
    }

    initVideo();

    // Cleanup: destroy the iframe on unmount
    return () => {
      isMounted = false;
      if (callFrame) {
        callFrame.destroy().catch(() => {});
      }
    };
  }, [url, userName, onCallEnd]);

  if (loadError) {
    return (
      <div className="video-loading" style={{ position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0B0F19', zIndex: 9999 }}>
        <div className="video-error-icon" style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 800 }}>!</div>
        <p style={{ fontSize: '1.2rem', fontWeight: 600, color: 'white', maxWidth: '500px', textAlign: 'center', marginTop: 16 }}>{loadError}</p>
        <p style={{ fontSize: '0.85rem', color: '#94A3B8', marginTop: 8 }}>Diagnostic URL: {url ? url : 'Missing'}</p>
        <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={onCallEnd}>Back to Sessions</button>
      </div>
    );
  }

  // The container takes up the entire viewport and Daily drops its UI correctly inside it.
  return (
    <div 
      ref={containerRef} 
      style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#0B0F19' }}
      className="daily-video-container"
    />
  );
}
