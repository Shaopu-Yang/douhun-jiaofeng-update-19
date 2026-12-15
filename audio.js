"use strict";

const gameAudio = (() => {
 const tracks = {
  menu: "assets/audio/menu.mp3",
  select: "assets/audio/select.mp3",
  battle: "assets/audio/battle.mp3",
  victory: "assets/audio/victory.mp3"
 };
 const voices = {
  fire: ["sawtooth", 210, 75, 1.0],
  tech: ["square", 485, 128, .28],
  light: ["triangle", 570, 880, .16],
  wind: ["sine", 290, 760, .8],
  water: ["sine", 420, 155, .38],
  cosmos: ["triangle", 830, 165, .18],
  shadow: ["sawtooth", 150, 49, .48]
 };
 const music = new Audio();
 music.preload = "auto";
 music.volume = .3;
 let track = null;
 let paused = false;
 let replay = null;
 let context, master, noiseBuffer;
 let effectsVolume = .7;

 function playMusic() {
  if (!paused && track && replay === null && music.paused) {
   music.play().catch(() => {});
  }
 }

 function selectTrack(next) {
  if (next === track) return;
  clearTimeout(replay);
  replay = null;
  music.pause();
  track = next;
  if (track) {
   music.src = tracks[track];
   playMusic();
  } else {
   music.removeAttribute("src");
   music.load();
  }
 }

 music.addEventListener("ended", () => {
  if (!track || replay !== null) return;
  music.currentTime = 0;
  replay = setTimeout(() => {
   replay = null;
   playMusic();
  }, 5000);
 });

 function unlock() {
  playMusic();
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) return;
  if (!context) {
   context = new AudioEngine();
   master = context.createGain();
   master.gain.value = effectsVolume;
   master.connect(context.destination);
   noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
   const samples = noiseBuffer.getChannelData(0);
   for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  if (context.state === "suspended") context.resume().catch(() => {});
 }

 function envelope(source, time, duration, volume, filter) {
  const gain = context.createGain();
  gain.gain.setValueAtTime(.001, time);
  gain.gain.exponentialRampToValueAtTime(volume, time + .008);
  gain.gain.exponentialRampToValueAtTime(.001, time + duration);
  if (filter) {
   source.connect(filter);
   filter.connect(gain);
  } else {
   source.connect(gain);
  }
  gain.connect(master);
  source.start(time);
  source.stop(time + duration);
 }

 function tone(wave, start, end, time, duration, volume) {
  const oscillator = context.createOscillator();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(start, time);
  oscillator.frequency.exponentialRampToValueAtTime(end, time + duration);
  envelope(oscillator, time, duration, volume);
 }

 function noise(frequency, time, duration, volume) {
  const source = context.createBufferSource();
  source.buffer = noiseBuffer;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = frequency;
  envelope(source, time, duration, volume, filter);
 }

 function playEffect(kind, style = "fire") {
  if (!context || context.state === "closed" || effectsVolume === 0) return;
  const now = context.currentTime;
  if (kind === "ui") {
   tone("triangle", 580, 820, now, .075, .13);
   return;
  }
  if (kind === "fight" || kind === "ko") {
   const knockout=kind==="ko";
   tone("triangle",knockout?290:440,knockout?92:660,now,.3,.22);
   tone("sine",knockout?142:553,knockout?54:825,now+.09,.28,.16);
   noise(knockout?500:1800,now,.2,.16);
   return;
  }
  if (kind === "step") {
   noise(240, now, .077, .18);
   tone("sine", 100, 49, now, .071, .11);
   return;
  }
  if (kind === "hit" || kind === "block") {
   noise(kind === "hit" ? 390 : 1390, now, .15, .31);
   tone("triangle", kind === "hit" ? 149 : 620, kind === "hit" ? 47 : 290, now, .16, .18);
   return;
  }

  const [wave, start, end, texture] = voices[style] || voices.fire;
  const duration = kind === "super" ? .88 : kind === "ultimate" ? .62 : kind === "skill" ? .31 : .14;
  tone(wave, start, end, now, duration, .18);
  noise(440 + start * 1.2, now, duration * .75, .06 + texture * .12);
  if (kind !== "attack") tone("sine", start * 1.5, end * 1.3, now + .055, duration * .82, .11);
 }

 return {
  selectTrack,
  unlock,
  playEffect,
  setPaused(value) {
   paused = value;
   if (paused) music.pause();
   else playMusic();
  },
  setMusicVolume(value) { music.volume = value; },
  setEffectsVolume(value) {
   effectsVolume = value;
   if (master) master.gain.value = value;
  }
 };
})();
