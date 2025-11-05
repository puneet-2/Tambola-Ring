import React, { useState, useEffect, useRef } from 'react';

const VoiceChat: React.FC = () => {
  const [isMuted, setIsMuted] = useState(true);
  const streamRef = useRef<MediaStream | null>(null);
  
  const mediaAttemptedRef = useRef(false);

  useEffect(() => {
    if (mediaAttemptedRef.current) return;
    mediaAttemptedRef.current = true;

    const startVoice = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        stream.getAudioTracks().forEach(track => {
          track.enabled = false;
        });
      } catch (err) {
        console.error('Error accessing microphone:', err);
        // Do not alert, as it can be disruptive. Log to console instead.
      }
    };

    startVoice();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const toggleMute = () => {
    if (streamRef.current) {
      const newMutedState = !isMuted;
      streamRef.current.getAudioTracks().forEach(track => {
        track.enabled = !newMutedState;
      });
      setIsMuted(newMutedState);
    } else {
      alert("Microphone not available. Please allow access and try again.");
    }
  };

  return (
    <div className="absolute bottom-6 right-6 group">
        <button 
          onClick={toggleMute} 
          className={`p-4 rounded-full transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-gray-900 shadow-lg transform hover:scale-110 ${isMuted ? 'bg-rose-600 hover:bg-rose-500 focus:ring-rose-400' : 'bg-green-600 hover:bg-green-500 focus:ring-green-400'}`}
          aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
        >
            {isMuted ? (
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 5l14 14" />
                 </svg>
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
            )}
        </button>
        <div className="absolute bottom-1/2 translate-y-1/2 right-full mr-3 w-max bg-gray-900 text-white text-sm font-semibold px-3 py-1.5 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" aria-live="polite">
            {isMuted ? "Mic Muted" : "Mic Live"}
            <div className="absolute left-full top-1/2 -translate-y-1/2 w-2 h-2 bg-gray-900 transform rotate-45"></div>
        </div>
    </div>
  );
};

export default VoiceChat;