/* maumdaero 드로잉 - 단계별 짧은 동영상 플레이어 (canvas 기반, 녹화 지원) */
class MDPlayer {
  constructor(canvas, opts = {}) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.obj = null;
    this.model = null;
    this.t = 0;
    this.playing = false;
    this.speed = 1;
    this.loop = false;
    this.fxT = 0;
    this.active = false;
    this.recording = false;
    this.badge = opts.badge !== false;
    this.range = null; // [start, end] 구간 반복 재생
    this.onTick = null;
    this.onEnd = null;
  }
  load(obj) {
    this.obj = obj;
    this.model = MDEngine.build(obj);
    this.t = 0;
    this.playing = false;
    this.draw();
  }
  get total() { return this.model ? this.model.total : 0; }
  start() {
    if (this.active) return;
    this.active = true;
    let last = performance.now();
    const step = (now) => {
      if (!this.active) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      this.fxT += dt;
      if (this.playing) {
        this.t += dt * this.speed;
        const end = this.range ? this.range[1] : this.total;
        if (this.t >= end) {
          if (this.range) this.t = this.range[0];
          else if (this.loop && !this.recording) this.t = 0;
          else { this.t = end; this.playing = false; if (this.onEnd) this.onEnd(); }
        }
      }
      this.draw();
      if (this.onTick) this.onTick(this.t);
      this._raf = requestAnimationFrame(step);
    };
    this._raf = requestAnimationFrame(step);
  }
  stop() { this.active = false; cancelAnimationFrame(this._raf); }
  play() { if (!this.range && this.t >= this.total) this.t = 0; this.playing = true; }
  pause() { this.playing = false; }
  toggle() { this.playing ? this.pause() : this.play(); }
  seek(t) { this.t = Math.max(0, Math.min(this.total, t)); this.draw(); }
  draw() {
    if (!this.obj) return;
    MDEngine.render(this.ctx, this.obj, this.t, { scale: this.c.width / 400, cursor: true, badge: this.badge, fxTime: this.fxT });
  }
  static supportsRecording() {
    return !!(HTMLCanvasElement.prototype.captureStream && window.MediaRecorder);
  }
  async record() {
    if (!MDPlayer.supportsRecording()) throw new Error('unsupported');
    const types = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
    const mime = types.find((t) => MediaRecorder.isTypeSupported(t)) || '';
    const stream = this.c.captureStream(30);
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 4e6 } : {});
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise((res) => (rec.onstop = res));
    this.recording = true;
    this.range = null;
    this.t = 0;
    rec.start(250);
    this.playing = true;
    await new Promise((res) => {
      const prev = this.onEnd;
      this.onEnd = () => { this.onEnd = prev; res(); };
    });
    rec.stop();
    await stopped;
    this.recording = false;
    stream.getTracks().forEach((tr) => tr.stop());
    const type = mime.split(';')[0] || 'video/webm';
    return { blob: new Blob(chunks, { type }), ext: type.includes('mp4') ? 'mp4' : 'webm' };
  }
}
window.MDPlayer = MDPlayer;
