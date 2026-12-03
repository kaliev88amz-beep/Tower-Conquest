import { ProjectileType } from './types';

/**
 * Web Audio синтезатор звуков и музыки для Tower Conquest
 * Работает автономно без внешних mp3 файлов, оптимизирован под Safari iOS и Desktop
 */

class SoundManager {
  private ctx: AudioContext | null = null;
  private soundEnabled: boolean = true;
  private musicEnabled: boolean = true;
  private vibrationEnabled: boolean = true;
  private musicGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private musicInterval: number | null = null;
  private musicStep: number = 0;
  private isUnlocked: boolean = false;

  constructor() {
    // AudioContext откладывается до первого пользовательского жеста (требование iOS)
  }

  public isAudioRunning(): boolean {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  public initOnUserGesture(): void {
    try {
      // На iOS (Safari 16.4+ / 17+ / 18+) переключаем аудио-сессию в playback,
      // чтобы звук работал в PWA и при включённом беззвучном переключателе сбоку
      const nav = navigator as unknown as { audioSession?: { type: string } };
      if (nav.audioSession && nav.audioSession.type !== 'playback') {
        nav.audioSession.type = 'playback';
      }

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.55;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicEnabled ? 0.14 : 0;
        this.musicGain.connect(this.ctx.destination);

        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible' && this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
        });
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      // Проигрываем пустой 1-сэмпловый буфер внутри жеста — обязательный триггер разблокировки в iOS WebKit
      if (!this.isUnlocked || this.ctx.state !== 'running') {
        const silentBuffer = this.ctx.createBuffer(1, 1, 22050);
        const source = this.ctx.createBufferSource();
        source.buffer = silentBuffer;
        source.connect(this.ctx.destination);
        source.start(0);
      }

      this.isUnlocked = this.ctx.state === 'running';

      if (this.musicEnabled && !this.musicInterval) {
        this.startMusic();
      }
    } catch {
      // Audio not supported or blocked
    }
  }

  public setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (this.musicGain) {
      this.musicGain.gain.value = enabled ? 0.14 : 0;
    }
    if (enabled && this.ctx && !this.musicInterval) {
      this.startMusic();
    } else if (!enabled && this.musicInterval) {
      window.clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  public setVibrationEnabled(enabled: boolean): void {
    this.vibrationEnabled = enabled;
  }

  public vibrate(pattern: number | number[]): void {
    if (!this.vibrationEnabled || typeof navigator === 'undefined') return;
    try {
      if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore vibration errors
    }
  }

  // --- Звуковые эффекты ---

  /** Отправка колонны солдат */
  public playSend(): void {
    if (!this.soundEnabled || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.12);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.16);

      this.vibrate(12);
    } catch {
      // Silent fail
    }
  }

  /** Удар в бою / осада */
  public playHit(): void {
    if (!this.soundEnabled || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.08);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.09);
    } catch {
      // Silent fail
    }
  }

  /** Захват башни (торжественный резонанс) */
  public playCapture(): void {
    if (!this.soundEnabled || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      [330, 440, 660].forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);

        gain.gain.setValueAtTime(0.25, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.35);

        osc.connect(gain);
        gain.connect(this.masterGain!);

        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.36);
      });

      this.vibrate([30, 40, 50]);
    } catch {
      // Silent fail
    }
  }

  /** Повышение уровня башни */
  public playLevelUp(): void {
    if (!this.soundEnabled || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0.2, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.4);

        osc.connect(gain);
        gain.connect(this.masterGain!);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.42);
      });

      this.vibrate(25);
    } catch {
      // Silent fail
    }
  }

  /** Выстрелы оборонительных ярусов башен */
  public playShoot(type: ProjectileType): void {
    if (!this.soundEnabled || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      if (type === 'arrow') {
        // Свист стрелы
        osc.type = 'sine';
        osc.frequency.setValueAtTime(900, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.14);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (type === 'spear') {
        // Тяжелый щелчок тетивы баллисты и свист
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.22);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.24);
      } else if (type === 'boulder') {
        // Запуск камня и гулкий грохот
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(35, now + 0.35);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.4);
        this.vibrate(35);
      } else if (type === 'bullet') {
        // Пулеметная очередь
        osc.type = 'square';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (type === 'lightning') {
        // Электрический разряд Теслы
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1250, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.16);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.19);
      } else if (type === 'laser') {
        // Лазерный импульс
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.2);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.23);
      } else {
        // Пушечный / ракетный выстрел
        osc.type = 'square';
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.36);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.42);
        this.vibrate([35, 15, 45]);
      }
    } catch {
      // Silent fail
    }
  }

  /** Взрыв мины на дороге */
  public playMineExplosion(): void {
    if (!this.soundEnabled || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.32);

      gain.gain.setValueAtTime(0.38, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.36);
      this.vibrate([45, 25, 45]);
    } catch {
      // Silent fail
    }
  }

  /** Победный марш */
  public playVictory(): void {
    if (!this.soundEnabled || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.15);

        gain.gain.setValueAtTime(0.28, now + idx * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.15 + 0.5);

        osc.connect(gain);
        gain.connect(this.masterGain!);

        osc.start(now + idx * 0.15);
        osc.stop(now + idx * 0.15 + 0.55);
      });

      this.vibrate([100, 50, 100, 50, 200]);
    } catch {
      // Silent fail
    }
  }

  /** Поражение */
  public playDefeat(): void {
    if (!this.soundEnabled || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [330, 311.13, 293.66, 220];
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + idx * 0.2);

        gain.gain.setValueAtTime(0.22, now + idx * 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.2 + 0.6);

        osc.connect(gain);
        gain.connect(this.masterGain!);

        osc.start(now + idx * 0.2);
        osc.stop(now + idx * 0.2 + 0.65);
      });

      this.vibrate([200, 100, 300]);
    } catch {
      // Silent fail
    }
  }

  /** Простой щелчок интерфейса */
  public playClick(): void {
    if (!this.soundEnabled) return;
    if (!this.ctx || this.ctx.state !== 'running') {
      this.initOnUserGesture();
    }
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // Silent fail
    }
  }

  // --- Фоновая тактическая музыка (легкий процедурный саундтрек) ---

  private startMusic(): void {
    if (this.musicInterval) return;

    // Гармоническая последовательность для боевой стратегии (Dm - Bb - C - Am)
    const chords = [
      [146.83, 220.0, 261.63], // Dm
      [116.54, 174.61, 233.08], // Bb
      [130.81, 196.0, 261.63], // C
      [110.0, 164.81, 220.0], // Am
    ];

    const bassNotes = [73.42, 58.27, 65.41, 55.0];

    this.musicInterval = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || !this.musicGain || this.ctx.state !== 'running') return;

      try {
        const now = this.ctx.currentTime;
        const chordIdx = Math.floor(this.musicStep / 4) % chords.length;
        const noteIdx = this.musicStep % 4;

        // Басовая пульсация на каждую 1-ю и 3-ю долю
        if (noteIdx === 0 || noteIdx === 2) {
          const bassOsc = this.ctx.createOscillator();
          const bassGain = this.ctx.createGain();
          bassOsc.type = 'triangle';
          bassOsc.frequency.setValueAtTime(bassNotes[chordIdx], now);
          bassGain.gain.setValueAtTime(0.18, now);
          bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
          bassOsc.connect(bassGain);
          bassGain.connect(this.musicGain);
          bassOsc.start(now);
          bassOsc.stop(now + 0.58);
        }

        // Атмосферный арпеджио пассаж
        const curChord = chords[chordIdx];
        const leadFreq = curChord[noteIdx % curChord.length] * (noteIdx === 3 ? 2 : 1);
        const leadOsc = this.ctx.createOscillator();
        const leadGain = this.ctx.createGain();
        leadOsc.type = 'sine';
        leadOsc.frequency.setValueAtTime(leadFreq, now);
        leadGain.gain.setValueAtTime(0.06, now);
        leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        leadOsc.connect(leadGain);
        leadGain.connect(this.musicGain);
        leadOsc.start(now);
        leadOsc.stop(now + 0.4);

        this.musicStep = (this.musicStep + 1) % 16;
      } catch {
        // Music tick safe
      }
    }, 450);
  }
}

export const soundManager = new SoundManager();
