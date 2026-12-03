// Ton am Ende der Pause und Bildschirm wach halten während des Trainings.

let audio: AudioContext | null = null

// Muss bei einem Tipp aufgerufen werden, sonst darf iOS später keinen Ton abspielen.
export function unlockAudio() {
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
  } catch {
    audio = null
  }
}

export function beep() {
  navigator.vibrate?.([200, 100, 200])
  if (!audio) return
  const t = audio.currentTime
  for (const [i, freq] of [880, 1175].entries()) {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, t + i * 0.22)
    gain.gain.exponentialRampToValueAtTime(0.4, t + i * 0.22 + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.22 + 0.2)
    osc.connect(gain).connect(audio.destination)
    osc.start(t + i * 0.22)
    osc.stop(t + i * 0.22 + 0.21)
  }
}

let lock: WakeLockSentinel | null = null
let wanted = false

async function acquire() {
  if (!wanted || lock || document.visibilityState !== 'visible') return
  try {
    lock = (await navigator.wakeLock?.request('screen')) ?? null
    lock?.addEventListener('release', () => (lock = null))
  } catch {
    lock = null
  }
}

document.addEventListener('visibilitychange', () => void acquire())

export function keepScreenOn(on: boolean) {
  wanted = on
  if (on) void acquire()
  else {
    void lock?.release()
    lock = null
  }
}
