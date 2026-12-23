import type { MonsterSpeciesId } from './types';

export type SfxName =
  | 'spell_cast'
  | 'monster_caught'
  | 'monster_appear'
  | 'monster_banish'
  | 'coin'
  | 'error'
  | 'click'
  | 'key_tap'
  | 'footstep'
  | 'snow_footstep'
  | 'winter_sparkle'
  | 'winter_glow'
  | 'shop_buy'
  | 'level_up'
  | 'gift_deliver';

const WAV_SFX: SfxName[] = ['coin', 'error', 'click', 'shop_buy', 'level_up'];

// Mysterious 64-step (8-bar, 8th-note) enchanting witch's cottage progression in D minor / Dorian
// Chords change every 8 steps (1 bar): Dm9 -> Dm9 -> Bbmaj7#11 -> Bbmaj7 -> Gm9 -> Gm7 -> Asus4 -> A7
interface ChordBar {
  bass: number;
  fifth: number;
  pad: number[];
  arp: number[];
}

const BGM_BARS: ChordBar[] = [
  // Bar 1: Dm9
  { bass: 38, fifth: 45, pad: [50, 57, 64, 65], arp: [50, 57, 62, 64, 65, 64, 62, 57] },
  // Bar 2: Dm9 (upper color)
  { bass: 38, fifth: 45, pad: [50, 57, 60, 64], arp: [50, 57, 60, 64, 69, 64, 60, 57] },
  // Bar 3: Bbmaj7#11 (Lydian mystery)
  { bass: 34, fifth: 41, pad: [46, 53, 57, 64], arp: [46, 53, 57, 62, 64, 62, 57, 53] },
  // Bar 4: Bbmaj7
  { bass: 34, fifth: 41, pad: [46, 53, 57, 62], arp: [46, 53, 58, 62, 65, 62, 58, 53] },
  // Bar 5: Gm9
  { bass: 43, fifth: 38, pad: [43, 50, 58, 62], arp: [43, 50, 55, 58, 65, 58, 55, 50] },
  // Bar 6: Gm7 -> C9 color
  { bass: 43, fifth: 48, pad: [43, 52, 58, 62], arp: [43, 50, 55, 60, 64, 60, 55, 50] },
  // Bar 7: Asus4
  { bass: 45, fifth: 40, pad: [45, 52, 57, 62], arp: [45, 52, 57, 62, 64, 62, 57, 52] },
  // Bar 8: A7 (mysterious harmonic minor pull back to Dm)
  { bass: 45, fifth: 40, pad: [45, 52, 55, 61], arp: [45, 52, 55, 61, 64, 61, 55, 52] },
];

// Haunting, whimsical celesta/bell melody (64 eighth-note steps)
const BGM_MELODY: Array<number | null> = [
  // Bar 1 (Dm9)
  74, null, 76, 77, 81, null, 76, null,
  // Bar 2 (Dm9)
  77, null, 76, 74, 72, null, 69, null,
  // Bar 3 (Bbmaj7#11)
  74, null, 76, 81, 79, null, 76, null,
  // Bar 4 (Bbmaj7)
  77, null, 74, null, 72, 74, 76, null,
  // Bar 5 (Gm9)
  79, null, 77, 74, 77, null, 74, 70,
  // Bar 6 (Gm7/C)
  72, null, 74, 76, 79, null, 76, null,
  // Bar 7 (Asus4)
  74, null, 76, 77, 76, null, 74, null,
  // Bar 8 (A7 -> resolution)
  73, null, 76, null, 81, null, 79, null,
];

// Subtle counter-melody / distant enchanted wind chimes (64 steps)
const BGM_CHIMES: Array<number | null> = [
  null, null, null, null, null, 88, null, null,
  null, null, null, null, null, null, 86, null,
  null, null, null, null, null, 93, null, null,
  null, null, null, 88, null, null, null, null,
  null, null, null, null, null, 89, null, null,
  null, null, null, null, null, null, 88, null,
  null, null, null, null, null, 86, null, null,
  null, null, null, 85, null, null, 88, null,
];

export type MusicTheme = 'home' | 'school' | 'castle' | 'market' | 'christmas' | 'winter' | 'trophy';

// Cozy, cheerful Christmas Party progression in F major (64 steps / 8 bars, ~110 BPM)
// F -> C/E -> Dm7 -> Bbmaj7 -> F -> Gm7 -> C7 -> F (warm twinkling holiday celesta & sleigh bells!)
const CHRISTMAS_BGM_BARS: ChordBar[] = [
  // Bar 1: F major
  { bass: 41, fifth: 48, pad: [53, 57, 60, 65], arp: [53, 57, 60, 65, 69, 65, 60, 57] },
  // Bar 2: C/E
  { bass: 40, fifth: 48, pad: [52, 55, 60, 64], arp: [55, 60, 64, 67, 72, 67, 64, 60] },
  // Bar 3: Dm7
  { bass: 38, fifth: 45, pad: [50, 53, 57, 60], arp: [53, 57, 60, 65, 69, 65, 60, 57] },
  // Bar 4: Bbmaj7
  { bass: 34, fifth: 41, pad: [46, 53, 57, 62], arp: [53, 58, 62, 65, 69, 65, 62, 58] },
  // Bar 5: F major
  { bass: 41, fifth: 48, pad: [53, 57, 60, 65], arp: [57, 60, 65, 69, 72, 69, 65, 60] },
  // Bar 6: Gm7
  { bass: 43, fifth: 38, pad: [50, 55, 58, 62], arp: [55, 58, 62, 65, 70, 65, 62, 58] },
  // Bar 7: C7
  { bass: 36, fifth: 43, pad: [48, 52, 55, 58], arp: [52, 55, 58, 64, 67, 64, 58, 55] },
  // Bar 8: F major (merry cadence)
  { bass: 41, fifth: 48, pad: [53, 57, 60, 65], arp: [53, 57, 60, 65, 69, 72, 69, 65] },
];

// Cheerful original celesta & glockenspiel holiday carol melody (64 steps)
const CHRISTMAS_BGM_MELODY: Array<number | null> = [
  // Bar 1 (F)
  72, null, 77, 79, 81, null, 77, null,
  // Bar 2 (C/E)
  79, null, 76, 72, 74, null, 72, null,
  // Bar 3 (Dm7)
  74, null, 77, 81, 84, null, 81, 77,
  // Bar 4 (Bbmaj7)
  79, null, 77, 74, 70, null, 74, null,
  // Bar 5 (F)
  72, null, 77, 81, 84, null, 81, null,
  // Bar 6 (Gm7)
  82, null, 79, 77, 74, null, 79, null,
  // Bar 7 (C7)
  76, null, 79, 82, 81, null, 79, 76,
  // Bar 8 (F)
  77, null, 81, null, 77, null, null, null,
];

const CHRISTMAS_BGM_BELLS: Array<number | null> = [
  null, null, 89, null, null, null, 84, null,
  null, null, 91, null, null, null, 88, null,
  null, null, 93, null, null, null, 89, null,
  null, null, 86, null, null, null, 82, null,
  null, null, 96, null, null, null, 93, null,
  null, null, 94, null, null, null, 91, null,
  null, null, 91, null, null, null, 88, null,
  null, null, 89, null, 93, null, 96, null,
];

// Majestic Baroque Royal Court progression in D major (64 steps / 8 bars, ~104 BPM)
// D -> A/C# -> Bm -> F#m -> G -> D/F# -> Em7 -> A7 (classic courtly royal cadence)
const CASTLE_BGM_BARS: ChordBar[] = [
  // Bar 1: D major (stately opening)
  { bass: 38, fifth: 45, pad: [50, 57, 62, 66], arp: [62, 66, 69, 74, 69, 66, 69, 74] },
  // Bar 2: A/C# (regal step down in bass)
  { bass: 37, fifth: 45, pad: [49, 57, 61, 64], arp: [61, 64, 69, 73, 69, 64, 69, 73] },
  // Bar 3: Bm7 (noble warmth)
  { bass: 35, fifth: 42, pad: [47, 54, 59, 62], arp: [59, 62, 66, 71, 66, 62, 66, 71] },
  // Bar 4: F#m (courtly elegance)
  { bass: 42, fifth: 37, pad: [54, 57, 61, 66], arp: [57, 61, 66, 69, 66, 61, 66, 69] },
  // Bar 5: G major (grand royal lift)
  { bass: 43, fifth: 38, pad: [55, 59, 62, 67], arp: [59, 62, 67, 71, 74, 71, 67, 62] },
  // Bar 6: D/F# (triumphant return)
  { bass: 42, fifth: 38, pad: [54, 57, 62, 66], arp: [57, 62, 66, 69, 74, 69, 66, 62] },
  // Bar 7: Em7 (baroque pre-cadence)
  { bass: 40, fifth: 47, pad: [52, 55, 59, 64], arp: [59, 64, 67, 71, 67, 64, 67, 71] },
  // Bar 8: A7 (royal dominant fanfare turnaround)
  { bass: 45, fifth: 40, pad: [52, 55, 61, 64], arp: [57, 61, 64, 69, 73, 76, 73, 69] },
];

// Regal Baroque courtly melody (harpsichord + royal celesta lead, 64 steps)
const CASTLE_BGM_MELODY: Array<number | null> = [
  // Bar 1 (D): royal trumpet-like fanfare opening
  74, null, 74, 78, 81, null, 78, 74,
  // Bar 2 (A/C#): graceful baroque descent
  73, null, 76, 73, 69, null, 73, null,
  // Bar 3 (Bm): noble arch
  71, null, 74, 78, 83, null, 78, 74,
  // Bar 4 (F#m): stately turn
  73, null, 74, 73, 69, null, null, null,
  // Bar 5 (G): soaring royal hall phrase
  79, null, 78, 79, 83, null, 79, 74,
  // Bar 6 (D/F#): shining answer
  78, null, 76, 74, 81, null, 78, null,
  // Bar 7 (Em7): courtly ornament
  76, null, 79, 78, 76, null, 74, 71,
  // Bar 8 (A7 -> D): grand royal flourish
  73, null, 76, 79, 81, null, 85, null,
];

// Gentle regal French Horn fanfare chords / counter-melody (64 steps)
const CASTLE_BGM_HORN: Array<number[] | null> = [
  // Bar 1: D5 noble horn call
  [50, 57, 62], null, null, null, [57, 62], null, null, null,
  // Bar 2: A major horn answer
  [49, 57, 61], null, null, null, null, null, null, null,
  // Bar 3: Bm horn swell
  [47, 54, 59], null, null, null, [54, 59], null, null, null,
  // Bar 4: F#m horn cadence
  [54, 57, 61], null, null, null, null, null, null, null,
  // Bar 5: G major grand horn swell
  [55, 59, 62], null, null, null, [59, 67], null, null, null,
  // Bar 6: D/F# warm horn chord
  [54, 57, 62], null, null, null, null, null, null, null,
  // Bar 7: Em7 horn build
  [52, 59, 64], null, null, null, [55, 59], null, null, null,
  // Bar 8: A7 royal fanfare cadence
  [52, 57, 61], null, null, null, [57, 61, 64], null, [55, 61], null,
];

const CASTLE_BGM_BELLS: Array<number | null> = [
  null, null, null, null, 93, null, null, null,
  null, null, null, null, 88, null, null, null,
  null, null, null, null, 95, null, null, null,
  null, null, null, null, 90, null, null, null,
  null, null, null, null, 95, null, null, null,
  null, null, null, null, 93, null, null, null,
  null, null, null, null, 91, null, null, null,
  null, null, null, null, 93, null, 97, null,
];

// Cheerful, cozy town-square Market progression in G major (64 steps / 8 bars, ~112 BPM)
// G -> D/F# -> Em7 -> Cmaj7 -> G -> Am7 -> D7 -> G
const MARKET_BGM_BARS: ChordBar[] = [
  { bass: 43, fifth: 50, pad: [55, 59, 62, 67], arp: [55, 59, 62, 67, 71, 67, 62, 59] },
  { bass: 42, fifth: 50, pad: [54, 57, 62, 66], arp: [54, 57, 62, 66, 69, 66, 62, 57] },
  { bass: 40, fifth: 47, pad: [52, 55, 59, 62], arp: [52, 55, 59, 64, 67, 64, 59, 55] },
  { bass: 36, fifth: 43, pad: [48, 52, 55, 59], arp: [48, 52, 55, 60, 64, 60, 55, 52] },
  { bass: 43, fifth: 50, pad: [55, 59, 62, 67], arp: [55, 59, 62, 67, 71, 67, 62, 59] },
  { bass: 45, fifth: 52, pad: [57, 60, 64, 67], arp: [57, 60, 64, 67, 72, 67, 64, 60] },
  { bass: 38, fifth: 45, pad: [50, 54, 57, 60], arp: [50, 54, 57, 62, 66, 62, 57, 54] },
  { bass: 43, fifth: 50, pad: [55, 59, 62, 67], arp: [55, 59, 62, 67, 74, 71, 67, 62] },
];

const MARKET_BGM_MELODY: Array<number | null> = [
  // Bar 1 (G)
  74, null, 79, 78, 79, null, 74, null,
  // Bar 2 (D/F#)
  76, null, 74, 71, 69, null, 74, null,
  // Bar 3 (Em7)
  71, null, 74, 76, 79, null, 76, null,
  // Bar 4 (Cmaj7)
  74, 76, 74, 72, 71, null, 67, null,
  // Bar 5 (G)
  74, null, 79, 81, 83, null, 79, null,
  // Bar 6 (Am7)
  81, null, 79, 76, 72, null, 76, null,
  // Bar 7 (D7)
  74, null, 78, 81, 79, null, 78, null,
  // Bar 8 (G)
  79, null, 74, null, 79, null, null, null,
];

const MARKET_BGM_BELLS: Array<number | null> = [
  null, null, null, null, 91, null, null, null,
  null, null, null, null, 86, null, null, null,
  null, null, null, null, 88, null, null, null,
  null, null, null, null, 84, null, null, null,
  null, null, null, null, 95, null, null, null,
  null, null, null, null, 93, null, null, null,
  null, null, null, null, 90, null, null, null,
  null, null, null, null, 91, null, null, null,
];

// Playful, mysterious Nighttime School progression in E minor (64 steps / 8 bars, ~116 BPM)
// Em -> Cmaj7 -> Am9 -> B7 -> Em -> Gmaj7 -> Cmaj7 -> B7
const SCHOOL_BGM_BARS: ChordBar[] = [
  // Bar 1: Em
  { bass: 40, fifth: 47, pad: [52, 55, 59, 64], arp: [64, 67, 71, 76, 71, 67, 64, 59] },
  // Bar 2: Cmaj7
  { bass: 36, fifth: 43, pad: [48, 55, 59, 64], arp: [60, 64, 67, 71, 76, 71, 67, 64] },
  // Bar 3: Am9
  { bass: 45, fifth: 40, pad: [45, 52, 55, 59], arp: [57, 60, 64, 67, 71, 67, 64, 60] },
  // Bar 4: B7 (cheeky harmonic minor pull)
  { bass: 47, fifth: 42, pad: [47, 54, 57, 63], arp: [59, 63, 66, 69, 71, 69, 66, 63] },
  // Bar 5: Em9
  { bass: 40, fifth: 47, pad: [52, 55, 59, 66], arp: [64, 67, 71, 74, 78, 74, 71, 67] },
  // Bar 6: Gmaj7
  { bass: 43, fifth: 38, pad: [50, 55, 59, 66], arp: [62, 67, 71, 74, 78, 74, 71, 67] },
  // Bar 7: Cmaj7#11
  { bass: 36, fifth: 43, pad: [48, 55, 59, 66], arp: [60, 64, 67, 71, 78, 71, 67, 64] },
  // Bar 8: B7 -> Em resolution
  { bass: 47, fifth: 42, pad: [47, 54, 57, 63], arp: [59, 63, 66, 71, 75, 71, 66, 63] },
];

// Sneaky, playful marimba/xylophone tiptoe melody for Nighttime School (64 steps)
const SCHOOL_BGM_MELODY: Array<number | null> = [
  // Bar 1 (Em)
  76, null, 79, null, 83, 81, 79, null,
  // Bar 2 (Cmaj7)
  76, null, 72, 74, 76, null, 71, null,
  // Bar 3 (Am9)
  72, null, 76, null, 79, 76, 72, null,
  // Bar 4 (B7)
  71, null, 75, null, 78, null, 75, null,
  // Bar 5 (Em9)
  76, 78, 79, null, 83, null, 81, 79,
  // Bar 6 (Gmaj7)
  78, null, 74, 78, 83, null, 79, null,
  // Bar 7 (Cmaj7#11)
  76, null, 78, 79, 83, null, 78, null,
  // Bar 8 (B7)
  75, null, 71, 75, 78, null, 83, null,
];

// Twinkling music-box counter accents (64 steps)
const SCHOOL_BGM_BOX: Array<number | null> = [
  null, null, null, 88, null, null, null, 91,
  null, null, null, null, null, 88, null, null,
  null, null, null, 84, null, null, null, 88,
  null, null, null, null, null, 87, null, null,
  null, null, null, 90, null, null, null, 95,
  null, null, null, null, null, 90, null, null,
  null, null, null, 88, null, null, null, 90,
  null, null, null, null, null, 87, null, 91,
];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private fxSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private sfxBuffers = new Map<SfxName, AudioBuffer>();
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;
  private lastMonsterAppearTime = -1;
  private lastMonsterVariant = new Map<string, number>();
  private lastMonsterSfx: {
    type: 'appear' | 'banish';
    species: MonsterSpeciesId;
    variant: number;
    time: number;
  } | null = null;
  private snowStepLeft = false;
  private winterSfxCounts: Record<'snow_footstep' | 'winter_sparkle' | 'winter_glow', number> = {
    snow_footstep: 0,
    winter_sparkle: 0,
    winter_glow: 0,
  };
  private lastWinterSfx: {
    name: 'snow_footstep' | 'winter_sparkle' | 'winter_glow';
    count: number;
    time: number;
  } | null = null;
  private bgmDuckTimer: number | null = null;
  private readonly bgmBaseGain = 0.72;

  // Multi-instrument procedural WebAudio BGM scheduler
  private synthBgmTimer: number | null = null;
  private synthBgmStep = 0;
  private musicTheme: MusicTheme = 'home';

  // Festive orchestral Christmas Party BGM track (assets/audio/bgm_christmas.mp3)
  private christmasBgmBuffer: AudioBuffer | null = null;
  private christmasBgmLoading = false;
  private christmasBgmSource: AudioBufferSourceNode | null = null;
  private christmasBgmGain: GainNode | null = null;
  private readonly christmasBgmVolume = 0.46;

  // Atmospheric nighttime Winter Wonderland BGM track (assets/audio/bgm_winter.mp3)
  private winterBgmBuffer: AudioBuffer | null = null;
  private winterBgmLoading = false;
  private winterBgmSource: AudioBufferSourceNode | null = null;
  private winterBgmGain: GainNode | null = null;
  private readonly winterBgmVolume = 0.48;

  // Regal sparkling Trophy Hall BGM track (assets/audio/bgm_trophy.mp3)
  private trophyBgmBuffer: AudioBuffer | null = null;
  private trophyBgmLoading = false;
  private trophyBgmSource: AudioBufferSourceNode | null = null;
  private trophyBgmGain: GainNode | null = null;
  private readonly trophyBgmVolume = 0.50;

  // English TTS voice cache
  private ttsVoice: SpeechSynthesisVoice | null = null;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
    this.initSpeechVoices();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stopBgm();
        this.stopSpeech();
      } else if (this.unlocked && !this.muted) {
        this.startBgm();
      }
    });
  }

  public isUnlocked(): boolean {
    return this.unlocked && this.ctx !== null && this.ctx.state === 'running';
  }

  public getLastMonsterSfx(): {
    type: 'appear' | 'banish';
    species: MonsterSpeciesId;
    variant: number;
    time: number;
  } | null {
    return this.lastMonsterSfx ? { ...this.lastMonsterSfx } : null;
  }

  public getWinterSfxDebug(): {
    last: {
      name: 'snow_footstep' | 'winter_sparkle' | 'winter_glow';
      count: number;
      time: number;
    } | null;
    counts: {
      snow_footstep: number;
      winter_sparkle: number;
      winter_glow: number;
    };
  } {
    return {
      last: this.lastWinterSfx ? { ...this.lastWinterSfx } : null,
      counts: { ...this.winterSfxCounts },
    };
  }

  private initSpeechVoices(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pickVoice = () => {
      try {
        const voices = window.speechSynthesis.getVoices();
        if (!voices || voices.length === 0) return;
        this.ttsVoice =
          voices.find((v) => /^en-US$/i.test(v.lang) && /natural|google|samantha|aria|jenny/i.test(v.name)) ??
          voices.find((v) => /^en-GB$/i.test(v.lang) && /natural|google|daniel|serena|libby/i.test(v.name)) ??
          voices.find((v) => /^en-US$/i.test(v.lang)) ??
          voices.find((v) => /^en-GB$/i.test(v.lang)) ??
          voices.find((v) => v.lang.toLowerCase().startsWith('en')) ??
          null;
      } catch {
        // Ignore on restricted environments
      }
    };
    pickVoice();
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
    } catch {
      // Ignore if addEventListener is unsupported on speechSynthesis
    }
  }

  public speakWord(text: string, allowWhenMuted = false): void {
    const cleaned = text.trim();
    if (!cleaned) return;
    if (this.muted && !allowWhenMuted) return;
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleaned);
      if (this.ttsVoice) {
        utter.voice = this.ttsVoice;
        utter.lang = this.ttsVoice.lang;
      } else {
        utter.lang = 'en-US';
      }
      utter.rate = 0.86;
      utter.pitch = 1.04;
      utter.volume = 1.0;
      window.speechSynthesis.speak(utter);
    } catch {
      // Gracefully ignore in headless/unsupported browsers
    }
  }

  public stopSpeech(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.03);
    }
    if (muted) {
      this.stopBgm();
      this.stopSpeech();
    } else if (this.unlocked) {
      this.startBgm();
    }
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.setupAudioGraph();
      }
    }
    if (this.ctx && this.ctx.state !== 'running') {
      this.ctx
        .resume()
        .then(() => {
          if (!this.muted && this.unlocked) {
            this.startBgm();
          }
        })
        .catch(() => {});
    }

    this.unlocked = true;
    if (!this.muted) {
      this.startBgm();
    }

    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadSfx();
      void this.preloadChristmasBgm();
      void this.preloadWinterBgm();
      void this.preloadTrophyBgm();
    }
  }

  private duckBgm(durationSec: number, duckLevel = 0.42): void {
    if (!this.ctx || !this.bgmGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(duckLevel, now, 0.025);
    if (this.bgmDuckTimer !== null) {
      window.clearTimeout(this.bgmDuckTimer);
    }
    this.bgmDuckTimer = window.setTimeout(() => {
      this.bgmDuckTimer = null;
      if (this.ctx && this.bgmGain) {
        this.bgmGain.gain.setTargetAtTime(this.bgmBaseGain, this.ctx.currentTime, 0.14);
      }
    }, Math.max(120, Math.round(durationSec * 1000)));
  }

  private setupAudioGraph(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 1;
    if (typeof ctx.createDynamicsCompressor === 'function') {
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -4;
      limiter.knee.value = 10;
      limiter.ratio.value = 6;
      limiter.attack.value = 0.005;
      limiter.release.value = 0.12;
      this.masterGain.connect(limiter);
      limiter.connect(ctx.destination);
    } else {
      this.masterGain.connect(ctx.destination);
    }

    this.bgmGain = ctx.createGain();
    this.bgmGain.gain.value = 0.72;
    this.bgmGain.connect(this.masterGain);

    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.value = 1.0;
    this.sfxGain.connect(this.masterGain);

    // Warm magical stereo-like echo/reverb aux bus (dual tap filtered delay)
    this.fxSend = ctx.createGain();
    this.fxSend.gain.value = 1.0;

    const delay1 = ctx.createDelay(1.0);
    delay1.delayTime.value = 0.27;
    const delay2 = ctx.createDelay(1.0);
    delay2.delayTime.value = 0.43;

    const fxFilter = ctx.createBiquadFilter();
    fxFilter.type = 'lowpass';
    fxFilter.frequency.value = 2800;

    const fb1 = ctx.createGain();
    fb1.gain.value = 0.34;
    const fb2 = ctx.createGain();
    fb2.gain.value = 0.28;

    const wetOut = ctx.createGain();
    wetOut.gain.value = 0.44;

    this.fxSend.connect(fxFilter);
    fxFilter.connect(delay1);
    fxFilter.connect(delay2);

    delay1.connect(fb1);
    fb1.connect(delay2);
    delay2.connect(fb2);
    fb2.connect(fxFilter);

    delay1.connect(wetOut);
    delay2.connect(wetOut);
    wetOut.connect(this.masterGain);

    // Pre-generate 1.5s white noise buffer for magical whooshes & shimmer air
    const length = Math.floor(ctx.sampleRate * 1.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  public setMusicTheme(theme: MusicTheme): void {
    if (this.musicTheme === theme) {
      if (
        this.unlocked &&
        !this.muted &&
        this.synthBgmTimer === null &&
        this.christmasBgmSource === null &&
        this.winterBgmSource === null &&
        this.trophyBgmSource === null
      ) {
        this.startBgm();
      }
      return;
    }
    this.musicTheme = theme;
    this.synthBgmStep = 0;
    this.stopBgm();
    if (theme === 'christmas' && this.ctx && !this.christmasBgmBuffer) {
      void this.preloadChristmasBgm();
    }
    if (theme === 'winter' && this.ctx && !this.winterBgmBuffer) {
      void this.preloadWinterBgm();
    }
    if (theme === 'trophy' && this.ctx && !this.trophyBgmBuffer) {
      void this.preloadTrophyBgm();
    }
    if (this.unlocked && !this.muted) {
      this.startBgm();
    }
  }

  public getMusicTheme(): MusicTheme {
    return this.musicTheme;
  }

  public getBgmState(): {
    theme: MusicTheme;
    unlocked: boolean;
    muted: boolean;
    playing: boolean;
    mode: 'christmas_track' | 'winter_track' | 'trophy_track' | 'synth' | 'stopped';
    christmasLoaded: boolean;
    winterLoaded: boolean;
    trophyLoaded: boolean;
  } {
    const mode =
      this.christmasBgmSource !== null
        ? 'christmas_track'
        : this.winterBgmSource !== null
          ? 'winter_track'
          : this.trophyBgmSource !== null
            ? 'trophy_track'
            : this.synthBgmTimer !== null
              ? 'synth'
              : 'stopped';
    return {
      theme: this.musicTheme,
      unlocked: this.isUnlocked(),
      muted: this.muted,
      playing: mode !== 'stopped' && !this.muted && this.isUnlocked(),
      mode,
      christmasLoaded: this.christmasBgmBuffer !== null,
      winterLoaded: this.winterBgmBuffer !== null,
      trophyLoaded: this.trophyBgmBuffer !== null,
    };
  }

  private async preloadChristmasBgm(): Promise<void> {
    if (!this.ctx || this.christmasBgmBuffer || this.christmasBgmLoading) return;
    this.christmasBgmLoading = true;
    try {
      const res = await fetch('assets/audio/bgm_christmas.mp3');
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      if (!this.ctx) return;
      const decoded = await this.ctx.decodeAudioData(arr);
      this.christmasBgmBuffer = decoded;
      // If already in the Christmas Party room, smoothly switch from the synth fallback to the full holiday track
      if (this.musicTheme === 'christmas' && this.unlocked && !this.muted) {
        this.stopBgm();
        this.startBgm();
      }
    } catch {
      // Procedural Christmas synth fallback handles playback seamlessly
    } finally {
      this.christmasBgmLoading = false;
    }
  }

  private async preloadWinterBgm(): Promise<void> {
    if (!this.ctx || this.winterBgmBuffer || this.winterBgmLoading) return;
    this.winterBgmLoading = true;
    try {
      const res = await fetch('assets/audio/bgm_winter.mp3');
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      if (!this.ctx) return;
      const decoded = await this.ctx.decodeAudioData(arr);
      this.winterBgmBuffer = decoded;
      if (this.musicTheme === 'winter' && this.unlocked && !this.muted) {
        this.stopBgm();
        this.startBgm();
      }
    } catch {
      // Procedural Winter synth fallback handles playback seamlessly
    } finally {
      this.winterBgmLoading = false;
    }
  }

  private async preloadTrophyBgm(): Promise<void> {
    if (!this.ctx || this.trophyBgmBuffer || this.trophyBgmLoading) return;
    this.trophyBgmLoading = true;
    try {
      const res = await fetch('assets/audio/bgm_trophy.mp3');
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      if (!this.ctx) return;
      const decoded = await this.ctx.decodeAudioData(arr);
      this.trophyBgmBuffer = decoded;
      if (this.musicTheme === 'trophy' && this.unlocked && !this.muted) {
        this.stopBgm();
        this.startBgm();
      }
    } catch {
      // Regal synth fallback handles playback seamlessly
    } finally {
      this.trophyBgmLoading = false;
    }
  }

  private startBgm(): void {
    if (this.muted || !this.ctx || !this.bgmGain) return;

    // For the Trophy Hall, play the regal sparkling orchestral gallery track once decoded
    if (this.musicTheme === 'trophy') {
      if (this.trophyBgmBuffer) {
        if (this.trophyBgmSource !== null) return;
        if (this.synthBgmTimer !== null) {
          window.clearInterval(this.synthBgmTimer);
          this.synthBgmTimer = null;
        }
        const ctx = this.ctx;
        const src = ctx.createBufferSource();
        src.buffer = this.trophyBgmBuffer;
        src.loop = true;

        const gain = ctx.createGain();
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(this.trophyBgmVolume, now + 0.5);

        src.connect(gain);
        gain.connect(this.bgmGain);
        src.start(0);

        this.trophyBgmSource = src;
        this.trophyBgmGain = gain;
        return;
      }
      void this.preloadTrophyBgm();
    }

    // For the outdoor nighttime Winter Wonderland, play the shimmering orchestral winter track once decoded
    if (this.musicTheme === 'winter') {
      if (this.winterBgmBuffer) {
        if (this.winterBgmSource !== null) return;
        if (this.synthBgmTimer !== null) {
          window.clearInterval(this.synthBgmTimer);
          this.synthBgmTimer = null;
        }
        const ctx = this.ctx;
        const src = ctx.createBufferSource();
        src.buffer = this.winterBgmBuffer;
        src.loop = true;

        const gain = ctx.createGain();
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(this.winterBgmVolume, now + 0.55);

        src.connect(gain);
        gain.connect(this.bgmGain);
        src.start(0);

        this.winterBgmSource = src;
        this.winterBgmGain = gain;
        return;
      }
      void this.preloadWinterBgm();
    }

    // For the Christmas Party / family room, play the rich orchestral holiday track once decoded
    if (this.musicTheme === 'christmas') {
      if (this.christmasBgmBuffer) {
        if (this.christmasBgmSource !== null) return;
        // Stop any running procedural fallback before starting the full track
        if (this.synthBgmTimer !== null) {
          window.clearInterval(this.synthBgmTimer);
          this.synthBgmTimer = null;
        }
        const ctx = this.ctx;
        const src = ctx.createBufferSource();
        src.buffer = this.christmasBgmBuffer;
        src.loop = true;

        const gain = ctx.createGain();
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(this.christmasBgmVolume, now + 0.45);

        src.connect(gain);
        gain.connect(this.bgmGain);
        src.start(0);

        this.christmasBgmSource = src;
        this.christmasBgmGain = gain;
        return;
      }
      // Kick off loading if not already in progress, and play festive synth fallback until decoded
      void this.preloadChristmasBgm();
    }

    if (this.synthBgmTimer !== null) return;
    const isSchool = this.musicTheme === 'school';
    const isMarket = this.musicTheme === 'market';
    const isCastle = this.musicTheme === 'castle' || this.musicTheme === 'trophy';
    const isChristmas = this.musicTheme === 'christmas';
    const isWinter = this.musicTheme === 'winter';
    // Home: ~95 BPM mystical cottage; School: ~116 BPM tiptoe; Market: ~112 BPM square; Castle: ~104 BPM baroque; Christmas: ~110 BPM; Winter: ~88 BPM starry celesta
    const stepMs = isWinter ? 340 : isSchool ? 258 : isMarket ? 268 : isChristmas ? 272 : isCastle ? 288 : 315;
    const stepSec = stepMs / 1000;

    const tick = () => {
      if (this.muted || !this.ctx || !this.bgmGain || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime + 0.03;
      const step = this.synthBgmStep % 64;
      const barIndex = Math.floor(step / 8);
      const stepInBar = step % 8;
      this.synthBgmStep = (this.synthBgmStep + 1) % 64;

      if (this.musicTheme === 'christmas' || this.musicTheme === 'winter') {
        const bar = CHRISTMAS_BGM_BARS[barIndex];
        const isNightWinter = this.musicTheme === 'winter';
        // 1. Warm cozy holiday string pad
        if (stepInBar === 0) {
          this.playPadChord(bar.pad, now, stepSec * 8.4, isNightWinter ? 0.048 : 0.042);
        }
        // 2. Soft warm pizzicato bass
        if (stepInBar === 0) {
          this.playPizzicatoBass(midiToFreq(bar.bass), now, stepSec * 2.4, isNightWinter ? 0.072 : 0.088);
        } else if (stepInBar === 4) {
          this.playPizzicatoBass(midiToFreq(bar.fifth), now, stepSec * 2.2, isNightWinter ? 0.060 : 0.074);
        }
        // 3. Gentle harp arpeggio
        const arpMidi = bar.arp[stepInBar];
        if (arpMidi !== undefined) {
          const accent = stepInBar === 0 || stepInBar === 4 ? 1.15 : 0.85;
          this.playHarpPluck(midiToFreq(arpMidi), now, stepSec * 2.1, (isNightWinter ? 0.038 : 0.045) * accent);
        }
        // 4. Sparkling celesta/glockenspiel melody
        const mel = CHRISTMAS_BGM_MELODY[step];
        if (mel !== null) {
          this.playCelestaNote(midiToFreq(mel), now, stepSec * 3.0, isNightWinter ? 0.088 : 0.095, isNightWinter ? 3.0 : 2.0);
        }
        // 5. Twinkling high holiday bells / starry chimes
        const bell = CHRISTMAS_BGM_BELLS[step];
        if (bell !== null) {
          this.playCelestaNote(midiToFreq(bell), now + 0.02, stepSec * 3.2, isNightWinter ? 0.056 : 0.046, 3.0);
        }
        // 6. Crisp rhythmic sleigh-bell shimmer on beats 2 & 4
        if (stepInBar === 2 || stepInBar === 6) {
          this.playSleighBellShimmer(now, isNightWinter ? 0.038 : 0.052);
        }
        return;
      }

      if (this.musicTheme === 'castle' || this.musicTheme === 'trophy') {
        const bar = CASTLE_BGM_BARS[barIndex];
        // 1. Warm Baroque string ensemble pad on downbeats
        if (stepInBar === 0) {
          this.playPadChord(bar.pad, now, stepSec * 8.4, 0.036);
        }
        // 2. Gentle regal French Horn / royal brass chords
        const hornChord = CASTLE_BGM_HORN[step];
        if (hornChord !== null) {
          const hornDur = stepInBar === 0 ? stepSec * 3.8 : stepSec * 2.4;
          this.playRoyalHornChord(hornChord, now, hornDur, 0.034);
        }
        // 3. Stately orchestral cello bass + noble royal timpani
        if (stepInBar === 0) {
          this.playBassNote(midiToFreq(bar.bass), now, stepSec * 3.7, 0.084);
          this.playRoyalTimpani(midiToFreq(bar.bass), now, stepSec * 2.2, 0.085);
        } else if (stepInBar === 4) {
          this.playBassNote(midiToFreq(bar.fifth), now, stepSec * 3.2, 0.068);
          if (barIndex % 2 === 1) {
            this.playRoyalTimpani(midiToFreq(bar.fifth), now, stepSec * 1.6, 0.052);
          }
        }
        // 4. Crisp Baroque harpsichord courtly arpeggio
        const arpMidi = bar.arp[stepInBar];
        if (arpMidi !== undefined) {
          const accent = stepInBar === 0 || stepInBar === 4 ? 1.18 : 0.84;
          this.playHarpsichordNote(midiToFreq(arpMidi), now, stepSec * 1.55, 0.044 * accent);
        }
        // 5. Regal courtly melody (layered celesta + bright harpsichord unison)
        const mel = CASTLE_BGM_MELODY[step];
        if (mel !== null) {
          this.playCelestaNote(midiToFreq(mel), now, stepSec * 2.7, 0.068, 2.0);
          this.playHarpsichordNote(midiToFreq(mel), now, stepSec * 1.8, 0.038);
        }
        // 6. Shimmering royal palace chimes
        const bell = CASTLE_BGM_BELLS[step];
        if (bell !== null) {
          this.playCelestaNote(midiToFreq(bell), now + 0.02, stepSec * 3.2, 0.032, 3.0);
        }
        return;
      }

      if (this.musicTheme === 'market') {
        const bar = MARKET_BGM_BARS[barIndex];

        if (stepInBar === 0) {
          this.playPadChord(bar.pad, now, stepSec * 8.2, 0.028);
        }
        if (stepInBar === 0) {
          this.playPizzicatoBass(midiToFreq(bar.bass), now, stepSec * 1.5, 0.088);
        } else if (stepInBar === 4) {
          this.playPizzicatoBass(midiToFreq(bar.fifth), now, stepSec * 1.5, 0.075);
        }
        const arpMidi = bar.arp[stepInBar];
        if (arpMidi !== undefined) {
          this.playHarpPluck(midiToFreq(arpMidi), now, stepSec * 1.7, stepInBar % 2 === 0 ? 0.036 : 0.024);
        }
        const mel = MARKET_BGM_MELODY[step];
        if (mel !== null) {
          this.playMarimbaNote(midiToFreq(mel), now, stepSec * 2.2, 0.082);
        }
        const bell = MARKET_BGM_BELLS[step];
        if (bell !== null) {
          this.playCelestaNote(midiToFreq(bell), now + 0.02, stepSec * 2.6, 0.036, 3.0);
        }
        return;
      }

      if (this.musicTheme === 'school') {
        const bar = SCHOOL_BGM_BARS[barIndex];

        // 1. Soft dark midnight pad on bar downbeats
        if (stepInBar === 0) {
          this.playPadChord(bar.pad, now, stepSec * 8.2, 0.026);
        }

        // 2. Bouncy staccato pizzicato bass (tiptoe stealth groove)
        if (stepInBar === 0) {
          this.playPizzicatoBass(midiToFreq(bar.bass), now, stepSec * 1.4, 0.095);
        } else if (stepInBar === 2) {
          this.playPizzicatoBass(midiToFreq(bar.bass + 12), now, stepSec * 0.9, 0.055);
        } else if (stepInBar === 4) {
          this.playPizzicatoBass(midiToFreq(bar.fifth), now, stepSec * 1.3, 0.082);
        } else if (stepInBar === 6) {
          this.playPizzicatoBass(midiToFreq(bar.bass + 7), now, stepSec * 0.95, 0.058);
        }

        // 3. Subtle school-clock tick-tock woodblock pulse
        if (stepInBar % 2 === 0) {
          this.playClockTick(now, stepInBar % 4 === 0 ? 1180 : 920, 0.024);
        }

        // 4. Soft plucked moonlight arpeggio
        const arpMidi = bar.arp[stepInBar];
        if (arpMidi !== undefined && stepInBar % 2 === 1) {
          this.playHarpPluck(midiToFreq(arpMidi), now, stepSec * 1.6, 0.032);
        }

        // 5. Playful woody marimba / xylophone melody
        const mel = SCHOOL_BGM_MELODY[step];
        if (mel !== null) {
          this.playMarimbaNote(midiToFreq(mel), now, stepSec * 2.1, 0.088);
        }

        // 6. Twinkling music-box high sparkle accents
        const box = SCHOOL_BGM_BOX[step];
        if (box !== null) {
          this.playCelestaNote(midiToFreq(box), now + 0.02, stepSec * 2.8, 0.032, 3.5);
        }
        return;
      }

      const bar = BGM_BARS[barIndex];

      // 1. Warm Sustained Atmospheric Pad / Strings (re-voiced at the start of each bar)
      if (stepInBar === 0) {
        this.playPadChord(bar.pad, now, stepSec * 8.4, 0.036);
      }

      // 2. Soft Deep Cello / Sub Bass (beats 1 and 3 of each bar)
      if (stepInBar === 0) {
        this.playBassNote(midiToFreq(bar.bass), now, stepSec * 3.8, 0.075);
      } else if (stepInBar === 4) {
        this.playBassNote(midiToFreq(bar.fifth), now, stepSec * 3.4, 0.058);
      }

      // 3. Plucked Harp / Pizzicato Arpeggio (continuous gentle ripple)
      const arpMidi = bar.arp[stepInBar];
      if (arpMidi !== undefined) {
        const accent = stepInBar === 0 || stepInBar === 4 ? 1.12 : 0.85;
        this.playHarpPluck(midiToFreq(arpMidi), now, stepSec * 2.2, 0.044 * accent);
      }

      // 4. Mysterious Celesta / Crystal Bell Melody
      const mel = BGM_MELODY[step];
      if (mel !== null) {
        this.playCelestaNote(midiToFreq(mel), now, stepSec * 3.0, 0.068);
      }

      // 5. Distant Enchanted Wind Chimes
      const chime = BGM_CHIMES[step];
      if (chime !== null) {
        this.playCelestaNote(midiToFreq(chime), now + 0.04, stepSec * 3.8, 0.026, 3.02);
      }
    };

    // Play first bar immediately once AudioContext is running
    tick();
    this.synthBgmTimer = window.setInterval(tick, stepMs);
  }

  private playMarimbaNote(freq: number, startTime: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    const fund = ctx.createOscillator();
    const harm = ctx.createOscillator();
    fund.type = 'sine';
    harm.type = 'triangle';
    fund.frequency.setValueAtTime(freq, startTime);
    // Classic marimba 4th harmonic wooden mallet resonance
    harm.frequency.setValueAtTime(freq * 4.0, startTime);

    const harmEnv = ctx.createGain();
    harmEnv.gain.setValueAtTime(peakGain * 0.28, startTime);
    harmEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.055);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.005);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.25, startTime + Math.min(0.16, duration * 0.45));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    fund.connect(env);
    harm.connect(harmEnv);
    harmEnv.connect(this.bgmGain);
    env.connect(this.bgmGain);

    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.36;
      env.connect(send);
      send.connect(this.fxSend);
    }

    fund.start(startTime);
    harm.start(startTime);
    fund.stop(startTime + duration + 0.03);
    harm.stop(startTime + 0.08);
  }

  private playPizzicatoBass(freq: number, startTime: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.01, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.03);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(680, startTime);
    filter.frequency.exponentialRampToValueAtTime(190, startTime + Math.min(0.22, duration));

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.bgmGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  private playClockTick(startTime: number, freq: number, peakGain: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, startTime + 0.025);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.035);

    osc.connect(env);
    env.connect(this.bgmGain);
    osc.start(startTime);
    osc.stop(startTime + 0.04);
  }

  private stopBgm(): void {
    if (this.synthBgmTimer !== null) {
      window.clearInterval(this.synthBgmTimer);
      this.synthBgmTimer = null;
    }
    const fadeOutSource = (
      src: AudioBufferSourceNode | null,
      gain: GainNode | null
    ) => {
      if (!src) return;
      try {
        if (this.ctx && gain && this.ctx.state === 'running') {
          const now = this.ctx.currentTime;
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
          src.stop(now + 0.24);
        } else {
          src.stop();
        }
      } catch {
        // Ignore if already stopped
      }
      src.onended = () => {
        try {
          src.disconnect();
          gain?.disconnect();
        } catch {
          // Ignore
        }
      };
    };

    if (this.christmasBgmSource !== null) {
      const src = this.christmasBgmSource;
      const gain = this.christmasBgmGain;
      this.christmasBgmSource = null;
      this.christmasBgmGain = null;
      fadeOutSource(src, gain);
    }
    if (this.winterBgmSource !== null) {
      const src = this.winterBgmSource;
      const gain = this.winterBgmGain;
      this.winterBgmSource = null;
      this.winterBgmGain = null;
      fadeOutSource(src, gain);
    }
    if (this.trophyBgmSource !== null) {
      const src = this.trophyBgmSource;
      const gain = this.trophyBgmGain;
      this.trophyBgmSource = null;
      this.trophyBgmGain = null;
      fadeOutSource(src, gain);
    }
  }

  // --- Multi-Instrument BGM Synthesizers ---

  private playPadChord(midiNotes: number[], startTime: number, duration: number, peakPerVoice: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(520, startTime);
    filter.frequency.linearRampToValueAtTime(1080, startTime + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(560, startTime + duration);

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, startTime);
    chordGain.gain.linearRampToValueAtTime(1.0, startTime + Math.min(0.65, duration * 0.25));
    chordGain.gain.setValueAtTime(0.95, startTime + duration * 0.7);
    chordGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    filter.connect(chordGain);
    chordGain.connect(this.bgmGain);
    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.28;
      chordGain.connect(send);
      send.connect(this.fxSend);
    }

    for (const midi of midiNotes) {
      const freq = midiToFreq(midi);
      // Slightly detuned triangle + warm sine pair for lush string-pad texture
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const vGain = ctx.createGain();
      oscA.type = 'triangle';
      oscB.type = 'sine';
      oscA.frequency.setValueAtTime(freq * 0.997, startTime);
      oscB.frequency.setValueAtTime(freq * 1.003, startTime);
      vGain.gain.value = peakPerVoice;

      oscA.connect(vGain);
      oscB.connect(vGain);
      vGain.connect(filter);

      oscA.start(startTime);
      oscB.start(startTime);
      oscA.stop(startTime + duration + 0.05);
      oscB.stop(startTime + duration + 0.05);
    }
  }

  private playHarpPluck(freq: number, startTime: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.14;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(Math.min(3400, freq * 6.5), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.3), startTime + 0.24);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(this.bgmGain);

    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.32;
      env.connect(send);
      send.connect(this.fxSend);
    }

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.04);
    osc2.stop(startTime + duration + 0.04);
  }

  private playCelestaNote(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    harmonicRatio = 2.756
  ): void {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    // FM Bell / Celesta: carrier + glassy harmonic modulator
    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, startTime);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * harmonicRatio, startTime);
    modGain.gain.setValueAtTime(freq * 0.9, startTime);
    modGain.gain.exponentialRampToValueAtTime(0.5, startTime + Math.min(0.28, duration * 0.45));

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2.0, startTime);
    overtoneGain.gain.setValueAtTime(peakGain * 0.35, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.55);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.009);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.32, startTime + duration * 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(this.bgmGain);
    env.connect(this.bgmGain);

    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.52;
      env.connect(send);
      send.connect(this.fxSend);
    }

    carrier.start(startTime);
    mod.start(startTime);
    overtone.start(startTime);
    carrier.stop(startTime + duration + 0.04);
    mod.stop(startTime + duration + 0.04);
    overtone.stop(startTime + duration + 0.04);
  }

  private playBassNote(freq: number, startTime: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq * 0.5, startTime);
    const subGain = ctx.createGain();
    subGain.gain.value = 0.45;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.09);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    sub.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    env.connect(this.bgmGain);

    osc.start(startTime);
    sub.start(startTime);
    osc.stop(startTime + duration + 0.04);
    sub.stop(startTime + duration + 0.04);
  }

  private playHarpsichordNote(freq: number, startTime: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    // Bright Baroque harpsichord pluck: sawtooth + upper octave harmonic + crisp quill attack
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2.0, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.26;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.25;
    filter.frequency.setValueAtTime(Math.min(5400, freq * 5.2), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 2.1), startTime + Math.min(0.28, duration));

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.004);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.28, startTime + Math.min(0.14, duration * 0.45));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(this.bgmGain);

    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.28;
      env.connect(send);
      send.connect(this.fxSend);
    }

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.04);
    osc2.stop(startTime + duration + 0.04);
  }

  private playRoyalHornChord(
    midiNotes: number[],
    startTime: number,
    duration: number,
    peakPerVoice: number
  ): void {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    // Warm regal French horn / royal brass ensemble with noble filter swell
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1.8;
    filter.frequency.setValueAtTime(420, startTime);
    filter.frequency.linearRampToValueAtTime(1450, startTime + Math.min(0.28, duration * 0.35));
    filter.frequency.exponentialRampToValueAtTime(620, startTime + duration);

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, startTime);
    chordGain.gain.linearRampToValueAtTime(1.0, startTime + Math.min(0.16, duration * 0.22));
    chordGain.gain.setValueAtTime(0.88, startTime + duration * 0.68);
    chordGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    filter.connect(chordGain);
    chordGain.connect(this.bgmGain);

    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.38;
      chordGain.connect(send);
      send.connect(this.fxSend);
    }

    for (const midi of midiNotes) {
      const freq = midiToFreq(midi);
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(freq * 0.998, startTime);
      oscB.frequency.setValueAtTime(freq * 1.002, startTime);

      const vGain = ctx.createGain();
      vGain.gain.value = peakPerVoice;
      oscA.connect(vGain);
      oscB.connect(vGain);
      vGain.connect(filter);

      oscA.start(startTime);
      oscB.start(startTime);
      oscA.stop(startTime + duration + 0.05);
      oscB.stop(startTime + duration + 0.05);
    }
  }

  private playRoyalTimpani(freq: number, startTime: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    // Classic kettle-drum pitch settle on mallet strike
    osc.frequency.setValueAtTime(freq * 1.18, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.055);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(this.bgmGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  // --- SFX Preloading & Playback ---

  private async preloadSfx(): Promise<void> {
    if (!this.ctx) return;
    await Promise.all(
      WAV_SFX.map(async (name) => {
        try {
          const res = await fetch(`assets/audio/sfx_${name}.wav`);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          const buf = await this.ctx.decodeAudioData(arr);
          this.sfxBuffers.set(name, buf);
        } catch {
          // Synth fallback handles playback seamlessly
        }
      })
    );
  }

  public playSfx(name: SfxName, volume = 0.65): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // Always use our upgraded rich Web Audio magical synthesis for spell_cast, monster_caught & monster vocals
    if (name === 'spell_cast') {
      this.playMagicalSpellCast(volume);
      return;
    }
    if (name === 'monster_caught') {
      this.playMagicalBanish(volume);
      return;
    }
    if (name === 'monster_appear') {
      this.playMonsterAppear(undefined, volume);
      return;
    }
    if (name === 'monster_banish') {
      this.playMonsterBanish(undefined, volume);
      return;
    }
    if (name === 'snow_footstep') {
      this.playSnowFootstep(volume);
      return;
    }
    if (name === 'winter_sparkle') {
      this.playWinterSparkle(volume);
      return;
    }
    if (name === 'winter_glow') {
      this.playWinterGlow(volume);
      return;
    }

    const buf = this.sfxBuffers.get(name);
    if (buf && name !== 'key_tap' && name !== 'footstep') {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.buffer = buf;
      src.connect(gain);
      gain.connect(this.sfxGain);
      src.start(0);
      return;
    }

    this.playSynthSfx(name, volume);
  }

  private getMonsterPitchScale(speciesId?: MonsterSpeciesId): number {
    const jitter = (Math.random() - 0.5) * 0.16;
    if (speciesId === 'slime') return 0.92 + jitter;
    if (speciesId === 'fluff') return 1.18 + jitter;
    if (speciesId === 'imp') return 1.05 + jitter;
    return 1.0 + (Math.random() - 0.45) * 0.22;
  }

  private pickMonsterVariant(key: string, count: number): number {
    const prev = this.lastMonsterVariant.get(key) ?? -1;
    let next = Math.floor(Math.random() * count);
    if (count > 1 && next === prev) {
      next = (next + 1 + Math.floor(Math.random() * (count - 1))) % count;
    }
    this.lastMonsterVariant.set(key, next);
    return next;
  }

  private scheduleVocalVoice(params: {
    startTime: number;
    duration: number;
    type: OscillatorType;
    freqPoints: Array<{ dt: number; freq: number }>;
    peakGain: number;
    attack?: number;
    filterType?: BiquadFilterType;
    filterFreqStart?: number;
    filterFreqEnd?: number;
    filterQ?: number;
    formantFreq?: number;
    formantGainDb?: number;
    overtoneRatio?: number;
    overtoneGain?: number;
    vibratoHz?: number;
    vibratoDepth?: number;
    echoSend?: number;
  }): void {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const {
      startTime,
      duration,
      type,
      freqPoints,
      peakGain,
      attack = 0.01,
      filterType = 'lowpass',
      filterFreqStart = 3200,
      filterFreqEnd,
      filterQ = 1.6,
      formantFreq,
      formantGainDb = 8,
      overtoneRatio = 0,
      overtoneGain = 0,
      vibratoHz = 0,
      vibratoDepth = 0,
      echoSend = 0.2,
    } = params;

    const osc = ctx.createOscillator();
    osc.type = type;
    const firstFreq = Math.max(40, freqPoints[0]?.freq ?? 440);
    osc.frequency.setValueAtTime(firstFreq, startTime);
    for (let i = 1; i < freqPoints.length; i++) {
      const pt = freqPoints[i];
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, pt.freq),
        startTime + Math.max(0.005, pt.dt)
      );
    }

    let overtoneOsc: OscillatorNode | null = null;
    let overtoneGainNode: GainNode | null = null;
    if (overtoneRatio > 0 && overtoneGain > 0) {
      overtoneOsc = ctx.createOscillator();
      overtoneOsc.type = 'sine';
      overtoneOsc.frequency.setValueAtTime(firstFreq * overtoneRatio, startTime);
      for (let i = 1; i < freqPoints.length; i++) {
        const pt = freqPoints[i];
        overtoneOsc.frequency.exponentialRampToValueAtTime(
          Math.max(60, pt.freq * overtoneRatio),
          startTime + Math.max(0.005, pt.dt)
        );
      }
      overtoneGainNode = ctx.createGain();
      overtoneGainNode.gain.value = overtoneGain;
    }

    let lfo: OscillatorNode | null = null;
    if (vibratoHz > 0 && vibratoDepth > 0) {
      lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(vibratoHz, startTime);
      lfoGain.gain.setValueAtTime(vibratoDepth, startTime);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      if (overtoneOsc) {
        lfoGain.connect(overtoneOsc.frequency);
      }
    }

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = filterQ;
    filter.frequency.setValueAtTime(Math.max(120, filterFreqStart), startTime);
    if (filterFreqEnd !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(120, filterFreqEnd),
        startTime + duration
      );
    }

    let tailFilter: AudioNode = filter;
    if (formantFreq && formantFreq > 150) {
      const formant = ctx.createBiquadFilter();
      formant.type = 'peaking';
      formant.frequency.setValueAtTime(formantFreq, startTime);
      formant.Q.value = 3.2;
      formant.gain.value = formantGainDb;
      filter.connect(formant);
      tailFilter = formant;
    }

    const env = ctx.createGain();
    const atk = Math.min(attack, duration * 0.35);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, peakGain), startTime + atk);
    env.gain.setValueAtTime(Math.max(0.0002, peakGain * 0.86), startTime + Math.max(atk + 0.005, duration * 0.62));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    if (overtoneOsc && overtoneGainNode) {
      overtoneOsc.connect(overtoneGainNode);
      overtoneGainNode.connect(filter);
    }
    tailFilter.connect(env);
    env.connect(this.sfxGain);

    if (this.fxSend && echoSend > 0) {
      const send = ctx.createGain();
      send.gain.value = echoSend;
      env.connect(send);
      send.connect(this.fxSend);
    }

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
    if (overtoneOsc) {
      overtoneOsc.start(startTime);
      overtoneOsc.stop(startTime + duration + 0.03);
    }
    if (lfo) {
      lfo.start(startTime);
      lfo.stop(startTime + duration + 0.03);
    }
  }

  /**
   * Comical rubber-toy squeak ("SQUEEK!"): bright sawtooth/triangle pitch bend through
   * a resonant formant boost with a sharp harmonic whistle overtone.
   */
  private scheduleRubberSqueak(
    startTime: number,
    duration: number,
    fStart: number,
    fPeak: number,
    fEnd: number,
    volume: number,
    vibratoHz = 0,
    vibratoDepth = 0
  ): void {
    const v = Math.max(0.08, Math.min(1, volume));
    this.scheduleVocalVoice({
      startTime,
      duration,
      type: 'sawtooth',
      freqPoints: [
        { dt: 0, freq: fStart },
        { dt: duration * 0.45, freq: fPeak },
        { dt: duration, freq: fEnd },
      ],
      peakGain: 0.28 * v,
      attack: 0.007,
      filterType: 'lowpass',
      filterFreqStart: Math.min(4800, fStart * 3.1),
      filterFreqEnd: Math.min(5400, fPeak * 2.9),
      filterQ: 2.8,
      formantFreq: Math.min(4200, fPeak * 1.45),
      formantGainDb: 9.5,
      overtoneRatio: 2.0,
      overtoneGain: 0.34,
      vibratoHz,
      vibratoDepth,
      echoSend: 0.22,
    });
  }

  private scheduleCutePoofPop(startTime: number, pitchScale: number, volume: number): void {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const v = Math.max(0.08, Math.min(1, volume));

    // Punchy cartoon cork/bubble "POP!"
    this.scheduleVocalVoice({
      startTime,
      duration: 0.11,
      type: 'sine',
      freqPoints: [
        { dt: 0, freq: 380 * pitchScale },
        { dt: 0.04, freq: 1420 * pitchScale },
        { dt: 0.11, freq: 720 * pitchScale },
      ],
      peakGain: 0.36 * v,
      attack: 0.005,
      filterType: 'lowpass',
      filterFreqStart: 4200,
      filterQ: 1.8,
      overtoneRatio: 2.0,
      overtoneGain: 0.28,
      echoSend: 0.28,
    });

    // Crisp airy cartoon poof layered under the pop
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 1.7;
      bp.frequency.setValueAtTime(1700, startTime);
      bp.frequency.exponentialRampToValueAtTime(3800, startTime + 0.11);

      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(0.0001, startTime);
      nEnv.gain.linearRampToValueAtTime(0.16 * v, startTime + 0.012);
      nEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14);

      noise.connect(bp);
      bp.connect(nEnv);
      nEnv.connect(this.sfxGain);
      noise.start(startTime);
      noise.stop(startTime + 0.16);
    }
  }

  /**
   * Clearly audible, funny, squeaky monster pop-out noises when a monster appears,
   * peeks out, is revealed by the flashlight, or is encountered.
   * Features 3 distinct comical vocal variants per species + random pitch jitter.
   */
  public playMonsterAppear(speciesId?: MonsterSpeciesId, volume = 0.88): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    if (this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {});
    }

    const t = this.ctx.currentTime;
    if (this.lastMonsterAppearTime >= 0 && t - this.lastMonsterAppearTime < 0.1) {
      return;
    }
    this.lastMonsterAppearTime = t;

    const v = Math.max(0.12, Math.min(1, volume));
    const species: MonsterSpeciesId =
      speciesId ?? (['slime', 'fluff', 'imp'][Math.floor(Math.random() * 3)] as MonsterSpeciesId);
    const p = this.getMonsterPitchScale(species);
    const variant = this.pickMonsterVariant(`appear_${species}`, 3);
    this.lastMonsterSfx = { type: 'appear', species, variant, time: performance.now() };
    this.duckBgm(0.38, 0.44);

    if (species === 'slime') {
      if (variant === 0) {
        // Variant 0: Squishy "blooop-SQUEEK!"
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.15,
          type: 'triangle',
          freqPoints: [
            { dt: 0, freq: 240 * p },
            { dt: 0.075, freq: 760 * p },
            { dt: 0.15, freq: 540 * p },
          ],
          peakGain: 0.36 * v,
          attack: 0.008,
          filterType: 'lowpass',
          filterFreqStart: 1200 * p,
          filterFreqEnd: 2800 * p,
          filterQ: 3.4,
          formantFreq: 950 * p,
          formantGainDb: 8,
          overtoneRatio: 2.0,
          overtoneGain: 0.26,
          vibratoHz: 24,
          vibratoDepth: 34,
          echoSend: 0.22,
        });
        this.scheduleRubberSqueak(t + 0.115, 0.15, 720 * p, 1380 * p, 980 * p, v * 0.95, 28, 42);
      } else if (variant === 1) {
        // Variant 1: Wobbly jelly giggle "blub-blub-bweep!"
        const syllables = [
          { dt: 0, dur: 0.085, f0: 320, f1: 680, f2: 490 },
          { dt: 0.08, dur: 0.085, f0: 420, f1: 860, f2: 640 },
          { dt: 0.16, dur: 0.145, f0: 620, f1: 1260, f2: 960 },
        ];
        for (const s of syllables) {
          this.scheduleVocalVoice({
            startTime: t + s.dt,
            duration: s.dur,
            type: 'triangle',
            freqPoints: [
              { dt: 0, freq: s.f0 * p },
              { dt: s.dur * 0.52, freq: s.f1 * p },
              { dt: s.dur, freq: s.f2 * p },
            ],
            peakGain: 0.34 * v,
            attack: 0.007,
            filterType: 'lowpass',
            filterFreqStart: 2200 * p,
            filterFreqEnd: 3400 * p,
            filterQ: 2.8,
            formantFreq: s.f1 * p * 1.15,
            formantGainDb: 7.5,
            overtoneRatio: 2.0,
            overtoneGain: 0.25,
            vibratoHz: 28,
            vibratoDepth: 36,
            echoSend: 0.2,
          });
        }
      } else {
        // Variant 2: Comical springy "BOING-eep!"
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.21,
          type: 'sawtooth',
          freqPoints: [
            { dt: 0, freq: 210 * p },
            { dt: 0.08, freq: 620 * p },
            { dt: 0.14, freq: 410 * p },
            { dt: 0.21, freq: 720 * p },
          ],
          peakGain: 0.29 * v,
          attack: 0.006,
          filterType: 'lowpass',
          filterFreqStart: 1100 * p,
          filterFreqEnd: 2600 * p,
          filterQ: 3.6,
          vibratoHz: 20,
          vibratoDepth: 48,
          echoSend: 0.2,
        });
        this.scheduleRubberSqueak(t + 0.17, 0.11, 880 * p, 1460 * p, 1180 * p, v * 0.9, 0, 0);
      }
    } else if (species === 'fluff') {
      if (variant === 0) {
        // Variant 0: Classic rubber squeaky-toy double squeak "SQUEEK-squeek!"
        this.scheduleRubberSqueak(t, 0.115, 760 * p, 1480 * p, 1020 * p, v, 0, 0);
        this.scheduleRubberSqueak(t + 0.11, 0.15, 920 * p, 1740 * p, 1240 * p, v * 0.95, 32, 46);
      } else if (variant === 1) {
        // Variant 1: Excited rapid plushie chirps "meep-meep-WHEEP!"
        this.scheduleRubberSqueak(t, 0.08, 720 * p, 1220 * p, 960 * p, v * 0.88);
        this.scheduleRubberSqueak(t + 0.085, 0.08, 860 * p, 1420 * p, 1120 * p, v * 0.92);
        this.scheduleRubberSqueak(t + 0.17, 0.14, 980 * p, 1820 * p, 1420 * p, v, 30, 52);
      } else {
        // Variant 2: Playful peekaboo squeal "oooh-SQUEEEK!"
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.12,
          type: 'sine',
          freqPoints: [
            { dt: 0, freq: 540 * p },
            { dt: 0.12, freq: 1080 * p },
          ],
          peakGain: 0.34 * v,
          attack: 0.008,
          filterType: 'lowpass',
          filterFreqStart: 3200,
          overtoneRatio: 2.0,
          overtoneGain: 0.32,
          echoSend: 0.22,
        });
        this.scheduleRubberSqueak(t + 0.1, 0.18, 980 * p, 1780 * p, 1340 * p, v, 28, 54);
      }
    } else {
      if (variant === 0) {
        // Variant 0: Cheeky goblin cackle "nyeh-hee-hee-SQUEEK!"
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.09,
          type: 'sawtooth',
          freqPoints: [
            { dt: 0, freq: 440 * p },
            { dt: 0.05, freq: 880 * p },
            { dt: 0.09, freq: 680 * p },
          ],
          peakGain: 0.28 * v,
          attack: 0.006,
          filterType: 'lowpass',
          filterFreqStart: 1800 * p,
          filterFreqEnd: 3200 * p,
          filterQ: 3.4,
          formantFreq: 1450 * p,
          formantGainDb: 9,
          echoSend: 0.2,
        });
        this.scheduleRubberSqueak(t + 0.085, 0.08, 690 * p, 1140 * p, 890 * p, v * 0.85);
        this.scheduleRubberSqueak(t + 0.165, 0.125, 820 * p, 1520 * p, 1180 * p, v * 0.96, 26, 42);
      } else if (variant === 1) {
        // Variant 1: Mischievous springy "yoink-YIP!"
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.135,
          type: 'triangle',
          freqPoints: [
            { dt: 0, freq: 330 * p },
            { dt: 0.07, freq: 980 * p },
            { dt: 0.135, freq: 740 * p },
          ],
          peakGain: 0.36 * v,
          attack: 0.007,
          filterType: 'lowpass',
          filterFreqStart: 2200,
          filterFreqEnd: 3600,
          filterQ: 2.6,
          formantFreq: 1250 * p,
          formantGainDb: 8.5,
          overtoneRatio: 2.0,
          overtoneGain: 0.28,
          echoSend: 0.22,
        });
        this.scheduleRubberSqueak(t + 0.125, 0.13, 940 * p, 1640 * p, 1160 * p, v, 30, 44);
      } else {
        // Variant 2: Playful taunt "tee-hee-BWEEP!"
        this.scheduleRubberSqueak(t, 0.075, 760 * p, 1220 * p, 920 * p, v * 0.86);
        this.scheduleRubberSqueak(t + 0.08, 0.075, 860 * p, 1340 * p, 1040 * p, v * 0.9);
        this.scheduleRubberSqueak(t + 0.16, 0.15, 680 * p, 1580 * p, 1280 * p, v, 24, 48);
      }
    }
  }

  /**
   * Hilarious, clearly audible monster banishment vocalizations timed with the 3D spin-out
   * & starburst vanish: startled squeak/yelp -> comical spinning/helium/slide-whistle squeal -> cartoon pop!
   */
  public playMonsterBanish(speciesId?: MonsterSpeciesId, volume = 0.95): void {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    if (this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {});
    }

    const t = this.ctx.currentTime;
    const v = Math.max(0.15, Math.min(1, volume));
    const species: MonsterSpeciesId =
      speciesId ?? (['slime', 'fluff', 'imp'][Math.floor(Math.random() * 3)] as MonsterSpeciesId);
    const p = this.getMonsterPitchScale(species);
    const variant = this.pickMonsterVariant(`banish_${species}`, 3);
    this.lastMonsterSfx = { type: 'banish', species, variant, time: performance.now() };
    this.duckBgm(0.75, 0.36);

    if (species === 'slime') {
      if (variant === 0) {
        // Variant 0: Startled "BLURP-eep!" -> wobbly helium spiral "wheee-ooo-eee!" -> juicy pop!
        this.scheduleRubberSqueak(t, 0.12, 340 * p, 940 * p, 680 * p, v * 0.95);
        this.scheduleVocalVoice({
          startTime: t + 0.11,
          duration: 0.46,
          type: 'sawtooth',
          freqPoints: [
            { dt: 0, freq: 620 * p },
            { dt: 0.15, freq: 1320 * p },
            { dt: 0.3, freq: 520 * p },
            { dt: 0.46, freq: 1580 * p },
          ],
          peakGain: 0.31 * v,
          attack: 0.012,
          filterType: 'lowpass',
          filterFreqStart: 2800,
          filterFreqEnd: 4200,
          filterQ: 2.6,
          formantFreq: 1350 * p,
          formantGainDb: 8.5,
          overtoneRatio: 2.0,
          overtoneGain: 0.3,
          vibratoHz: 18,
          vibratoDepth: 62,
          echoSend: 0.28,
        });
        this.scheduleCutePoofPop(t + 0.56, p * 1.08, v);
      } else if (variant === 1) {
        // Variant 1: Deflating rubber-balloon squeal "pff-SQUEEE-ooo-eeek!" -> pop!
        this.scheduleRubberSqueak(t, 0.16, 980 * p, 1620 * p, 1180 * p, v, 32, 55);
        this.scheduleVocalVoice({
          startTime: t + 0.15,
          duration: 0.42,
          type: 'sawtooth',
          freqPoints: [
            { dt: 0, freq: 1240 * p },
            { dt: 0.12, freq: 860 * p },
            { dt: 0.26, freq: 1480 * p },
            { dt: 0.42, freq: 1860 * p },
          ],
          peakGain: 0.29 * v,
          attack: 0.01,
          filterType: 'lowpass',
          filterFreqStart: 3200,
          filterFreqEnd: 4800,
          filterQ: 3.1,
          formantFreq: 1650 * p,
          formantGainDb: 9,
          vibratoHz: 24,
          vibratoDepth: 70,
          echoSend: 0.26,
        });
        this.scheduleCutePoofPop(t + 0.55, p * 1.16, v);
      } else {
        // Variant 2: Dizzy jelly spin "wooo-boing-wheee!" -> pop!
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.52,
          type: 'triangle',
          freqPoints: [
            { dt: 0, freq: 380 * p },
            { dt: 0.1, freq: 980 * p },
            { dt: 0.22, freq: 440 * p },
            { dt: 0.36, freq: 1180 * p },
            { dt: 0.52, freq: 1680 * p },
          ],
          peakGain: 0.36 * v,
          attack: 0.01,
          filterType: 'lowpass',
          filterFreqStart: 2400,
          filterFreqEnd: 4200,
          filterQ: 2.8,
          formantFreq: 1200 * p,
          formantGainDb: 8,
          overtoneRatio: 2.0,
          overtoneGain: 0.34,
          vibratoHz: 16,
          vibratoDepth: 58,
          echoSend: 0.28,
        });
        this.scheduleCutePoofPop(t + 0.53, p * 1.12, v);
      }
    } else if (species === 'fluff') {
      if (variant === 0) {
        // Variant 0: Startled "EEEK!" -> soaring helium squeal "wheeeee-ooo-EEEP!" -> pop!
        this.scheduleRubberSqueak(t, 0.11, 820 * p, 1620 * p, 1180 * p, v);
        this.scheduleVocalVoice({
          startTime: t + 0.1,
          duration: 0.45,
          type: 'sawtooth',
          freqPoints: [
            { dt: 0, freq: 880 * p },
            { dt: 0.16, freq: 1740 * p },
            { dt: 0.3, freq: 1120 * p },
            { dt: 0.45, freq: 2050 * p },
          ],
          peakGain: 0.28 * v,
          attack: 0.01,
          filterType: 'lowpass',
          filterFreqStart: 3600,
          filterFreqEnd: 5200,
          filterQ: 2.6,
          formantFreq: 1900 * p,
          formantGainDb: 9,
          overtoneRatio: 1.5,
          overtoneGain: 0.26,
          vibratoHz: 24,
          vibratoDepth: 68,
          echoSend: 0.28,
        });
        this.scheduleCutePoofPop(t + 0.54, p * 1.18, v);
      } else if (variant === 1) {
        // Variant 1: Shrinking squeaky-toy tumble "squeek-squeek-squeek-SQUEEP!" -> pop!
        const squeaks = [
          { dt: 0.0, dur: 0.11, f0: 760, f1: 1320, f2: 980 },
          { dt: 0.125, dur: 0.1, f0: 920, f1: 1560, f2: 1180 },
          { dt: 0.235, dur: 0.09, f0: 1100, f1: 1840, f2: 1420 },
          { dt: 0.335, dur: 0.14, f0: 1260, f1: 2200, f2: 1760 },
        ];
        for (const sq of squeaks) {
          this.scheduleRubberSqueak(t + sq.dt, sq.dur, sq.f0 * p, sq.f1 * p, sq.f2 * p, v * 0.96, 26, 40);
        }
        this.scheduleCutePoofPop(t + 0.49, p * 1.24, v);
      } else {
        // Variant 2: Ticklish chipmunk giggle-zoom "hee-hee-hee-WHEEE!" -> pop!
        this.scheduleRubberSqueak(t, 0.075, 860 * p, 1460 * p, 1080 * p, v * 0.9);
        this.scheduleRubberSqueak(t + 0.085, 0.075, 980 * p, 1620 * p, 1220 * p, v * 0.92);
        this.scheduleRubberSqueak(t + 0.17, 0.075, 1120 * p, 1780 * p, 1380 * p, v * 0.95);
        this.scheduleRubberSqueak(t + 0.255, 0.26, 1040 * p, 2120 * p, 1860 * p, v, 28, 65);
        this.scheduleCutePoofPop(t + 0.52, p * 1.2, v);
      }
    } else {
      if (variant === 0) {
        // Variant 0: Cheeky imp startled "YIPE!" -> slide-whistle whirl "whee-ooo-EEP!" -> pop!
        this.scheduleRubberSqueak(t, 0.11, 520 * p, 1280 * p, 920 * p, v);
        this.scheduleVocalVoice({
          startTime: t + 0.105,
          duration: 0.45,
          type: 'sawtooth',
          freqPoints: [
            { dt: 0, freq: 1120 * p },
            { dt: 0.18, freq: 480 * p },
            { dt: 0.34, freq: 1460 * p },
            { dt: 0.45, freq: 1840 * p },
          ],
          peakGain: 0.3 * v,
          attack: 0.01,
          filterType: 'lowpass',
          filterFreqStart: 3200,
          filterFreqEnd: 4600,
          filterQ: 2.7,
          formantFreq: 1550 * p,
          formantGainDb: 9,
          overtoneRatio: 2.0,
          overtoneGain: 0.28,
          vibratoHz: 21,
          vibratoDepth: 60,
          echoSend: 0.28,
        });
        this.scheduleCutePoofPop(t + 0.55, p * 1.14, v);
      } else if (variant === 1) {
        // Variant 1: Wild goblin spin-out "waaah-hee-hee-SQUEEE!" -> pop!
        this.scheduleVocalVoice({
          startTime: t,
          duration: 0.18,
          type: 'sawtooth',
          freqPoints: [
            { dt: 0, freq: 920 * p },
            { dt: 0.09, freq: 560 * p },
            { dt: 0.18, freq: 1080 * p },
          ],
          peakGain: 0.29 * v,
          attack: 0.008,
          filterType: 'lowpass',
          filterFreqStart: 2600,
          filterFreqEnd: 3800,
          filterQ: 3.0,
          formantFreq: 1300 * p,
          formantGainDb: 8.5,
          vibratoHz: 22,
          vibratoDepth: 54,
          echoSend: 0.22,
        });
        this.scheduleRubberSqueak(t + 0.18, 0.09, 840 * p, 1380 * p, 1020 * p, v * 0.92);
        this.scheduleRubberSqueak(t + 0.275, 0.24, 960 * p, 1880 * p, 1520 * p, v, 26, 62);
        this.scheduleCutePoofPop(t + 0.52, p * 1.15, v);
      } else {
        // Variant 2: Cartoon slide-whistle zip-away "EEK! zwoooOOP!" -> pop!
        this.scheduleRubberSqueak(t, 0.1, 760 * p, 1460 * p, 1080 * p, v * 0.96);
        this.scheduleVocalVoice({
          startTime: t + 0.11,
          duration: 0.39,
          type: 'sine',
          freqPoints: [
            { dt: 0, freq: 440 * p },
            { dt: 0.14, freq: 720 * p },
            { dt: 0.39, freq: 2250 * p },
          ],
          peakGain: 0.36 * v,
          attack: 0.01,
          filterType: 'lowpass',
          filterFreqStart: 4800,
          overtoneRatio: 2.0,
          overtoneGain: 0.34,
          vibratoHz: 19,
          vibratoDepth: 48,
          echoSend: 0.3,
        });
        this.scheduleCutePoofPop(t + 0.5, p * 1.2, v);
      }
    }
  }

  /**
   * Rich magical spell-casting sound:
   * - Soft swirling bandpass noise whoosh
   * - Rising resonant magic sweep with shimmer vibrato
   * - Sparkling FM/additive celesta-bell arpeggio cascading upward into echo
   */
  private playMagicalSpellCast(volume: number): void {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const v = Math.max(0.1, Math.min(1, volume));

    // 1. Soft magical air whoosh (bandpass noise sweep)
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 3.2;
      bp.frequency.setValueAtTime(380, t);
      bp.frequency.exponentialRampToValueAtTime(3200, t + 0.24);
      bp.frequency.exponentialRampToValueAtTime(950, t + 0.58);

      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(0.0001, t);
      nEnv.gain.linearRampToValueAtTime(0.18 * v, t + 0.12);
      nEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.58);

      noise.connect(bp);
      bp.connect(nEnv);
      nEnv.connect(this.sfxGain);
      if (this.fxSend) {
        const send = ctx.createGain();
        send.gain.value = 0.45;
        nEnv.connect(send);
        send.connect(this.fxSend);
      }
      noise.start(t);
      noise.stop(t + 0.62);
    }

    // 2. Swirling rising ethereal shimmer sweep (dual detuned oscillators + vibrato LFO)
    const sweep1 = ctx.createOscillator();
    const sweep2 = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    sweep1.type = 'sine';
    sweep2.type = 'triangle';
    sweep1.frequency.setValueAtTime(440, t);
    sweep1.frequency.exponentialRampToValueAtTime(1174.66, t + 0.34);
    sweep2.frequency.setValueAtTime(659.25, t);
    sweep2.frequency.exponentialRampToValueAtTime(1760, t + 0.34);

    lfo.frequency.value = 9.5;
    lfoGain.gain.value = 18;
    lfo.connect(lfoGain);
    lfoGain.connect(sweep1.frequency);
    lfoGain.connect(sweep2.frequency);

    const sweepFilter = ctx.createBiquadFilter();
    sweepFilter.type = 'lowpass';
    sweepFilter.frequency.setValueAtTime(900, t);
    sweepFilter.frequency.exponentialRampToValueAtTime(4200, t + 0.28);

    const sEnv = ctx.createGain();
    sEnv.gain.setValueAtTime(0.0001, t);
    sEnv.gain.linearRampToValueAtTime(0.12 * v, t + 0.08);
    sEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);

    sweep1.connect(sweepFilter);
    sweep2.connect(sweepFilter);
    sweepFilter.connect(sEnv);
    sEnv.connect(this.sfxGain);
    if (this.fxSend) {
      const send = ctx.createGain();
      send.gain.value = 0.55;
      sEnv.connect(send);
      send.connect(this.fxSend);
    }

    lfo.start(t);
    sweep1.start(t);
    sweep2.start(t);
    lfo.stop(t + 0.5);
    sweep1.stop(t + 0.5);
    sweep2.stop(t + 0.5);

    // 3. Shimmering Lydian/maj9 FM bell arpeggio (D5, F#5, A5, C#6, E6, F#6, A6, D7)
    const sparkleMidi = [74, 78, 81, 85, 88, 90, 93, 98];
    sparkleMidi.forEach((midi, idx) => {
      const noteTime = t + idx * 0.044;
      const dur = 0.38 + idx * 0.045;
      this.playMagicBellTone(midiToFreq(midi), noteTime, dur, 0.145 * v, 2.756, 0.62);
    });
  }

  /**
   * Sparkling monster-banishment finale sound:
   * - High twinkling crystal star chimes
   * - Warm luminous major-9th magical resolution chord
   * - Soft ascending stardust poof
   */
  private playMagicalBanish(volume: number): void {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const v = Math.max(0.1, Math.min(1, volume));

    // 1. Twinkling high fairy-dust bell cluster
    const twinkles = [
      { midi: 86, dt: 0.0, g: 0.13 },
      { midi: 90, dt: 0.055, g: 0.12 },
      { midi: 93, dt: 0.11, g: 0.13 },
      { midi: 97, dt: 0.16, g: 0.11 },
      { midi: 98, dt: 0.22, g: 0.14 },
      { midi: 102, dt: 0.29, g: 0.095 },
      { midi: 105, dt: 0.37, g: 0.08 },
    ];
    for (const tw of twinkles) {
      this.playMagicBellTone(midiToFreq(tw.midi), t + tw.dt, 0.58, tw.g * v, 3.01, 0.72);
    }

    // 2. Luminous Dmaj9 magical bloom chord
    const chord = [62, 69, 73, 76, 78];
    chord.forEach((midi, i) => {
      const start = t + 0.03 + i * 0.025;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(midi), start);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, start);
      filter.frequency.exponentialRampToValueAtTime(850, start + 0.85);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.065 * v, start + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.92);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.sfxGain!);
      if (this.fxSend) {
        const send = ctx.createGain();
        send.gain.value = 0.55;
        env.connect(send);
        send.connect(this.fxSend);
      }

      osc.start(start);
      osc.stop(start + 0.96);
    });

    // 3. Soft shimmering poof air burst
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.Q.value = 2.0;
      hp.frequency.setValueAtTime(2400, t + 0.02);
      hp.frequency.exponentialRampToValueAtTime(5200, t + 0.32);

      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(0.0001, t + 0.02);
      nEnv.gain.linearRampToValueAtTime(0.09 * v, t + 0.08);
      nEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);

      noise.connect(hp);
      hp.connect(nEnv);
      nEnv.connect(this.sfxGain);
      noise.start(t + 0.02);
      noise.stop(t + 0.45);
    }
  }

  private playMagicBellTone(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    modRatio: number,
    echoAmount: number
  ): void {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;

    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const shimmer = ctx.createOscillator();
    const shimmerGain = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, startTime);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * modRatio, startTime);
    modGain.gain.setValueAtTime(freq * 1.15, startTime);
    modGain.gain.exponentialRampToValueAtTime(1.0, startTime + Math.min(0.22, duration * 0.45));

    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(freq * 2.0, startTime);
    shimmerGain.gain.setValueAtTime(peakGain * 0.42, startTime);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.55);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.006);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.28, startTime + duration * 0.32);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(this.sfxGain);
    env.connect(this.sfxGain);

    if (this.fxSend && echoAmount > 0) {
      const send = ctx.createGain();
      send.gain.value = echoAmount;
      env.connect(send);
      send.connect(this.fxSend);
    }

    carrier.start(startTime);
    mod.start(startTime);
    shimmer.start(startTime);
    carrier.stop(startTime + duration + 0.03);
    mod.stop(startTime + duration + 0.03);
    shimmer.stop(startTime + duration + 0.03);
  }

  private playSynthTone(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    endFreq?: number
  ): void {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playSynthSfx(name: SfxName, volume: number): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const v = Math.max(0.05, Math.min(1, volume));

    switch (name) {
      case 'key_tap': {
        const pitch = 520 + Math.random() * 90;
        this.playSynthTone(pitch, t, 0.055, 'triangle', 0.16 * v, pitch * 0.72);
        break;
      }
      case 'footstep': {
        const pitch = 155 + Math.random() * 35;
        this.playSynthTone(pitch, t, 0.05, 'sine', 0.09 * v, 85);
        break;
      }
      case 'click': {
        this.playSynthTone(640, t, 0.07, 'triangle', 0.2 * v, 880);
        break;
      }
      case 'error': {
        this.playSynthTone(240, t, 0.14, 'sawtooth', 0.14 * v, 175);
        this.playSynthTone(185, t + 0.11, 0.16, 'sawtooth', 0.12 * v, 140);
        break;
      }
      case 'coin': {
        this.playSynthTone(988, t, 0.09, 'sine', 0.22 * v);
        this.playSynthTone(1319, t + 0.08, 0.22, 'sine', 0.24 * v);
        break;
      }
      case 'shop_buy': {
        const notes = [523, 659, 784, 1047];
        notes.forEach((f, i) => {
          this.playSynthTone(f, t + i * 0.06, 0.2, 'triangle', 0.2 * v);
        });
        break;
      }
      case 'level_up': {
        const notes = [523, 659, 784, 1047, 1319, 1568];
        notes.forEach((f, i) => {
          this.playMagicBellTone(f, t + i * 0.085, 0.45, 0.16 * v, 2.756, 0.5);
        });
        break;
      }
      case 'gift_deliver': {
        // Festive F-major holiday chime cascade + sleigh-bell sparkle shimmer!
        const notes = [698.46, 880.0, 1046.5, 1396.91, 1760.0];
        notes.forEach((f, i) => {
          this.playMagicBellTone(f, t + i * 0.065, 0.52, 0.17 * v, 2.5, 0.58);
        });
        this.playSleighBellShimmer(t + 0.03, 0.085 * v, true);
        this.playSleighBellShimmer(t + 0.22, 0.07 * v, true);
        break;
      }
    }
  }

  private playSleighBellShimmer(startTime: number, peakGain: number, toSfx = false): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const dest = toSfx ? this.sfxGain : this.bgmGain;
    if (!dest) return;
    const ctx = this.ctx;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(6800, startTime);
    bp.Q.value = 2.8;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.17);

    noise.connect(bp);
    bp.connect(env);
    env.connect(dest);
    noise.start(startTime);
    noise.stop(startTime + 0.19);

    // Metallic jingle-bell cluster overtones
    const bellFreqs = [3520, 4435, 5274];
    for (let i = 0; i < bellFreqs.length; i++) {
      const osc = ctx.createOscillator();
      const bEnv = ctx.createGain();
      const t0 = startTime + i * 0.008;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(bellFreqs[i], t0);
      bEnv.gain.setValueAtTime(0.0001, t0);
      bEnv.gain.linearRampToValueAtTime(peakGain * 0.28, t0 + 0.004);
      bEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      osc.connect(bEnv);
      bEnv.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.16);
    }
  }

  private recordWinterSfx(name: 'snow_footstep' | 'winter_sparkle' | 'winter_glow'): void {
    this.winterSfxCounts[name] += 1;
    this.lastWinterSfx = {
      name,
      count: this.winterSfxCounts[name],
      time: this.ctx ? this.ctx.currentTime : performance.now() * 0.001,
    };
  }

  private playSnowFootstep(volume: number): void {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const v = Math.max(0.08, Math.min(1, volume));
    this.snowStepLeft = !this.snowStepLeft;
    const sideBias = this.snowStepLeft ? 0.94 : 1.06;
    const jitter = 0.94 + Math.random() * 0.12;
    this.recordWinterSfx('snow_footstep');

    // 1. Soft muffled boot-into-snow compression thump
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = 'triangle';
    thumpOsc.frequency.setValueAtTime(132 * sideBias * jitter, t);
    thumpOsc.frequency.exponentialRampToValueAtTime(58, t + 0.07);
    thumpGain.gain.setValueAtTime(0.0001, t);
    thumpGain.gain.linearRampToValueAtTime(0.11 * v, t + 0.008);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    thumpOsc.connect(thumpGain);
    thumpGain.connect(this.sfxGain);
    thumpOsc.start(t);
    thumpOsc.stop(t + 0.085);

    if (!this.noiseBuffer) return;
    const maxOffset = Math.max(0.05, this.noiseBuffer.duration - 0.25);

    // 2. Main crisp packed-snow crunch (two-stage heel-to-toe compression)
    const crunchSrc = ctx.createBufferSource();
    crunchSrc.buffer = this.noiseBuffer;
    const crunchBp = ctx.createBiquadFilter();
    crunchBp.type = 'bandpass';
    crunchBp.frequency.setValueAtTime(1850 * sideBias * jitter, t);
    crunchBp.frequency.linearRampToValueAtTime(2650 * sideBias * jitter, t + 0.065);
    crunchBp.frequency.exponentialRampToValueAtTime(1400, t + 0.16);
    crunchBp.Q.value = 1.45;

    const crunchEnv = ctx.createGain();
    crunchEnv.gain.setValueAtTime(0.0001, t);
    crunchEnv.gain.linearRampToValueAtTime(0.24 * v, t + 0.014);
    crunchEnv.gain.linearRampToValueAtTime(0.13 * v, t + 0.042);
    crunchEnv.gain.linearRampToValueAtTime(0.28 * v, t + 0.064);
    crunchEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.165);

    crunchSrc.connect(crunchBp);
    crunchBp.connect(crunchEnv);
    crunchEnv.connect(this.sfxGain);
    crunchSrc.start(t, Math.random() * maxOffset, 0.18);

    // 3. High crystalline ice-grain crackle
    const grainSrc = ctx.createBufferSource();
    grainSrc.buffer = this.noiseBuffer;
    const grainBp = ctx.createBiquadFilter();
    grainBp.type = 'bandpass';
    grainBp.frequency.setValueAtTime(5100 * sideBias * jitter, t + 0.012);
    grainBp.frequency.linearRampToValueAtTime(6400 * jitter, t + 0.085);
    grainBp.Q.value = 2.3;

    const grainEnv = ctx.createGain();
    grainEnv.gain.setValueAtTime(0.0001, t + 0.01);
    grainEnv.gain.linearRampToValueAtTime(0.15 * v, t + 0.025);
    grainEnv.gain.linearRampToValueAtTime(0.06 * v, t + 0.052);
    grainEnv.gain.linearRampToValueAtTime(0.17 * v, t + 0.072);
    grainEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);

    grainSrc.connect(grainBp);
    grainBp.connect(grainEnv);
    grainEnv.connect(this.sfxGain);
    grainSrc.start(t + 0.01, Math.random() * maxOffset, 0.16);
  }

  private playWinterSparkle(volume: number): void {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const v = Math.max(0.08, Math.min(1, volume));
    this.recordWinterSfx('winter_sparkle');

    // Delicate icy celesta 3-note chime (E6 -> B6 -> E7) with dreamy winter echo
    const pitchJitter = 0.992 + Math.random() * 0.016;
    const notes = [1318.51, 1975.53, 2637.02];
    notes.forEach((freq, i) => {
      this.playMagicBellTone(
        freq * pitchJitter,
        t + i * 0.052,
        0.48,
        (0.115 - i * 0.012) * v,
        3.0,
        0.55
      );
    });

    // Soft frosty air shimmer
    if (this.noiseBuffer) {
      const shimmer = ctx.createBufferSource();
      shimmer.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(5400, t);
      bp.frequency.exponentialRampToValueAtTime(8400, t + 0.24);
      bp.Q.value = 3.2;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.055 * v, t + 0.045);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);

      shimmer.connect(bp);
      bp.connect(env);
      env.connect(this.sfxGain);
      shimmer.start(t, Math.random() * 0.8, 0.3);
    }
  }

  private playWinterGlow(volume: number): void {
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const v = Math.max(0.08, Math.min(1, volume));
    this.recordWinterSfx('winter_glow');

    // Radiant ascending icy-magic arpeggio (A5, C#6, E6, G#6, B6, E7)
    const arp = [880.0, 1108.73, 1318.51, 1661.22, 1975.53, 2637.02];
    arp.forEach((freq, i) => {
      this.playMagicBellTone(
        freq,
        t + i * 0.052,
        0.64,
        (0.135 - i * 0.008) * v,
        3.0,
        0.62
      );
    });

    // High crystalline star-glint sparkles
    const glints = [3135.96, 3951.07, 4698.63, 5274.04];
    glints.forEach((freq, i) => {
      const start = t + 0.14 + i * 0.048;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.042 * v, start + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
      osc.connect(env);
      env.connect(this.sfxGain!);
      if (this.fxSend) {
        const send = ctx.createGain();
        send.gain.value = 0.5;
        env.connect(send);
        send.connect(this.fxSend);
      }
      osc.start(start);
      osc.stop(start + 0.26);
    });

    // Soft wintry chime-wind shimmer swell
    if (this.noiseBuffer) {
      const swell = ctx.createBufferSource();
      swell.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(4200, t);
      bp.frequency.exponentialRampToValueAtTime(7800, t + 0.42);
      bp.Q.value = 2.6;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.07 * v, t + 0.08);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);

      swell.connect(bp);
      bp.connect(env);
      env.connect(this.sfxGain);
      swell.start(t, Math.random() * 0.7, 0.52);
    }
  }
}
