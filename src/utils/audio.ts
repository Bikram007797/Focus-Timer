/**
 * Minimal synth for relaxing focus sound (brown/pink noise or rain)
 * created purely via Web Audio API.
 */

let audioCtx: AudioContext | null = null;
let noiseNode: AudioWorkletNode | ScriptProcessorNode | null = null;
let filterNode: BiquadFilterNode | null = null;
let gainNode: GainNode | null = null;

export function startAmbientSound() {
  try {
    if (audioCtx) {
      stopAmbientSound();
    }

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    audioCtx = new AudioContextClass();
    
    // Generate pink-ish / brown noise (sounds like rain / wind)
    const bufferSize = 2 * audioCtx.sampleRate;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Brown noise approximation
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5; // Amplify slightly
    }

    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    // Filter to make it sound deeper (like heavy rain or soft wind)
    filterNode = audioCtx.createBiquadFilter();
    filterNode.type = 'lowpass';
    filterNode.frequency.setValueAtTime(450, audioCtx.currentTime);

    // Dynamic wind modulation (LFO)
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(0.1, audioCtx.currentTime); // very slow 0.1Hz

    const oscGain = audioCtx.createGain();
    oscGain.gain.setValueAtTime(150, audioCtx.currentTime); // modulate filter by 150Hz

    osc.connect(oscGain);
    oscGain.connect(filterNode.frequency); // connect to filter cutoff
    osc.start();

    gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.0, audioCtx.currentTime);
    // Smooth fade in
    gainNode.gain.linearRampToValueAtTime(0.25, audioCtx.currentTime + 2);

    noiseSource.connect(filterNode);
    filterNode.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    noiseSource.start();
  } catch (error) {
    console.warn('Web Audio API not fully supported or blocked by permissions:', error);
  }
}

export function stopAmbientSound() {
  if (gainNode && audioCtx) {
    try {
      const current = audioCtx.currentTime;
      gainNode.gain.setValueAtTime(gainNode.gain.value, current);
      gainNode.gain.linearRampToValueAtTime(0.001, current + 1); // 1s fade out
      setTimeout(() => {
        if (audioCtx) {
          audioCtx.close();
          audioCtx = null;
          gainNode = null;
          filterNode = null;
        }
      }, 1100);
    } catch {
      audioCtx = null;
    }
  } else {
    audioCtx = null;
  }
}

export function playAlertTune() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // A beautiful 5-second chime/alert tune sequence at 100% volume
    // Frequencies: C5, E5, G5, C6, E6, C6, G5, C5 (arpeggio)
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1046.50, 783.99, 523.25];
    const duration = 0.6; // note duration
    const interval = 0.55; // time between note starts (7 * 0.55s = 3.85s start time for last note, ends by 4.45s)

    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();

      osc.type = 'triangle'; // Soothing pure sound
      osc.frequency.setValueAtTime(freq, now + index * interval);

      // Attack
      noteGain.gain.setValueAtTime(0, now + index * interval);
      noteGain.gain.linearRampToValueAtTime(1.0, now + index * interval + 0.05); // 100% Volume
      // Decay / Release
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + index * interval + duration);

      osc.connect(noteGain);
      noteGain.connect(ctx.destination);

      osc.start(now + index * interval);
      osc.stop(now + index * interval + duration);
    });

    // Close AudioContext after notes are fully played
    setTimeout(() => {
      ctx.close();
    }, 6000);
  } catch (error) {
    console.warn('Could not play alert tune:', error);
  }
}

export function playTickSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'sine';
    // Subtle wooden/metallic tick
    osc.frequency.setValueAtTime(1200, now);

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.08, now + 0.002);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.04);

    setTimeout(() => {
      ctx.close();
    }, 100);
  } catch {
    // Audio Context might be blocked or unsupported
  }
}

export function playUnlockSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // Fast, sparkling major-arpeggio chime
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C5, E5, G5, C6, E6
    const noteDuration = 0.3;
    const step = 0.08;

    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * step);

      gainNode.gain.setValueAtTime(0, now + index * step);
      gainNode.gain.linearRampToValueAtTime(0.3, now + index * step + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + index * step + noteDuration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now + index * step);
      osc.stop(now + index * step + noteDuration);
    });

    setTimeout(() => {
      ctx.close();
    }, 1500);
  } catch {
    // Ignored
  }
}

export function playWitherSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // Sad, sliding-down frequency
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(330, now); // E4
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.8); // Drop down to A2

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.25, now + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 1.0);

    setTimeout(() => {
      ctx.close();
    }, 1200);
  } catch {
    // Ignored
  }
}

