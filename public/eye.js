// Webcam in, body points out. The tracker runs in this tab and no picture is sent anywhere.
const BONES = [[11, 12], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [11, 13], [13, 15], [12, 14], [14, 16]];

// onLost: the camera was unplugged, or something else took it.
export async function openEye(canvas, onPoints, onLost = () => {}) {
  // Ask for the shape the sensor really has, or the browser cuts the sides off: phones are 4:3, laptop cameras are 16:9.
  const phone = matchMedia('(pointer:coarse)').matches;
  const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: phone ? 960 : 720 }, frameRate: { ideal: 30 }, facingMode: 'user' } });
  // Some phones start the front camera zoomed in.
  const track = stream.getVideoTracks()[0], zoom = track.getCapabilities?.().zoom;
  if (zoom) await track.applyConstraints({ advanced: [{ zoom: zoom.min }] }).catch(() => {});
  const v = document.createElement('video');
  v.srcObject = stream;
  v.muted = v.playsInline = true;
  const stop = () => stream.getTracks().forEach((t) => t.stop());
  let pose;
  try {
    await v.play();
    if (!window.Pose)
      await new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = 'pose/pose.js';
        s.onload = ok;
        s.onerror = () => no(new Error('The body tracker did not load'));
        document.head.append(s);
      });
    pose = new window.Pose({ locateFile: (f) => new URL('pose/' + (window.POSE_NAMES?.[f] || f), document.baseURI).href });
    pose.setOptions({ modelComplexity: 1, smoothLandmarks: true, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
  } catch (e) {
    stop();
    throw e;
  }
  const g = canvas.getContext('2d');
  let live = true, tone = '#fbf0d8', took = [], light = false, every = 55; // every: milliseconds from one look at you to the next
  pose.onResults((r) => {
    if (!live) return;
    const W = canvas.width, H = canvas.height, vw = v.videoWidth, vh = v.videoHeight, k = Math.min(W / vw, H / vh);
    const ox = (W - vw * k) / 2, oy = (H - vh * k) / 2, p = r.poseLandmarks;
    g.fillStyle = '#1f4a63';
    g.fillRect(0, 0, W, H);
    g.save();
    g.translate(W, 0);
    g.scale(-1, 1);
    g.drawImage(v, ox, oy, vw * k, vh * k);
    if (p) {
      const at = (i) => [ox + p[i].x * vw * k, oy + p[i].y * vh * k];
      g.lineCap = 'round';
      for (const [width, colour] of [[W / 70, '#4a2418'], [W / 125, tone]]) {
        g.lineWidth = width;
        g.strokeStyle = colour;
        for (const [a, b] of BONES)
          if (p[a].visibility > 0.5 && p[b].visibility > 0.5) {
            g.beginPath();
            g.moveTo(...at(a));
            g.lineTo(...at(b));
            g.stroke();
          }
      }
    }
    g.restore();
    // one bad frame must not stop the camera for the rest of the round
    try { onPoints(p, r.poseWorldLandmarks, vw / vh); } catch (e) { console.error(e); }
  });
  const loop = async () => {
    if (!live) return;
    const t = performance.now();
    if (!document.hidden) {
      // one frame the tracker cannot read must not end the round
      try { await pose.send({ image: v }); } catch (e) { if (live) console.warn(e); }
      // The full tracker follows hands and people on the floor better. A slow device gets the light one. A fast one follows you, and shows your picture, more often.
      if (!light && took.push(performance.now() - t) === 40) { const usual = took.sort((a, b) => a - b)[20]; if (usual > 120) { light = true; pose.setOptions({ modelComplexity: 0 }); } else if (usual < 18) every = 34; }
    }
    setTimeout(loop, Math.max(4, every - (performance.now() - t)));
  };
  await pose.send({ image: v });
  track.addEventListener('ended', () => { if (live) onLost(); });
  loop();
  return { get aspect() { return v.videoWidth / v.videoHeight || 4 / 3; }, get slow() { return light; }, tone: (c) => (tone = c), close() { live = false; stop(); pose.close?.(); } };
}
