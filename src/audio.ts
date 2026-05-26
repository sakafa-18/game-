class SoundEngine {
  private ctx: AudioContext | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private heartbeatTimer: any = null;
  private staticSoundNode: AudioWorkletNode | ScriptProcessorNode | null = null;
  private trackingGain: GainNode | null = null;

  init() {
    if (this.ctx) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
    } catch (e) {
      console.error("Web Audio API not supported", e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playClick() {
    this.init();
    this.resume();
    if (!this.ctx) return;

    // High frequency transient for mechanical button click
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.05);

    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  playFlashlightToggle() {
    this.init();
    this.resume();
    if (!this.ctx) return;

    // Plastic click sound
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc1.frequency.linearRampToValueAtTime(300, this.ctx.currentTime + 0.03);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(50, this.ctx.currentTime);
    osc2.frequency.linearRampToValueAtTime(20, this.ctx.currentTime + 0.03);

    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.04);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(this.ctx.currentTime + 0.04);
    osc2.stop(this.ctx.currentTime + 0.04);
  }

  playPhoneRing() {
    this.init();
    this.resume();
    if (!this.ctx) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(880, this.ctx.currentTime);
    osc1.frequency.setValueAtTime(987, this.ctx.currentTime + 0.1);
    osc1.frequency.setValueAtTime(880, this.ctx.currentTime + 0.2);

    osc2.type = "sine";
    osc2.frequency.setValueAtTime(440, this.ctx.currentTime);
    osc2.frequency.setValueAtTime(494, this.ctx.currentTime + 0.1);
    osc2.frequency.setValueAtTime(430, this.ctx.currentTime + 0.2);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.45);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(this.ctx.currentTime + 0.5);
    osc2.stop(this.ctx.currentTime + 0.5);
  }

  playPhoneVibrate() {
    this.init();
    this.resume();
    if (!this.ctx) return;

    // Low frequency buzzing
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140, this.ctx.currentTime);
    
    // Low pass filter to make it sound muffled/vibrating
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(150, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    gain.gain.setValueAtTime(0, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.4, this.ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(0, this.ctx.currentTime + 0.3);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.4);
  }

  playLootFound() {
    this.init();
    this.resume();
    if (!this.ctx) return;

    // Inspiring retro discovery sound
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(261.63, this.ctx.currentTime); // C4
    osc1.frequency.setValueAtTime(329.63, this.ctx.currentTime + 0.08); // E4
    osc1.frequency.setValueAtTime(392.00, this.ctx.currentTime + 0.16); // G4
    osc1.frequency.setValueAtTime(523.25, this.ctx.currentTime + 0.24); // C5

    osc2.type = "sine";
    osc2.frequency.setValueAtTime(523.25, this.ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(1046.50, this.ctx.currentTime + 0.35);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime + 0.24);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(this.ctx.currentTime + 0.6);
    osc2.stop(this.ctx.currentTime + 0.6);
  }

  playDoorLock() {
    this.init();
    this.resume();
    if (!this.ctx) return;

    // Iron double click (closed/locked feedback)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(80, this.ctx.currentTime);
    osc.frequency.setValueAtTime(60, this.ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.005, this.ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.005, this.ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.25);
  }

  playDoorOpen() {
    this.init();
    this.resume();
    if (!this.ctx) return;

    // Creaking wood sound
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(65, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(82, this.ctx.currentTime + 0.6);

    // Filter creates the structural resonance of a hollow door
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(250, this.ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(150, this.ctx.currentTime + 0.6);
    filter.Q.value = 4;

    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.6);
  }

  // Horror background drone
  startDrone() {
    this.init();
    this.resume();
    if (!this.ctx || this.droneOsc) return;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    // Low rumble
    osc.type = "sawtooth";
    osc.frequency.value = 55; // A1 low note

    // Low pass filtered to make it muddy and atmospheric
    filter.type = "lowpass";
    filter.frequency.value = 140;

    // Slow LFO to sweep filter frequency for movement
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.2; // 0.2 Hz slow wave
    lfoGain.gain.value = 60; // sweep by 60Hz

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    gain.gain.value = 0.12; // persistent low volume

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    lfo.start();
    osc.start();

    this.droneOsc = osc;
    this.droneFilter = filter;
  }

  updateDroneFear(fearLevel: number) {
    // fearLevel is 0 to 1
    if (!this.ctx || !this.droneFilter || !this.droneOsc) return;

    // Crank up background filter cut-off and vibrato speed when scared
    const now = this.ctx.currentTime;
    this.droneFilter.frequency.setTargetAtTime(140 + fearLevel * 300, now, 1.0);
    
    // Add minor second tension osc if close
    if (fearLevel > 0.4 && !this.trackingGain) {
      this.playTensionBeats(fearLevel);
    }
  }

  private playTensionBeats(level: number) {
    if (!this.ctx) return;
    const trackingOsc = this.ctx.createOscillator();
    const trackingGain = this.ctx.createGain();

    trackingOsc.type = "sine";
    // Slightly detuned second note to cause raw acoustic beating (horror tension)
    trackingOsc.frequency.setValueAtTime(56.2, this.ctx.currentTime); 

    trackingGain.gain.setValueAtTime(0.05 * level, this.ctx.currentTime);
    trackingOsc.connect(trackingGain);
    trackingGain.connect(this.ctx.destination);

    trackingOsc.start();
    this.trackingGain = trackingGain;

    setTimeout(() => {
      trackingOsc.stop();
      if (this.trackingGain === trackingGain) this.trackingGain = null;
    }, 4000);
  }

  stopDrone() {
    if (this.droneOsc) {
      try {
        this.droneOsc.stop();
        this.droneOsc.disconnect();
      } catch (e) {}
      this.droneOsc = null;
      this.droneFilter = null;
    }
  }

  // Dynamic heartbeat synth - starts beating, interval depends on fear Level
  startHeartbeatLoop(getFearLevel: () => number) {
    this.stopHeartbeatLoop();
    this.init();
    this.resume();

    const beat = () => {
      if (!this.ctx) return;
      const fear = getFearLevel(); // 0 to 1
      
      // Heartbeat sound (double thump)
      const now = this.ctx.currentTime;
      const t1 = oscThump(this.ctx, 42, 0.25, now);
      const t2 = oscThump(this.ctx, 36, 0.22, now + 0.12);

      // Recurse with speed depending on fear level
      // Normal: 1.2s interval. Panicked: 0.35s interval.
      const interval = 1200 - fear * 850;
      this.heartbeatTimer = setTimeout(beat, interval);
    };

    const oscThump = (ctx: AudioContext, freq: number, duration: number, startAt: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const lpf = ctx.createBiquadFilter();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startAt);
      osc.frequency.exponentialRampToValueAtTime(10, startAt + duration);

      lpf.type = "lowpass";
      lpf.frequency.setValueAtTime(100, startAt);

      gain.gain.setValueAtTime(0.25, startAt);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);

      osc.connect(lpf);
      lpf.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startAt);
      osc.stop(startAt + duration);
    };

    beat();
  }

  stopHeartbeatLoop() {
    if (this.heartbeatTimer) {
      clearTimeout(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  // Plays a bone-chilling jumpscare static scream
  playJumpscare() {
    this.init();
    this.resume();
    if (!this.ctx) return;

    // Combines multiple terrifying synthesis elements:
    // 1. Extreme resonant metal drone
    // 2. White noise burst (filtered screaming)
    // 3. Falling heavy low sweep
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    osc1.type = "sawtooth";
    osc1.frequency.setValueAtTime(150, now);
    osc1.frequency.linearRampToValueAtTime(800, now + 0.4);
    osc1.frequency.exponentialRampToValueAtTime(40, now + 1.2);

    const osc2 = this.ctx.createOscillator();
    osc2.type = "square";
    osc2.frequency.setValueAtTime(190,  now);
    osc2.frequency.linearRampToValueAtTime(1200, now + 0.35);

    // Construct white noise buffer manually to avoid files
    const bufferSize = this.ctx.sampleRate * 1.5; // 1.5 seconds
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = "peaking";
    noiseFilter.frequency.setValueAtTime(400, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(3500, now + 0.3);
    noiseFilter.Q.value = 8;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.6, now);
    gain.gain.linearRampToValueAtTime(0.5, now + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

    osc1.connect(gain);
    osc2.connect(gain);
    noise.connect(noiseFilter);
    noiseFilter.connect(gain);

    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    noise.start(now);

    osc1.stop(now + 1.5);
    osc2.stop(now + 1.5);
    noise.stop(now + 1.5);
  }

  stopAll() {
    this.stopDrone();
    this.stopHeartbeatLoop();
  }
}

export const sfx = new SoundEngine();
