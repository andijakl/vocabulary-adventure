export type ScreenMode = 'title' | 'playing' | 'gameover';

export type MonsterSpeciesId = 'slime' | 'fluff' | 'imp';

export type WorldEnvId = 'home' | 'school' | 'castle' | 'market' | 'christmas' | 'winter' | 'trophy';

export type MapLocationId = 'home' | 'school' | 'castle' | 'market' | 'christmas' | 'winter' | 'trophy';

export type ShopCategory = 'home' | 'garden' | 'school' | 'castle' | 'trophy';

export type MarketStallId = 'monsters' | 'home' | 'garden' | 'school' | 'castle' | 'trophy';

export interface MarketStallDef {
  id: MarketStallId;
  modelName: string;
  title: string;
  signText: string;
  icon: string;
  subtitle: string;
  position: [number, number, number];
  rotationY: number;
  interactOffset: [number, number, number];
  colliderRadius: number;
  accentColor: number;
}

export interface MonsterSpecies {
  id: MonsterSpeciesId;
  nodeName: string;
  name: string;
  emoji: string;
  rewardCoins: number;
  description: string;
}

export interface SpellWordStep {
  label: string;
  icon?: string;
  accepted: string[];
  canonical: string;
}

export interface VocabSpotDef {
  id: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
  env: 'home' | 'school' | 'castle' | 'christmas' | 'winter';
  modelName: string;
  icon: string;
  clue: string;
  /** Optional German vocabulary hint shown on the Winter Learn card */
  germanHint?: string;
  acceptedWords: string[];
  /** When present with 2+ entries, the player must enter ALL listed words to banish the monster */
  requiredWords?: string[];
  /** Structured multi-word steps (e.g. Color + Object in the Grand Castle) */
  wordSteps?: SpellWordStep[];
  /** Optional unmistakable bright color tint applied to the 3D object & preview (Castle) */
  colorTint?: number;
  colorMetallic?: boolean;
  colorBadgeHex?: string;
  displayWord: string;
  position: [number, number, number];
  rotationY: number;
  peekOffset: [number, number, number];
  colliderRadius: number;
  zone: 'living' | 'bedroom' | 'bathroom' | 'kitchen' | 'garden' | 'school' | 'castle' | 'christmas' | 'winter';
  /** If true, this garden prop starts hidden until purchased or level 4 reached */
  gardenShopId?: string;
  /** Present box color variant for Christmas Party family members */
  presentColor?: 'red' | 'blue' | 'gold';
}

export interface CaughtMonster {
  uid: string;
  speciesId: MonsterSpeciesId;
  caughtFromWord: string;
}

export interface ShopItemDef {
  id: string;
  category: ShopCategory;
  name: string;
  icon: string;
  price: number;
  description: string;
  targetSpotId?: string;
  upgradeColor?: number;
  gardenModelName?: string;
  gardenPosition?: [number, number, number];
  gardenRotationY?: number;
  schoolModelName?: string;
  schoolPosition?: [number, number, number];
  schoolRotationY?: number;
  castleModelName?: string;
  castlePosition?: [number, number, number];
  castleRotationY?: number;
  trophyModelName?: string;
  trophyPosition?: [number, number, number];
  trophyRotationY?: number;
  trophyScale?: number;
  trophyElevated?: boolean;
}

export interface ActiveMonster {
  spotId: string;
  speciesId: MonsterSpeciesId;
}

export interface RoyalReportArea {
  areaId: 'home' | 'school' | 'castle' | 'garden';
  name: string;
  icon: string;
  done: number;
  total: number;
  progressClaimed: boolean;
  completeClaimed: boolean;
}

export interface RoyalWordStatus {
  spotId: string;
  icon: string;
  modelName: string;
  colorTint?: number;
  colorMetallic?: boolean;
  colorBadgeHex?: string;
  hasColorWord: boolean;
  displayWord: string;
  env: 'home' | 'school' | 'castle';
  reported: boolean;
  rewardCoins: number;
}

export interface SaveData {
  schemaVersion: number;
  coins: number;
  currentLevel: number;
  caughtMonsters: CaughtMonster[];
  masteredWords: string[];
  winterLearnedWords: string[];
  ownedShopItems: string[];
  royalReportsClaimed: string[];
  totalCaught: number;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    coins: number;
    lives: number;
    level: number;
    env: WorldEnvId;
    bagCount: number;
    masteredCount: number;
    winterPhase?: 'learn' | 'spell';
    winterLearnedCount?: number;
    winterMasteredCount?: number;
    firstPerson?: boolean;
    activeMonsters: ActiveMonster[];
    nearbyStall: MarketStallId | null;
    nearbyRoyalty: boolean;
    player: { x: number; y: number; z: number };
    modalOpen: string | null;
    bgm?: {
      theme: string;
      unlocked: boolean;
      muted: boolean;
      playing: boolean;
      mode: 'christmas_track' | 'winter_track' | 'trophy_track' | 'synth' | 'stopped';
      christmasLoaded: boolean;
      winterLoaded: boolean;
      trophyLoaded: boolean;
    };
    winterSfx?: {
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
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setLevel(level: number): void;
  enterMarket(): void;
  exitMarket(): void;
  openMap(): void;
  travelTo(location: MapLocationId): void;
  moveToMonster(spotId?: string): string | null;
  moveToFamily(spotId?: string): string | null;
  moveToWinterSpot(spotId?: string): string | null;
  learnWinterWord(spotId: string): boolean;
  startWinterSpellPhase(): void;
  moveToStall(stallId: MarketStallId): boolean;
  moveToRoyalty(): boolean;
  openRoyalDialogue(): boolean;
  reportToRoyalty(areaId: 'home' | 'school' | 'castle' | 'garden'): {
    ok: boolean;
    reward: number;
    reply: string;
  };
  submitRoyalWord(word: string): {
    ok: boolean;
    reward: number;
    reply: string;
    matchedSpotId?: string;
  };
  openStall(stallId: MarketStallId): boolean;
  openSpellFor(spotId: string): boolean;
  submitSpell(word: string): boolean;
  sellAllMonsters(): number;
  buyShopItem(itemId: string): boolean;
  exportSaveCode(): string;
  importSaveCode(code: string): boolean;
  openBag(): void;
  openShop(tab?: ShopCategory): void;
  openSaveModal(): void;
  speakCurrentWord(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          cb: () => Record<string, unknown>,
          opts?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
