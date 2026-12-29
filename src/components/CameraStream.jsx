import { useEffect, useRef, useState } from 'react';
import { Camera20Regular, FullScreenMaximize20Regular, Record20Regular } from '@fluentui/react-icons';
import { getCameraStreamConfig } from '../data/cctvStreams';

export default function CameraStream({ camera, selected = false, onClick, onDrop, active = true }) {
  const rootRef = useRef(null);
  const videoRef = useRef(null);
  const imageRef = useRef(null);
  const hlsRef = useRef(null);
  const retryRef = useRef(0);
  const retryTimerRef = useRef(null);
  const source = getCameraStreamConfig(camera);
  const [status, setStatus] = useState({ phase: 'loading', text: 'Connecting', label: source.label });
  const [quality, setQuality] = useState(-1);
  const [levels, setLevels] = useState([]);
  const [fallback, setFallback] = useState(false);
  const [reconnectToken, setReconnectToken] = useState(0);

  useEffect(() => {
    let disposed = false;
    let peer;
    let whepResource;
    let whepController;
    const video = videoRef.current;
    if (!video) return undefined;

    const update = (phase, text, label = source.label) => {
      if (!disposed) setStatus({ phase, text, label });
    };
    const stopHls = () => {
      if (hlsRef.current) hlsRef.current.destroy();
      hlsRef.current = null;
    };
    const play = () => video.play().catch(() => update('loading', 'Waiting for playback'));
    const useLocalFallback = message => {
      if (disposed) return;
      stopHls();
      video.srcObject = null;
      video.crossOrigin = 'anonymous';
      video.loop = true;
      video.src = source.fallback?.url ?? '/media/cctv-demo.mp4';
      video.load();
      setFallback(true);
      setLevels([]);
      setQuality(-1);
      update('fallback', message ?? 'Using local demo footage', source.fallback?.label ?? 'Local prerecorded demo clip');
      play();
    };
    const beginWhep = async () => {
      const controller = new AbortController();
      whepController = controller;
      peer = new RTCPeerConnection();
      const stream = new MediaStream();
      video.srcObject = stream;
      peer.ontrack = event => {
        event.streams[0]?.getTracks().forEach(track => stream.addTrack(track));
        update('connected', 'Live · WebRTC', source.label);
        play();
      };
      peer.addTransceiver('video', { direction: 'recvonly' });
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      await new Promise(resolve => {
        if (peer.iceGatheringState === 'complete') resolve();
        else peer.addEventListener('icegatheringstatechange', () => peer.iceGatheringState === 'complete' && resolve(), { once: true });
      });
      const response = await fetch(source.url, { method: 'POST', headers: { 'Content-Type': 'application/sdp', Accept: 'application/sdp' }, body: peer.localDescription.sdp, signal: controller.signal });
      if (!response.ok) throw new Error(`WHEP returned ${response.status}`);
      const location = response.headers.get('Location');
      whepResource = location ? new URL(location, source.url).href : source.url;
      await peer.setRemoteDescription({ type: 'answer', sdp: await response.text() });
      update('loading', 'Connecting WebRTC');
      return () => controller.abort();
    };

    video.muted = true;
    video.playsInline = true;
    video.onwaiting = () => update('buffering', 'Buffering', fallback ? 'Local prerecorded demo' : source.label);
    video.onplaying = () => update(fallback ? 'fallback' : source.type === 'mp4' ? 'recorded' : 'connected', fallback || source.type === 'mp4' ? 'Prerecorded demo' : 'Live', fallback ? 'Local prerecorded demo' : source.label);
    video.oncanplay = () => { if (!video.paused) update(fallback ? 'fallback' : source.type === 'mp4' ? 'recorded' : 'connected', fallback || source.type === 'mp4' ? 'Prerecorded demo' : 'Live', fallback ? 'Local prerecorded demo' : source.label); };
    video.onerror = () => { if (!fallback && source.type !== 'mp4') useLocalFallback('Public stream unavailable · local demo'); else update('error', 'Demo footage unavailable', source.label); };

    if (!active) {
      video.pause();
      stopHls();
      update('paused', 'Stopped', source.label);
      return () => {
        video.pause();
        video.onwaiting = null;
        video.onplaying = null;
        video.oncanplay = null;
        video.onerror = null;
      };
    }
    if (fallback) {
      video.srcObject = null;
      video.crossOrigin = 'anonymous';
      video.loop = true;
      video.src = source.fallback?.url ?? '/media/cctv-demo.mp4';
      video.load();
      update('fallback', 'Prerecorded demo', source.fallback?.label ?? 'Local prerecorded demo clip');
      play();
      return () => { video.pause(); video.removeAttribute('src'); video.load(); };
    }
    retryRef.current = 0;
    setStatus({ phase: 'loading', text: 'Connecting', label: source.label });
    if (source.type === 'hls') {
      const startHls = async () => {
        let Hls;
        try { ({ default: Hls } = await import('hls.js/light')); }
        catch { useLocalFallback('HLS player unavailable · local demo'); return; }
        if (disposed) return;
        if (!Hls.isSupported()) {
          if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = source.url;
            video.load();
            play();
          } else useLocalFallback('HLS unsupported · local demo');
          return;
        }
        const hls = new Hls({ enableWorker: true, lowLatencyMode: true, manifestLoadingMaxRetry: 1, levelLoadingMaxRetry: 1, fragLoadingMaxRetry: 1 });
        hlsRef.current = hls;
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (disposed) return;
          const available = hls.levels.map((level, index) => ({ index, height: level.height, bitrate: level.bitrate }));
          setLevels(available);
          update('connected', 'Live', source.label);
          play();
        });
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (!data.fatal || disposed) return;
          const attempt = ++retryRef.current;
          if (attempt <= 2) {
            update('reconnecting', `Reconnecting · ${attempt}/2`);
            retryTimerRef.current = window.setTimeout(() => hls.startLoad(), attempt * 1300);
          } else useLocalFallback('Public stream unavailable · local demo');
        });
        hls.loadSource(source.url);
        hls.attachMedia(video);
      };
      startHls();
    } else if (source.type === 'webrtc') {
      beginWhep().catch(() => useLocalFallback('WebRTC unavailable · local demo'));
    } else if (source.type === 'mjpeg') {
      if (imageRef.current) imageRef.current.src = source.url;
    } else {
      video.loop = Boolean(source.loop);
      video.src = source.url;
      video.load();
      update('loading', source.classification === 'prerecorded' ? 'Loading prerecorded demo' : 'Connecting', source.label);
      play();
    }

    return () => {
      disposed = true;
      window.clearTimeout(retryTimerRef.current);
      video.pause();
      video.onwaiting = null;
      video.onplaying = null;
      video.oncanplay = null;
      video.onerror = null;
      video.removeAttribute('src');
      video.srcObject = null;
      video.load();
      stopHls();
      whepController?.abort();
      peer?.close();
      if (whepResource) fetch(whepResource, { method: 'DELETE', keepalive: true }).catch(() => {});
    };
  }, [active, source, reconnectToken, fallback]);

  const captureSnapshot = () => {
    const media = source.type === 'mjpeg' && !fallback ? imageRef.current : videoRef.current;
    if (!media || !media.videoWidth && !media.naturalWidth) {
      setStatus(current => ({ ...current, text: 'Snapshot not ready' }));
      return;
    }
    try {
      const canvas = document.createElement('canvas');
      canvas.width = media.videoWidth || media.naturalWidth;
      canvas.height = media.videoHeight || media.naturalHeight;
      canvas.getContext('2d').drawImage(media, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(blob => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `${camera?.id ?? 'camera'}-${Date.now()}.jpg`;
        anchor.click();
        URL.revokeObjectURL(url);
      }, 'image/jpeg', 0.92);
    } catch {
      setStatus(current => ({ ...current, text: 'Snapshot blocked by source CORS' }));
    }
  };

  const chooseQuality = value => {
    const level = Number(value);
    setQuality(level);
    if (hlsRef.current) hlsRef.current.currentLevel = level;
  };
  const retrySource = () => { setFallback(false); retryRef.current = 0; setStatus({ phase: 'loading', text: 'Reconnecting', label: source.label }); setReconnectToken(value => value + 1); };

  return <div ref={rootRef} className={`demo-feed${selected ? ' is-selected' : ''}`} onClick={onClick} onDragOver={event => event.preventDefault()} onDrop={onDrop}>
    <video ref={videoRef} className={`camera-stream-media${source.type === 'mjpeg' && !fallback ? ' is-hidden' : ''}`} muted playsInline autoPlay crossOrigin="anonymous" aria-label={`${camera?.name ?? 'Camera'} video stream`}/>
    {source.type === 'mjpeg' && !fallback && <img ref={imageRef} className="camera-stream-media" crossOrigin="anonymous" alt={`${camera?.name ?? 'Camera'} MJPEG stream`} onLoad={() => setStatus({ phase: 'connected', text: 'Live · MJPEG', label: source.label })} onError={() => { setFallback(true); setStatus({ phase: 'fallback', text: 'MJPEG unavailable · local demo', label: 'Local prerecorded demo clip' }); }}/>}
    <div className="feed-frame-label"><span className={`feed-record-dot${status.phase === 'connected' ? ' is-live' : ''}`}/>{status.label}</div>
    <div className="feed-overlay"><span>{camera?.name ?? 'Select a camera'}</span><span>{camera?.id ?? '—'}</span><span>Demo timestamp</span></div>
    <span className={`feed-connection stream-phase-${status.phase}`}><i/>{status.text}</span>
    {status.phase === 'loading' || status.phase === 'buffering' || status.phase === 'reconnecting' ? <span className="stream-loader" aria-label={status.text}><i/></span> : null}
    <div className="feed-hover-tools">
      <button title="Snapshot" aria-label="Capture snapshot" onClick={event => { event.stopPropagation(); captureSnapshot(); }}><Camera20Regular/></button>
      <button title="Recording is simulated" aria-label="Recording is simulated" onClick={event => event.stopPropagation()}><Record20Regular/></button>
      <button title="Fullscreen" aria-label="Fullscreen" onClick={event => { event.stopPropagation(); (rootRef.current?.requestFullscreen ?? rootRef.current?.webkitRequestFullscreen)?.call(rootRef.current); }}><FullScreenMaximize20Regular/></button>
      {levels.length > 0 && <select className="feed-quality" aria-label="Stream quality" value={quality} onClick={event => event.stopPropagation()} onChange={event => chooseQuality(event.target.value)}><option value={-1}>Auto quality</option>{levels.map(level => <option key={level.index} value={level.index}>{level.height ? `${level.height}p` : `${Math.round(level.bitrate / 1000)} kbps`}</option>)}</select>}
      {fallback && source.type !== 'mp4' && <button className="feed-retry" onClick={event => { event.stopPropagation(); retrySource(); }}>Retry live</button>}
    </div>
  </div>;
}
