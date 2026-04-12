'use client';

import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff, User } from 'lucide-react';

interface VideoCallProps {
  sessionId: number;
  onCallEnd: () => void;
  userName: string;
  role: 'mentor' | 'student';
}

export default function VideoCall({ sessionId, onCallEnd, userName, role }: VideoCallProps) {
  const [loadError, setLoadError] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  
  const peerInstance = useRef<any>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const currentCallRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setLoadError('Video Calls require a Secure Context! You are testing over an HTTP IP address, causing your browser to fatally block WebRTC APIs. Please run a secure tunnel like localtunnel or pinggy to fix this.');
      return;
    }

    let isMounted = true;
    let peer: any = null;
    let retryTimer: any = null;

    const setupMediaAndPeer = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (!isMounted) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }
        
        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        // Dynamically import PeerJS 
        const PeerJS = (await import('peerjs')).default;
        
        const myPeerId = `mentorconnect-v2-session-${sessionId}-${role}`;
        const targetPeerId = role === 'mentor' ? `mentorconnect-v2-session-${sessionId}-student` : `mentorconnect-v2-session-${sessionId}-mentor`;
        
        peer = new PeerJS(myPeerId);
        peerInstance.current = peer;

        const attachStream = (remoteStream: MediaStream) => {
            if (!isMounted) return;
            setIsConnected(true);
            if (remoteVideoRef.current) {
              remoteVideoRef.current.srcObject = remoteStream;
              remoteVideoRef.current.play().catch(e => console.error('Video auto-play blocked:', e));
            }
        };

        const callTarget = () => {
          if (!isMounted || currentCallRef.current) return;
          
          const call = peer.call(targetPeerId, stream);
          if (call) {
            currentCallRef.current = call;
            
            call.on('stream', (remoteStream: MediaStream) => {
                attachStream(remoteStream);
            });
            call.on('close', () => {
              if (isMounted) {
                  setIsConnected(false);
                  currentCallRef.current = null;
              }
            });
            call.on('error', () => {
               currentCallRef.current = null;
            });
          }
        };

        peer.on('open', () => {
          // Rule: To prevent infinite connection loops, only the Student initiates the outgoing call.
          // The Mentor just patiently waits for the student's call.
          if (role === 'student') {
             callTarget();
          }
        });

        // Answer incoming calls
        peer.on('call', (call: any) => {
          // If we are already in a call, ignore
          if (currentCallRef.current) return;
          
          currentCallRef.current = call;
          call.answer(stream);
          call.on('stream', (remoteStream: MediaStream) => {
             attachStream(remoteStream);
          });
          call.on('close', () => {
             if (isMounted) {
                 setIsConnected(false);
                 currentCallRef.current = null;
             }
          });
        });

        // Loop if the target is offline
        peer.on('error', (err: any) => {
          if (err.type === 'peer-unavailable' && role === 'student') {
             // Mentor is not online yet! Try again in 3 seconds.
             currentCallRef.current = null;
             clearTimeout(retryTimer);
             retryTimer = setTimeout(() => {
                callTarget();
             }, 3000);
          } else {
             console.error('PeerJS Network Error:', err);
             // Let it silently pass for non-fatal errors
          }
        });

      } catch (err: any) {
        if (isMounted) {
          console.error("Camera access denied or failed", err);
          setLoadError('Camera or microphone access denied. Please ensure your browser has granted permissions.');
        }
      }
    };

    setupMediaAndPeer();

    return () => {
      isMounted = false;
      clearTimeout(retryTimer);
      if (currentCallRef.current) {
         currentCallRef.current.close();
      }
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(t => t.stop());
      }
      if (peerInstance.current) {
        peerInstance.current.destroy();
      }
    };
  }, [sessionId, role]);

  const toggleAudio = () => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !isAudioEnabled;
      });
      setIsAudioEnabled(!isAudioEnabled);
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTracks = localStreamRef.current.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = !isVideoEnabled;
      });
      setIsVideoEnabled(!isVideoEnabled);
    }
  };

  const handleEndCall = () => {
    onCallEnd();
  };

  if (loadError) {
    return (
      <div className="video-loading" style={{ position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0B0F19', zIndex: 9999 }}>
        <p style={{ fontSize: '1.2rem', fontWeight: 600, color: '#EF4444', maxWidth: '500px', textAlign: 'center' }}>Error: {loadError}</p>
        <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={onCallEnd}>Back to Sessions</button>
      </div>
    );
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#0B0F19' }}>
      
      {/* Remote Video (Background full screen) */}
      <video
        ref={remoteVideoRef}
        autoPlay
        playsInline
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: isConnected ? 'block' : 'none',
          backgroundColor: '#0B0F19' // Fallback inside the tag
        }}
      />

      {/* Waiting screen when not connected */}
      {!isConnected && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white', background: '#0B0F19' }}>
           <div style={{ padding: '24px', borderRadius: '50%', background: '#1E293B', marginBottom: '16px', animation: 'pulse 2s infinite' }}>
             <User size={48} color="#94A3B8" />
           </div>
           <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Waiting for {role === 'mentor' ? 'Student' : 'Mentor'}...</h2>
           <p style={{ color: '#94A3B8', marginTop: '8px' }}>Secure peer-to-peer connection active.</p>
        </div>
      )}

      {/* Local Video (Floating Picture-in-Picture) */}
      <div style={{
          position: 'absolute',
          bottom: '100px',
          right: '24px',
          width: '180px',
          height: '240px',
          borderRadius: '16px',
          overflow: 'hidden',
          border: '2px solid rgba(255,255,255,0.1)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          background: '#1E293B',
          transition: 'all 0.3s ease',
          zIndex: 10
      }}>
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted // VERY IMPORTANT: Mute entirely so we don't hear our own echo
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: 'scaleX(-1)', // Mirror local video
            display: isVideoEnabled ? 'block' : 'none'
          }}
        />
        {!isVideoEnabled && (
           <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1E293B' }}>
              <VideoOff size={32} color="#94A3B8" />
           </div>
        )}
      </div>

      {/* Control Bar */}
      <div style={{
        position: 'absolute',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '16px',
        padding: '12px 24px',
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(10px)',
        borderRadius: '100px',
        border: '1px solid rgba(255,255,255,0.1)',
        zIndex: 20
      }}>
        <button 
          onClick={toggleAudio}
          style={{ width: '48px', height: '48px', borderRadius: '50%', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: isAudioEnabled ? '#334155' : '#EF4444', color: 'white', transition: 'all 0.2s' }}
        >
          {isAudioEnabled ? <Mic size={20} /> : <MicOff size={20} />}
        </button>
        <button 
          onClick={toggleVideo}
          style={{ width: '48px', height: '48px', borderRadius: '50%', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: isVideoEnabled ? '#334155' : '#EF4444', color: 'white', transition: 'all 0.2s' }}
        >
          {isVideoEnabled ? <Video size={20} /> : <VideoOff size={20} />}
        </button>
        <button 
          onClick={handleEndCall}
          style={{ width: '48px', height: '48px', borderRadius: '50%', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#EF4444', color: 'white', marginLeft: '16px', transition: 'all 0.2s' }}
        >
          <PhoneOff size={20} />
        </button>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(71, 85, 105, 0.4); }
          70% { box-shadow: 0 0 0 20px rgba(71, 85, 105, 0); }
          100% { box-shadow: 0 0 0 0 rgba(71, 85, 105, 0); }
        }
      `}} />
      
    </div>
  );
}
