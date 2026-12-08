import { socketService } from './socket';

export class WebRTCManager {
  private localStream: MediaStream | null = null;
  private screenStream: MediaStream | null = null;
  private peerConnections = new Map<string, RTCPeerConnection>();
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private animationFrameId: number | null = null;
  private onRemoteStreamCallback?: (userId: string, stream: MediaStream) => void;
  private onSpeakingCallback?: (isSpeaking: boolean) => void;

  private rtcConfig: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
    ],
  };

  constructor() {
    this.setupSocketListeners();
  }

  setCallbacks(
    onRemoteStream: (userId: string, stream: MediaStream) => void,
    onSpeaking: (isSpeaking: boolean) => void
  ) {
    this.onRemoteStreamCallback = onRemoteStream;
    this.onSpeakingCallback = onSpeaking;
  }

  async initLocalStream(withVideo: boolean = false): Promise<MediaStream> {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: withVideo,
      });

      this.setupAudioAnalysis(this.localStream);
      return this.localStream;
    } catch (err: any) {
      console.warn('Microphone access denied or not available. Using empty silent stream for testing:', err.message);
      // Fallback empty audio stream for environments without mic hardware
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const dst = osc.connect(ctx.createMediaStreamDestination());
      osc.start();
      this.localStream = (dst as any).stream;
      return this.localStream!;
    }
  }

  private setupAudioAnalysis(stream: MediaStream) {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = this.audioContext.createMediaStreamSource(stream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.minDecibels = -85;
      this.analyser.maxDecibels = -10;
      this.analyser.smoothingTimeConstant = 0.8;
      source.connect(this.analyser);

      const bufferLength = this.analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      let wasSpeaking = false;

      const checkVolume = () => {
        if (!this.analyser) return;
        this.analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        const isSpeaking = average > 18; // speaking threshold

        if (isSpeaking !== wasSpeaking) {
          wasSpeaking = isSpeaking;
          this.onSpeakingCallback?.(isSpeaking);
        }

        this.animationFrameId = requestAnimationFrame(checkVolume);
      };

      checkVolume();
    } catch (e) {
      console.warn('Audio analysis setup bypassed:', e);
    }
  }

  async connectToPeer(targetSocketId: string, targetUserId: string, channelId: string, isInitiator: boolean) {
    const pc = new RTCPeerConnection(this.rtcConfig);
    this.peerConnections.set(targetSocketId, pc);

    // Add local tracks
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        pc.addTrack(track, this.localStream!);
      });
    }

    // Remote track arrived
    pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        this.onRemoteStreamCallback?.(targetUserId, event.streams[0]);
      }
    };

    // ICE Candidate
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketService.getSocket()?.emit('voice:signal', {
          targetSocketId,
          channelId,
          signal: { type: 'candidate', candidate: event.candidate },
        });
      }
    };

    // If initiator, send offer
    if (isInitiator) {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      socketService.getSocket()?.emit('voice:signal', {
        targetSocketId,
        channelId,
        signal: { type: 'offer', sdp: offer },
      });
    }

    return pc;
  }

  public setupSocketListeners() {
    const bind = (socket: any) => {
      if (!socket) return;
      socket.off('voice:signal');
      socket.on('voice:signal', async (data: { senderSocketId: string; senderUserId: string; signal: any; channelId: string }) => {
        const { senderSocketId, senderUserId, signal, channelId } = data;

        let pc = this.peerConnections.get(senderSocketId);

        if (!pc && signal.type === 'offer') {
          pc = await this.connectToPeer(senderSocketId, senderUserId, channelId, false);
        }

        if (!pc) return;

        if (signal.type === 'offer') {
          await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);

          socket.emit('voice:signal', {
            targetSocketId: senderSocketId,
            channelId,
            signal: { type: 'answer', sdp: answer },
          });
        } else if (signal.type === 'answer') {
          await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
        } else if (signal.type === 'candidate') {
          await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
        }
      });
    };

    const currentSocket = socketService.getSocket();
    if (currentSocket) {
      bind(currentSocket);
    }

    socketService.onConnect((socket) => {
      bind(socket);
    });
  }

  setAudioEnabled(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((t) => {
        t.enabled = enabled;
      });
    }
  }

  async setVideoEnabled(enabled: boolean): Promise<MediaStream | null> {
    if (!this.localStream) return null;

    if (enabled) {
      try {
        const videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
        const videoTrack = videoStream.getVideoTracks()[0];
        this.localStream.addTrack(videoTrack);

        // Replace track in peer connections
        this.peerConnections.forEach((pc) => {
          const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
          if (sender) {
            sender.replaceTrack(videoTrack);
          } else {
            pc.addTrack(videoTrack, this.localStream!);
          }
        });
      } catch (err) {
        console.warn('Video camera not accessible:', err);
      }
    } else {
      this.localStream.getVideoTracks().forEach((t) => {
        t.stop();
        this.localStream?.removeTrack(t);
      });
    }

    return this.localStream;
  }

  async toggleScreenShare(enabled: boolean): Promise<MediaStream | null> {
    if (enabled) {
      try {
        this.screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = this.screenStream.getVideoTracks()[0];

        this.peerConnections.forEach((pc) => {
          pc.addTrack(screenTrack, this.screenStream!);
        });

        screenTrack.onended = () => {
          this.toggleScreenShare(false);
        };

        return this.screenStream;
      } catch (err) {
        console.warn('Screen sharing cancelled or unavailable');
        return null;
      }
    } else {
      if (this.screenStream) {
        this.screenStream.getTracks().forEach((t) => t.stop());
        this.screenStream = null;
      }
      return null;
    }
  }

  cleanup() {
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    if (this.audioContext) this.audioContext.close().catch(() => {});

    this.localStream?.getTracks().forEach((t) => t.stop());
    this.screenStream?.getTracks().forEach((t) => t.stop());

    this.peerConnections.forEach((pc) => pc.close());
    this.peerConnections.clear();

    this.localStream = null;
    this.screenStream = null;
  }
}

export const webrtcManager = new WebRTCManager();
