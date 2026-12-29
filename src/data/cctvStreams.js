export const localDemoStream = Object.freeze({
  id: 'local-cctv-demo',
  type: 'mp4',
  url: '/media/cctv-demo.mp4',
  classification: 'prerecorded',
  label: 'Local prerecorded demo clip',
  loop: true,
});

export const cameraStreamSources = Object.freeze({
  'CAM-001': Object.freeze({
    id: 'public-cam1',
    type: 'hls',
    url: 'https://webcams.nyecom.net/memfs/cam1.m3u8',
    classification: 'public-live',
    label: 'Public live stream · Camera 1',
    fallback: localDemoStream,
  }),
  'CAM-002': Object.freeze({
    id: 'public-teststream',
    type: 'hls',
    url: 'https://webcams.nyecom.net/memfs/teststream.m3u8',
    classification: 'public-live',
    label: 'Public live test stream',
    fallback: localDemoStream,
  }),
});

export function getCameraStreamConfig(camera) {
  if (!camera) return localDemoStream;
  return cameraStreamSources[camera.id] ?? localDemoStream;
}
