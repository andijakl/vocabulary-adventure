import * as THREE from 'three';
import type {
  ActiveMonster,
  MapLocationId,
  MarketStallDef,
  MarketStallId,
  MonsterSpeciesId,
  RoyalReportArea,
  RoyalWordStatus,
  SaveData,
  ScreenMode,
  ShopCategory,
  VocabSpotDef,
} from './types';
import { MONSTER_SPECIES, MONSTER_SPECIES_LIST, SHOP_ITEMS, VOCAB_SPOTS } from './vocabData';
import { DEFAULT_SAVE, loadSave, registerAutoSave, saveNow } from './platform';
import { decodeSaveCode, encodeSaveCode } from './saveCode';
import { AudioManager } from './audio';
import { GameWorld } from './world';
import { GameUI } from './ui';

class WitchVocabGame {
  private world: GameWorld;
  private ui: GameUI;
  private audio: AudioManager;

  private screen: ScreenMode = 'title';
  private paused = false;
  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private activeMonsters: ActiveMonster[] = [];
  private inMarket = false;

  private spellTargetSpot: VocabSpotDef | null = null;
  private learnTargetSpot: VocabSpotDef | null = null;
  private spellSolvedWords: string[] = [];
  private spellSolvedStepMap: Record<number, string> = {};
  private spellHintLevel = 0;
  private royalHintLevel = 0;
  private royalHintSpotId: string | null = null;

  // Input state
  private keys = new Set<string>();
  private fpPadDirs = new Set<'forward' | 'backward' | 'left' | 'right'>();
  private fpDragActive = false;
  private fpDragPointerId = -1;
  private fpDragLastX = 0;
  private fpDragLastY = 0;
  private fpDragTotalDist = 0;
  private walkTarget: THREE.Vector3 | null = null;
  private pendingInteractSpotId: string | null = null;
  private pendingInteractStallId: MarketStallId | null = null;
  private pendingInteractRoyalty = false;
  private pendingInteractWinterDoor: 'to_winter' | 'to_christmas' | null = null;
  private nearbySpot: VocabSpotDef | null = null;
  private nearbyStall: MarketStallDef | null = null;
  private nearbyRoyalty = false;
  private nearbyWinterDoor: 'to_winter' | 'to_christmas' | null = null;

  private timer = new THREE.Timer();
  private rafId = 0;
  private footstepTimer = 0;
  private monsterRevealCooldowns = new Map<string, number>();

  constructor(canvas: HTMLCanvasElement) {
    this.world = new GameWorld(canvas);
    this.audio = new AudioManager(false);
    this.world.setMonsterRevealCallback((spotId, speciesId) =>
      this.handleMonsterReveal(spotId, speciesId, 0.85)
    );

    this.ui = new GameUI({
      onStart: () => this.startGame(),
      onToggleMute: () => this.toggleMute(),
      onOpenMap: () => this.openMap(),
      onTravelToLocation: (loc) => this.travelTo(loc),
      onNearbyCta: () => {
        if (this.inMarket && this.nearbyStall) {
          this.openStall(this.nearbyStall.id);
        } else if (this.nearbyRoyalty) {
          this.openRoyalDialogue();
        } else if (this.nearbyWinterDoor) {
          this.travelTo(this.nearbyWinterDoor === 'to_winter' ? 'winter' : 'christmas');
        } else if (this.nearbySpot) {
          this.interactWithSpot(this.nearbySpot.id);
        }
      },
      onSubmitSpell: (word) => this.submitSpell(word),
      onCloseSpell: () => {
        this.spellTargetSpot = null;
        this.spellSolvedWords = [];
        this.spellSolvedStepMap = {};
        this.audio.stopSpeech();
      },
      onConfirmLearnWord: () => this.confirmLearnCurrentWord(),
      onSpeakLearnWord: () => {
        if (this.learnTargetSpot) {
          this.audio.speakWord(this.learnTargetSpot.displayWord, true);
        }
      },
      onCloseLearn: () => {
        this.learnTargetSpot = null;
        this.audio.stopSpeech();
      },
      onFpPadDirChange: (dir, active) => {
        if (active) this.fpPadDirs.add(dir);
        else this.fpPadDirs.delete(dir);
      },
      onRequestHint: () => this.buildNextHint(),
      onSpeakWord: () => this.speakCurrentWord(true),
      onKeyTap: () => this.audio.playSfx('key_tap', 0.55),
      onSellMonster: (uid) => this.sellMonster(uid),
      onSellAll: () => this.sellAllMonsters(),
      onBuyShopItem: (id) => this.buyShopItem(id),
      onSubmitRoyalWord: (word) => this.submitRoyalWord(word),
      onRequestRoyalHint: () => this.buildRoyalHint(),
      onSpeakRoyalHint: () => this.speakRoyalHintWord(true),
      getRoyalClearedWords: () => this.getRoyalClearedWords(),
      getMapProgress: () => this.getMapProgress(),
      onExportSaveCode: () => this.exportSaveCode(),
      onImportSaveCode: (code) => this.importSaveCodeWithFeedback(code),
      getMonsterPreview: (speciesId) => this.world.getMonsterPreview(speciesId),
      getFurniturePreview: (modelName, colorTint, colorMetallic) =>
        this.world.getFurniturePreview(modelName, colorTint, colorMetallic),
      onModalStateChange: () => {
        this.keys.clear();
        this.fpPadDirs.clear();
        this.fpDragActive = false;
        this.walkTarget = null;
        this.syncWindowHandle();
      },
    });

    this.bindInputs(canvas);
    this.registerWindowHandle();
    void this.boot();
  }

  private getWinterPhase(): 'learn' | 'spell' {
    const winterSpots = VOCAB_SPOTS.filter((s) => s.env === 'winter');
    const learned = new Set(this.save.winterLearnedWords ?? []);
    return winterSpots.every((s) => learned.has(s.id)) ? 'spell' : 'learn';
  }

  private getEnvForLevel(level: number): 'home' | 'school' | 'castle' | 'christmas' | 'winter' {
    if (level === 6) return 'winter';
    if (level === 5) return 'christmas';
    if (level === 2) return 'school';
    if (level === 3) return 'castle';
    return 'home';
  }

  private applyLevelEnvironment(level: number): void {
    this.inMarket = false;
    const env = this.getEnvForLevel(level);
    this.world.setEnvironment(env);
    this.audio.setMusicTheme(env);
    this.world.syncChristmasDelivered(this.save.masteredWords);
    this.world.syncWinterProgress(
      this.save.winterLearnedWords ?? [],
      this.save.masteredWords,
      this.getWinterPhase()
    );
  }

  private async boot(): Promise<void> {
    const [loadedSave] = await Promise.all([loadSave(), this.world.loadAssets()]);
    this.save = loadedSave;
    this.audio.setMuted(this.save.muted);
    this.applyLevelEnvironment(this.save.currentLevel);
    this.world.applyOwnedShopItems(this.save.ownedShopItems);

    this.ensureActiveMonsters();
    this.refreshHUD();
    this.ui.setReady();

    registerAutoSave(() => this.save);

    this.timer.connect(document);
    const loop = (now: number) => {
      this.rafId = requestAnimationFrame(loop);
      this.timer.update(now);
      const dt = Math.min(this.timer.getDelta(), 0.05);
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.world.render();
    };
    this.rafId = requestAnimationFrame(loop);
  }

  private bindInputs(canvas: HTMLCanvasElement): void {
    window.addEventListener('resize', () => this.world.resize());

    const ensureAudioUnlocked = () => {
      if (!this.audio.isUnlocked()) {
        this.audio.unlock();
      }
    };
    window.addEventListener('pointerdown', ensureAudioUnlocked, { passive: true });
    window.addEventListener('touchstart', ensureAudioUnlocked, { passive: true });
    window.addEventListener('keydown', ensureAudioUnlocked);

    window.addEventListener('keydown', (e) => {
      if (this.screen !== 'playing') return;
      const modal = this.ui.getActiveModal();
      if (modal !== null) {
        if (e.key === 'Escape') {
          this.ui.closeModals();
        } else if (modal === 'learn' && (e.key === 'Enter' || e.code === 'Space')) {
          e.preventDefault();
          this.confirmLearnCurrentWord();
        }
        return;
      }

      const code = e.code;
      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight'
      ) {
        this.keys.add(code);
        this.walkTarget = null;
        this.pendingInteractSpotId = null;
        this.pendingInteractStallId = null;
        this.pendingInteractRoyalty = false;
        this.pendingInteractWinterDoor = null;
      } else if (code === 'KeyE' || code === 'Space') {
        if (this.inMarket && this.nearbyStall) {
          e.preventDefault();
          this.openStall(this.nearbyStall.id);
        } else if (this.nearbyRoyalty) {
          e.preventDefault();
          this.openRoyalDialogue();
        } else if (this.nearbyWinterDoor) {
          e.preventDefault();
          this.travelTo(this.nearbyWinterDoor === 'to_winter' ? 'winter' : 'christmas');
        } else if (this.nearbySpot) {
          e.preventDefault();
          this.interactWithSpot(this.nearbySpot.id);
        }
      } else if (code === 'KeyM') {
        e.preventDefault();
        this.openMap();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlock();
      if (this.screen !== 'playing' || this.ui.getActiveModal() !== null) return;

      // In 1st-person Winter Wonderland, drag rotates camera and short tap interacts with clicked object!
      if (this.world.isFirstPerson()) {
        this.fpDragActive = true;
        this.fpDragPointerId = e.pointerId;
        this.fpDragLastX = e.clientX;
        this.fpDragLastY = e.clientY;
        this.fpDragTotalDist = 0;
        canvas.setPointerCapture?.(e.pointerId);
        return;
      }

      const pick = this.world.pickAtClientCoords(e.clientX, e.clientY);
      if (pick.stallId) {
        const interactPos = this.world.getStallInteractPosition(pick.stallId);
        if (interactPos) {
          const dist = Math.hypot(
            this.world.witchRoot.position.x - interactPos.x,
            this.world.witchRoot.position.z - interactPos.z
          );
          if (dist < 2.65) {
            e.preventDefault();
            this.openStall(pick.stallId);
          } else {
            this.walkTarget = interactPos;
            this.pendingInteractStallId = pick.stallId;
            this.pendingInteractSpotId = null;
            this.pendingInteractRoyalty = false;
            this.pendingInteractWinterDoor = null;
          }
        }
      } else if (pick.royalty) {
        const interactPos = this.world.getRoyaltyInteractPosition();
        const dist = Math.hypot(
          this.world.witchRoot.position.x - interactPos.x,
          this.world.witchRoot.position.z - interactPos.z
        );
        if (dist < 2.65) {
          e.preventDefault();
          this.openRoyalDialogue();
        } else {
          this.walkTarget = interactPos;
          this.pendingInteractRoyalty = true;
          this.pendingInteractSpotId = null;
          this.pendingInteractStallId = null;
          this.pendingInteractWinterDoor = null;
        }
      } else if (pick.winterDoor) {
        const doorPos = this.world.getWinterDoorPosition(pick.winterDoor);
        const dist = Math.hypot(
          this.world.witchRoot.position.x - doorPos.x,
          this.world.witchRoot.position.z - doorPos.z
        );
        if (dist < 2.8) {
          this.travelTo(pick.winterDoor === 'to_winter' ? 'winter' : 'christmas');
        } else {
          this.walkTarget = doorPos;
          this.pendingInteractWinterDoor = pick.winterDoor;
          this.pendingInteractSpotId = null;
          this.pendingInteractStallId = null;
          this.pendingInteractRoyalty = false;
        }
      } else if (pick.spotId) {
        const spotPos = this.world.getSpotPosition(pick.spotId);
        if (spotPos) {
          const dist = Math.hypot(
            this.world.witchRoot.position.x - spotPos.x,
            this.world.witchRoot.position.z - spotPos.z
          );
          if (dist < 2.75) {
            e.preventDefault();
            this.interactWithSpot(pick.spotId);
          } else {
            this.walkTarget = spotPos;
            this.pendingInteractSpotId = pick.spotId;
            this.pendingInteractStallId = null;
            this.pendingInteractRoyalty = false;
            this.pendingInteractWinterDoor = null;
          }
        }
      } else if (pick.groundPoint) {
        this.walkTarget = pick.groundPoint;
        this.pendingInteractSpotId = null;
        this.pendingInteractStallId = null;
        this.pendingInteractRoyalty = false;
        this.pendingInteractWinterDoor = null;
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!this.fpDragActive || e.pointerId !== this.fpDragPointerId) return;
      if (!this.world.isFirstPerson() || this.ui.getActiveModal() !== null) {
        this.fpDragActive = false;
        return;
      }
      const dx = e.clientX - this.fpDragLastX;
      const dy = e.clientY - this.fpDragLastY;
      this.fpDragLastX = e.clientX;
      this.fpDragLastY = e.clientY;
      this.fpDragTotalDist += Math.hypot(dx, dy);
      this.world.rotateFirstPerson(-dx * 0.0046, -dy * 0.0036);
    });

    const endFpDrag = (e: PointerEvent) => {
      if (!this.fpDragActive || e.pointerId !== this.fpDragPointerId) return;
      const wasTap = this.fpDragTotalDist < 10;
      this.fpDragActive = false;
      this.fpDragPointerId = -1;
      if (wasTap && this.world.isFirstPerson() && this.screen === 'playing' && this.ui.getActiveModal() === null) {
        const pick = this.world.pickAtClientCoords(e.clientX, e.clientY);
        if (pick.winterDoor === 'to_christmas') {
          this.travelTo('christmas');
        } else if (pick.spotId) {
          e.preventDefault();
          this.interactWithSpot(pick.spotId);
        }
      }
    };
    canvas.addEventListener('pointerup', endFpDrag);
    canvas.addEventListener('pointercancel', endFpDrag);
  }

  public startGame(): void {
    this.audio.unlock();
    this.audio.playSfx('click');
    this.screen = 'playing';
    this.ui.showGameplay();
    this.ensureActiveMonsters();
    if (this.activeMonsters.length > 0) {
      const firstSpecies = this.activeMonsters[0].speciesId;
      window.setTimeout(() => {
        if (this.screen === 'playing' && this.ui.getActiveModal() === null) {
          this.audio.playMonsterAppear(firstSpecies, 0.88);
        }
      }, 150);
      if (this.activeMonsters.length > 1) {
        const secondSpecies = this.activeMonsters[1].speciesId;
        window.setTimeout(() => {
          if (this.screen === 'playing' && this.ui.getActiveModal() === null) {
            this.audio.playMonsterAppear(secondSpecies, 0.68);
          }
        }, 520);
      }
    }
    this.refreshHUD();
    this.ui.showToast(
      this.save.currentLevel === 6
        ? this.getWinterPhase() === 'learn'
          ? '❄️ Welcome to Winter Wonderland! Explore in 1st-person and learn all 10 English words! ✨'
          : '❄️ Phase 2: Walk up to each Winter object and spell its English word to collect it! ✨'
        : this.save.currentLevel === 5
          ? '🎄 Welcome to the Christmas Party! Spell each family member to give them a present! 🎁'
          : this.save.currentLevel === 3
            ? '🏰 Welcome to the Grand Castle! Spell Colors + Objects & visit the King & Queen!'
            : this.save.currentLevel === 2
              ? '🌙 Explore the Nighttime School with your flashlight! 🔦'
              : 'Find the sparkling monsters hiding in your home! ✨',
      3400
    );
    this.syncWindowHandle();
  }

  public openMap(): void {
    this.audio.unlock();
    this.audio.playSfx('click');
    this.ui.openMapModal();
  }

  public travelTo(location: MapLocationId): void {
    this.audio.unlock();
    this.audio.playSfx('level_up', 0.52);
    if (location === 'market') {
      this.enterMarket();
      return;
    }
    if (location === 'trophy') {
      this.enterTrophyHall();
      return;
    }
    const targetLevel =
      location === 'winter'
        ? 6
        : location === 'christmas'
          ? 5
          : location === 'school'
            ? 2
            : location === 'castle'
              ? 3
              : 1;
    this.setLevel(targetLevel);
    if (location === 'winter') {
      this.ui.showToast(
        this.getWinterPhase() === 'learn'
          ? '❄️ Welcome to Winter Wonderland! Walk around in 1st-person & learn all 10 words first! 📖'
          : '❄️ Winter Wonderland — Phase 2! Walk up to each object & spell its English word! ✨',
        3600
      );
    } else if (location === 'christmas') {
      this.ui.showToast(
        '🎄 Welcome to the Christmas Party! Spell each family member to give them a present! 🎁',
        3400
      );
    } else if (location === 'castle') {
      this.ui.showToast(
        '🏰 Welcome to the Grand Castle! Spell Color + Object & talk to the King & Queen! 👑',
        3400
      );
    } else if (location === 'school') {
      this.ui.showToast('🌙 Welcome to Level 2: Nighttime School! Shine your flashlight! 🔦', 3200);
    } else {
      this.ui.showToast('🏠 Welcome back to your Cozy Witch Home! ✨', 2600);
    }
  }

  public enterTrophyHall(): void {
    this.audio.unlock();
    this.audio.playSfx('click');
    this.inMarket = false;
    this.walkTarget = null;
    this.pendingInteractSpotId = null;
    this.pendingInteractStallId = null;
    this.pendingInteractRoyalty = false;
    this.pendingInteractWinterDoor = null;
    this.nearbySpot = null;
    this.nearbyStall = null;
    this.nearbyRoyalty = false;
    this.nearbyWinterDoor = null;
    this.footstepTimer = 0.08;
    this.world.setHighlightedStall(null);
    this.world.setRoyaltyHighlighted(false);
    this.ui.closeModals(true);
    this.world.setEnvironment('trophy');
    this.world.applyOwnedShopItems(this.save.ownedShopItems);
    this.audio.setMusicTheme('trophy');
    this.activeMonsters = [];
    this.world.syncActiveMonsters([]);
    this.refreshHUD();
    const trophyItems = SHOP_ITEMS.filter((i) => i.category === 'trophy');
    const ownedCount = trophyItems.filter((i) => this.save.ownedShopItems.includes(i.id)).length;
    this.ui.showToast(
      ownedCount > 0
        ? `🏆 Welcome to your Trophy Hall! ${ownedCount}/${trophyItems.length} shining treasures displayed! ✨`
        : '🏆 Welcome to the Trophy Hall! Visit the Trophy Stall at the Magic Market to collect glowing treasures! ✨',
      3400
    );
  }

  public setLevel(level: number): void {
    const clamped = Math.max(1, Math.min(6, Math.floor(level)));
    this.save.currentLevel = clamped;
    this.inMarket = false;
    this.walkTarget = null;
    this.pendingInteractSpotId = null;
    this.pendingInteractStallId = null;
    this.pendingInteractRoyalty = false;
    this.pendingInteractWinterDoor = null;
    this.nearbySpot = null;
    this.nearbyStall = null;
    this.nearbyRoyalty = false;
    this.nearbyWinterDoor = null;
    this.footstepTimer = 0.08;
    this.world.setHighlightedStall(null);
    this.world.setRoyaltyHighlighted(false);
    this.ui.closeModals(true);
    this.applyLevelEnvironment(clamped);
    this.world.applyOwnedShopItems(this.save.ownedShopItems);
    this.activeMonsters = [];
    this.ensureActiveMonsters(this.screen === 'playing' ? 190 : undefined);
    this.refreshHUD();
    saveNow(this.save);
  }

  public enterMarket(): void {
    if (this.inMarket) return;
    this.audio.unlock();
    this.audio.playSfx('click');
    this.inMarket = true;
    this.walkTarget = null;
    this.pendingInteractSpotId = null;
    this.pendingInteractStallId = null;
    this.pendingInteractRoyalty = false;
    this.nearbySpot = null;
    this.nearbyStall = null;
    this.nearbyRoyalty = false;
    this.footstepTimer = 0.08;
    this.world.setRoyaltyHighlighted(false);
    this.ui.closeModals(true);
    this.world.setEnvironment('market');
    this.audio.setMusicTheme('market');
    this.refreshHUD();
    this.ui.showToast(
      '🏪 Welcome to the 3D Magic Market! Walk up to any stall to sell or buy upgrades! ✨',
      3200
    );
  }

  public exitMarket(): void {
    if (!this.inMarket) return;
    this.audio.unlock();
    this.audio.playSfx('click');
    this.inMarket = false;
    this.walkTarget = null;
    this.pendingInteractSpotId = null;
    this.pendingInteractStallId = null;
    this.pendingInteractRoyalty = false;
    this.nearbyStall = null;
    this.world.setHighlightedStall(null);
    this.ui.closeModals(true);
    this.applyLevelEnvironment(this.save.currentLevel);
    this.world.applyOwnedShopItems(this.save.ownedShopItems);
    this.ensureActiveMonsters(this.screen === 'playing' ? 190 : undefined);
    this.refreshHUD();
    this.ui.showToast(
      this.save.currentLevel === 5
        ? '🎄 Back at the Christmas Party! 🎁'
        : this.save.currentLevel === 3
          ? '🏰 Back in the Grand Castle! 👑'
          : this.save.currentLevel === 2
            ? '🌙 Back in Level 2: Nighttime School! 🔦'
            : '🏠 Back in your Cozy Witch Home! ✨',
      2400
    );
  }

  public openStall(stallId: MarketStallId): boolean {
    this.audio.unlock();
    this.audio.playSfx('click');
    this.walkTarget = null;
    this.pendingInteractStallId = null;
    this.ui.openStallModal(stallId);
    return true;
  }

  public openRoyalDialogue(): boolean {
    if (this.world.currentEnv !== 'castle') return false;
    this.audio.unlock();
    this.audio.playSfx('click');
    this.walkTarget = null;
    this.pendingInteractRoyalty = false;
    this.royalHintLevel = 0;
    this.royalHintSpotId = null;
    this.ui.openRoyalModal();
    return true;
  }

  private getRoyalClearedWords(): RoyalWordStatus[] {
    const mastered = new Set(this.save.masteredWords);
    const claimed = new Set(this.save.royalReportsClaimed ?? []);
    // Put castle words first so kids in the castle immediately see their castle words, followed by school & home
    const ordered = VOCAB_SPOTS.filter((s) => s.env !== 'christmas' && s.env !== 'winter').sort((a, b) => {
      const rank = (env: string) => (env === 'castle' ? 0 : env === 'school' ? 1 : 2);
      return rank(a.env) - rank(b.env);
    });
    return ordered
      .filter((spot) => mastered.has(spot.id))
      .map((spot) => ({
        spotId: spot.id,
        icon: spot.icon,
        modelName: spot.modelName,
        colorTint: spot.colorTint,
        colorMetallic: spot.colorMetallic,
        colorBadgeHex: spot.colorBadgeHex,
        hasColorWord: Boolean(spot.wordSteps && spot.wordSteps.length >= 2),
        displayWord: spot.displayWord,
        env: spot.env as 'home' | 'school' | 'castle',
        reported: claimed.has(`word_${spot.id}`),
        rewardCoins: spot.env === 'castle' ? 20 : 15,
      }));
  }

  private matchesVocabSpot(spot: VocabSpotDef, cleanedInput: string): boolean {
    if (spot.acceptedWords.includes(cleanedInput)) return true;
    if (spot.requiredWords && spot.requiredWords.includes(cleanedInput)) return true;
    if (spot.wordSteps && spot.wordSteps.length >= 2) {
      const tokens = cleanedInput.split(' ').filter(Boolean);
      if (tokens.length === 2) {
        const [t0, t1] = tokens;
        const s0 = spot.wordSteps[0];
        const s1 = spot.wordSteps[1];
        if (
          (s0.accepted.includes(t0) && s1.accepted.includes(t1)) ||
          (s0.accepted.includes(t1) && s1.accepted.includes(t0))
        ) {
          return true;
        }
      }
    }
    return false;
  }

  private getNextUnreportedSpot(): VocabSpotDef | null {
    const cleared = this.getRoyalClearedWords();
    const targetStatus =
      (this.royalHintSpotId
        ? cleared.find((c) => c.spotId === this.royalHintSpotId && !c.reported)
        : null) ?? cleared.find((c) => !c.reported);
    if (!targetStatus) return null;
    this.royalHintSpotId = targetStatus.spotId;
    return VOCAB_SPOTS.find((s) => s.id === targetStatus.spotId) ?? null;
  }

  private buildRoyalHint(): string {
    const spot = this.getNextUnreportedSpot();
    this.audio.playSfx('click', 0.45);
    if (!spot) {
      const cleared = this.getRoyalClearedWords();
      if (cleared.length === 0) {
        return 'Catch a monster first, then come back and spell its word for the King & Queen!';
      }
      return 'You already told the King & Queen every word you cleared! Catch more monsters for more gold!';
    }

    this.royalHintLevel = Math.min(3, this.royalHintLevel + 1);
    const isColorObject = Boolean(spot.wordSteps && spot.wordSteps.length >= 2);
    const canonical = isColorObject
      ? spot.wordSteps!.map((s) => s.canonical).join(' ').toUpperCase()
      : spot.acceptedWords[0].toUpperCase();

    const maskWord = (w: string, level: number) => {
      const chars = w.split('');
      if (level === 1) {
        return `${chars[0]} ${chars.slice(1).map(() => '_').join(' ')}`;
      }
      if (level === 2) {
        return chars.map((ch, i) => (i === 0 || i === 1 || i === chars.length - 1 ? ch : '_')).join(' ');
      }
      return w;
    };

    const parts = canonical.split(' ');
    const prefix = isColorObject ? '🎨 Color + Object Hint' : `${spot.icon} Hint`;
    if (this.royalHintLevel === 1) {
      return `${prefix}: ${parts.map((p) => maskWord(p, 1)).join('   ')} (${isColorObject ? '2 words with space' : `${canonical.replace(/\s/g, '').length} letters`})`;
    }
    if (this.royalHintLevel === 2) {
      return `${prefix}: ${parts.map((p) => maskWord(p, 2)).join('   ')}`;
    }
    return `${isColorObject ? '🎨 Try typing (Color + Object)' : `${spot.icon} Try typing`}: ${canonical}`;
  }

  private speakRoyalHintWord(allowWhenMuted = false): void {
    const spot = this.getNextUnreportedSpot();
    if (!spot) return;
    const phrase =
      spot.wordSteps && spot.wordSteps.length >= 2
        ? spot.wordSteps.map((s) => s.canonical).join(' ')
        : spot.acceptedWords[0].toLowerCase() === 'tv'
          ? 'T V'
          : spot.acceptedWords[0];
    this.audio.speakWord(phrase, allowWhenMuted);
  }

  public submitRoyalWord(rawInput: string): {
    ok: boolean;
    reward: number;
    reply: string;
    matchedSpotId?: string;
  } {
    const cleaned = rawInput.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!cleaned) {
      this.audio.playSfx('error', 0.5);
      return {
        ok: false,
        reward: 0,
        reply: 'Type a cleared word first (for Castle items, type COLOR + OBJECT like "red chair"), or tap 💡 Hint!',
      };
    }

    const mastered = new Set(this.save.masteredWords);
    const clearedSpots = VOCAB_SPOTS.filter(
      (s) => s.env !== 'christmas' && s.env !== 'winter' && mastered.has(s.id)
    );

    if (clearedSpots.length === 0) {
      this.audio.playSfx('error', 0.5);
      return {
        ok: false,
        reward: 0,
        reply: 'Head out and banish a monster first, then come back and type its word for Royal Gold!',
      };
    }

    // Prefer an unreported cleared spot if multiple spots share a word (e.g., clock in home vs school)
    if (!this.save.royalReportsClaimed) this.save.royalReportsClaimed = [];
    const claimed = new Set(this.save.royalReportsClaimed);

    const matchingCleared = clearedSpots.filter((s) => this.matchesVocabSpot(s, cleaned));
    if (matchingCleared.length > 0) {
      const unreported = matchingCleared.find((s) => !claimed.has(`word_${s.id}`));
      if (!unreported) {
        const already = matchingCleared[0];
        this.audio.playSfx('coin', 0.45);
        return {
          ok: true,
          reward: 0,
          matchedSpotId: already.id,
          reply: `"We already cheered for the ${already.displayWord.toUpperCase()}!" smiles the Queen. "Tell us another cleared word, or tap 💡 Hint!"`,
        };
      }

      const wordKey = `word_${unreported.id}`;
      this.save.royalReportsClaimed.push(wordKey);
      let reward = unreported.env === 'castle' ? 20 : 15;

      // Check if this completes reporting ALL spots in that realm for a bonus!
      const realmSpots = VOCAB_SPOTS.filter((s) => s.level === unreported.level);
      const realmBonusKey = `realm_words_complete_${unreported.level}`;
      const allRealmReported = realmSpots.every(
        (s) => mastered.has(s.id) && this.save.royalReportsClaimed.includes(`word_${s.id}`)
      );
      let bonusText = '';
      if (allRealmReported && !this.save.royalReportsClaimed.includes(realmBonusKey)) {
        this.save.royalReportsClaimed.push(realmBonusKey);
        reward += 30;
        bonusText = ' +30 Bonus for reporting every word in that realm!';
      }

      this.save.coins += reward;
      this.royalHintLevel = 0;
      this.royalHintSpotId = null;
      this.audio.playSfx('level_up', 0.68);
      this.world.spawnMagicBurst(this.world.getRoyaltyInteractPosition(), 26);

      const speakerCheer =
        unreported.env === 'castle'
          ? `"Magnificent!" cheers the King. "The ${unreported.displayWord.toUpperCase()} is sparkling clean again! Here are ${reward} royal gold coins!${bonusText}"`
          : `"Bravo, brave witch!" smiles the Queen. "You saved the ${unreported.displayWord.toUpperCase()}! Please accept ${reward} royal gold coins!${bonusText}"`;

      this.refreshHUD();
      saveNow(this.save);
      return {
        ok: true,
        reward,
        matchedSpotId: unreported.id,
        reply: speakerCheer,
      };
    }

    // Check if the player typed only the Color or only the Object of a cleared Castle item
    const singleToken = cleaned.split(' ').filter(Boolean);
    if (singleToken.length === 1) {
      const tok = singleToken[0];
      const partialClearedCastle = clearedSpots.find(
        (s) =>
          !claimed.has(`word_${s.id}`) &&
          s.wordSteps &&
          s.wordSteps.length >= 2 &&
          (s.wordSteps[0].accepted.includes(tok) || s.wordSteps[1].accepted.includes(tok))
      );
      if (partialClearedCastle && partialClearedCastle.wordSteps) {
        const typedColorOnly = partialClearedCastle.wordSteps[0].accepted.includes(tok);
        this.audio.playSfx('error', 0.55);
        return {
          ok: false,
          reward: 0,
          reply: typedColorOnly
            ? `"You got the color!" cheers the King. "For Castle items, type COLOR + OBJECT together with a space (like 'red chair')!"`
            : `"Almost!" smiles the Queen. "For Castle items, type BOTH the COLOR + OBJECT with a space (like 'red chair')!"`,
        };
      }
    }

    // Check if they typed a valid game word that hasn't been cleared yet
    const unclearedMatch = VOCAB_SPOTS.find((s) => this.matchesVocabSpot(s, cleaned));
    if (unclearedMatch) {
      this.audio.playSfx('error', 0.55);
      return {
        ok: false,
        reward: 0,
        reply: `"Ooh, a sneaky monster still hides at the ${unclearedMatch.displayWord.toUpperCase()}!" says the King. "Banish it first, then tell us!"`,
      };
    }

    this.audio.playSfx('error', 0.55);
    return {
      ok: false,
      reward: 0,
      reply: 'Hmm, we did not recognize that yet! For Castle items, type COLOR + OBJECT (like "red chair"), or tap 💡 Hint!',
    };
  }

  private getMapProgress() {
    const mastered = new Set(this.save.masteredWords);
    const learned = new Set(this.save.winterLearnedWords ?? []);
    const homeSpots = VOCAB_SPOTS.filter((s) => s.level === 1);
    const schoolSpots = VOCAB_SPOTS.filter((s) => s.level === 2);
    const castleSpots = VOCAB_SPOTS.filter((s) => s.level === 3);
    const christmasSpots = VOCAB_SPOTS.filter((s) => s.level === 5);
    const winterSpots = VOCAB_SPOTS.filter((s) => s.level === 6);
    const trophyItems = SHOP_ITEMS.filter((i) => i.category === 'trophy');
    const ownedSet = new Set(this.save.ownedShopItems);
    return {
      homeDone: homeSpots.filter((s) => mastered.has(s.id)).length,
      homeTotal: homeSpots.length,
      schoolDone: schoolSpots.filter((s) => mastered.has(s.id)).length,
      schoolTotal: schoolSpots.length,
      castleDone: castleSpots.filter((s) => mastered.has(s.id)).length,
      castleTotal: castleSpots.length,
      christmasDone: christmasSpots.filter((s) => mastered.has(s.id)).length,
      christmasTotal: christmasSpots.length,
      winterLearned: winterSpots.filter((s) => learned.has(s.id)).length,
      winterDone: winterSpots.filter((s) => mastered.has(s.id)).length,
      winterTotal: winterSpots.length,
      trophyOwned: trophyItems.filter((i) => ownedSet.has(i.id)).length,
      trophyTotal: trophyItems.length,
    };
  }

  private getRoyalReportAreas(): RoyalReportArea[] {
    const mastered = new Set(this.save.masteredWords);
    const claimed = new Set(this.save.royalReportsClaimed ?? []);
    const makeArea = (
      areaId: RoyalReportArea['areaId'],
      name: string,
      icon: string,
      levelNum: 1 | 2 | 3 | 4
    ): RoyalReportArea => {
      const spots = VOCAB_SPOTS.filter((s) => s.level === levelNum);
      const done = spots.filter((s) => mastered.has(s.id)).length;
      return {
        areaId,
        name,
        icon,
        done,
        total: spots.length,
        progressClaimed: claimed.has(`${areaId}_progress`),
        completeClaimed: claimed.has(`${areaId}_complete`),
      };
    };

    return [
      makeArea('home', 'Cozy Home', '🏠', 1),
      makeArea('school', 'Night School', '🌙', 2),
      makeArea('castle', 'Grand Castle', '🏰', 3),
      makeArea('garden', 'Magic Garden', '🌸', 4),
    ];
  }

  public reportToRoyalty(areaId: RoyalReportArea['areaId']): {
    ok: boolean;
    reward: number;
    reply: string;
  } {
    const area = this.getRoyalReportAreas().find((a) => a.areaId === areaId);
    if (!area || area.done === 0) {
      return {
        ok: false,
        reward: 0,
        reply: 'Head out and banish a monster there first, then tell us all about your victory!',
      };
    }

    const isComplete = area.done >= area.total;
    const progressKey = `${areaId}_progress`;
    const completeKey = `${areaId}_complete`;
    let reward = 0;

    if (!this.save.royalReportsClaimed) this.save.royalReportsClaimed = [];

    if (isComplete && !area.completeClaimed) {
      reward += 50;
      if (!this.save.royalReportsClaimed.includes(progressKey)) {
        this.save.royalReportsClaimed.push(progressKey);
      }
      this.save.royalReportsClaimed.push(completeKey);
    } else if (!area.progressClaimed) {
      reward += 25;
      this.save.royalReportsClaimed.push(progressKey);
    }

    if (reward > 0) {
      this.save.coins += reward;
      this.audio.playSfx('level_up', 0.7);
      this.world.spawnMagicBurst(this.world.getRoyaltyInteractPosition(), 30);
    } else {
      this.audio.playSfx('coin', 0.55);
    }

    const reply = isComplete
      ? `"Magnificent!" cheer the King & Queen. "You cleared ALL ${area.total} monsters in the ${area.name}!${reward > 0 ? ` Please accept ${reward} royal gold coins!` : ' The whole kingdom celebrates you!'}"`
      : `"Bravo, brave witch!" smiles the Queen. "Removing ${area.done} of ${area.total} monsters in the ${area.name} is wonderful news!${reward > 0 ? ` Here are ${reward} royal gold coins for your quest!` : ' Tell us again when you clear them all!'}"`;

    this.refreshHUD();
    saveNow(this.save);
    return { ok: true, reward, reply };
  }

  private toggleMute(): void {
    this.audio.unlock();
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    this.save.muted = next;
    saveNow(this.save);
    this.refreshHUD();
  }

  private handleMonsterReveal(
    spotId: string,
    speciesId: MonsterSpeciesId,
    volume = 0.85
  ): void {
    if (this.screen !== 'playing' || this.ui.getActiveModal() !== null) return;
    const now = performance.now();
    const last = this.monsterRevealCooldowns.get(spotId) ?? 0;
    if (now - last < 4200) return;
    this.monsterRevealCooldowns.set(spotId, now);
    this.audio.playMonsterAppear(speciesId, volume);
  }

  private getLevelSpots(level: number): VocabSpotDef[] {
    if (level === 6) return VOCAB_SPOTS.filter((s) => s.level === 6);
    if (level === 5) return VOCAB_SPOTS.filter((s) => s.level === 5);
    if (level <= 1) return VOCAB_SPOTS.filter((s) => s.level === 1);
    if (level === 2) return VOCAB_SPOTS.filter((s) => s.level === 2);
    if (level === 3) return VOCAB_SPOTS.filter((s) => s.level === 3);
    return VOCAB_SPOTS.filter((s) => s.env === this.world.currentEnv);
  }

  private ensureActiveMonsters(announceDelayMs?: number): void {
    const currentEnv = this.world.currentEnv;
    if (currentEnv === 'christmas' || currentEnv === 'winter' || currentEnv === 'trophy') {
      this.activeMonsters = [];
      this.world.syncActiveMonsters([]);
      this.world.syncChristmasDelivered(this.save.masteredWords);
      this.world.syncWinterProgress(
        this.save.winterLearnedWords ?? [],
        this.save.masteredWords,
        this.getWinterPhase()
      );
      this.syncWindowHandle();
      return;
    }

    const desiredCount = 4;
    this.activeMonsters = this.activeMonsters.filter((m) => {
      const sp = VOCAB_SPOTS.find((s) => s.id === m.spotId);
      return sp?.env === currentEnv;
    });
    const activeIds = new Set(this.activeMonsters.map((m) => m.spotId));

    const levelSpots = this.getLevelSpots(this.save.currentLevel);
    const masteredSet = new Set(this.save.masteredWords);
    const unmastered = levelSpots.filter((s) => !masteredSet.has(s.id) && !activeIds.has(s.id));
    const fallbackPool = VOCAB_SPOTS.filter(
      (s) => s.env === currentEnv && !activeIds.has(s.id)
    );

    const pickFrom = (arr: VocabSpotDef[]): VocabSpotDef | null => {
      if (arr.length === 0) return null;
      const idx = Math.floor(Math.random() * arr.length);
      return arr.splice(idx, 1)[0];
    };

    const newlySpawned: ActiveMonster[] = [];
    while (this.activeMonsters.length < desiredCount) {
      const chosen = pickFrom(unmastered) ?? pickFrom(fallbackPool);
      if (!chosen) break;
      const species =
        MONSTER_SPECIES_LIST[Math.floor(Math.random() * MONSTER_SPECIES_LIST.length)];
      const entry: ActiveMonster = { spotId: chosen.id, speciesId: species.id };
      this.activeMonsters.push(entry);
      newlySpawned.push(entry);
      activeIds.add(chosen.id);
    }

    this.world.syncActiveMonsters(this.activeMonsters);
    this.syncWindowHandle();

    if (
      announceDelayMs !== undefined &&
      this.screen === 'playing' &&
      newlySpawned.length > 0
    ) {
      const announced = newlySpawned[0];
      window.setTimeout(() => {
        if (
          this.screen === 'playing' &&
          this.ui.getActiveModal() === null &&
          !this.inMarket &&
          this.activeMonsters.some((m) => m.spotId === announced.spotId)
        ) {
          this.audio.playMonsterAppear(announced.speciesId, 0.85);
        }
      }, announceDelayMs);
    }
  }

  private getSpokenTextForCurrentSpot(): string {
    const spot = this.spellTargetSpot;
    if (!spot) return '';

    const formatSpoken = (w: string) => (w.toLowerCase() === 'tv' ? 'T V' : w);

    if (spot.wordSteps && spot.wordSteps.length >= 2) {
      const remainingSteps = spot.wordSteps.filter((_, i) => !this.spellSolvedStepMap[i]);
      if (remainingSteps.length === spot.wordSteps.length) {
        return spot.wordSteps.map((s) => s.canonical).join(' ');
      }
      if (remainingSteps.length >= 1) {
        return remainingSteps[0].canonical;
      }
    }

    if (spot.requiredWords && spot.requiredWords.length >= 2) {
      const remaining = spot.requiredWords.filter((w) => !this.spellSolvedWords.includes(w));
      if (remaining.length === 1) {
        return formatSpoken(remaining[0]);
      }
      if (remaining.length >= 2) {
        return remaining.map(formatSpoken).join(', or ');
      }
    }
    return formatSpoken(spot.acceptedWords[0]);
  }

  public speakCurrentWord(allowWhenMuted = false): void {
    const phrase = this.getSpokenTextForCurrentSpot();
    if (!phrase) return;
    this.audio.speakWord(phrase, allowWhenMuted);
  }

  public interactWithSpot(spotId: string): boolean {
    const spot = VOCAB_SPOTS.find((s) => s.id === spotId);
    if (!spot) return false;
    if (spot.env === 'winter' && this.getWinterPhase() === 'learn') {
      return this.openLearnFor(spotId);
    }
    return this.openSpellFor(spotId);
  }

  public openLearnFor(spotId: string): boolean {
    const spot = VOCAB_SPOTS.find((s) => s.id === spotId && s.env === 'winter');
    if (!spot) return false;

    this.audio.unlock();
    this.audio.playSfx('winter_sparkle', 0.78);
    this.world.triggerWinterInspectGlow(spot.id);
    this.learnTargetSpot = spot;
    this.walkTarget = null;
    this.pendingInteractSpotId = null;

    const winterSpots = VOCAB_SPOTS.filter((s) => s.env === 'winter');
    const learned = this.save.winterLearnedWords ?? [];
    const alreadyLearned = learned.includes(spot.id);
    this.ui.openLearnModal(spot, learned.length, winterSpots.length, alreadyLearned);

    if (!this.audio.isMuted()) {
      window.setTimeout(() => {
        if (this.learnTargetSpot?.id === spot.id) {
          this.audio.speakWord(spot.displayWord, false);
        }
      }, 360);
    }
    return true;
  }

  public confirmLearnCurrentWord(): void {
    const spot = this.learnTargetSpot;
    if (!spot) return;
    this.learnTargetSpot = null;
    this.audio.stopSpeech();
    this.ui.closeModals(true);
    this.learnWinterWord(spot.id);
  }

  public learnWinterWord(spotId: string): boolean {
    const spot = VOCAB_SPOTS.find((s) => s.id === spotId && s.env === 'winter');
    if (!spot) return false;
    if (!this.save.winterLearnedWords) this.save.winterLearnedWords = [];
    const isNew = !this.save.winterLearnedWords.includes(spot.id);
    if (isNew) {
      this.save.winterLearnedWords.push(spot.id);
      this.save.coins += 5;
      this.audio.playSfx('winter_glow', 0.82);
      window.setTimeout(() => this.audio.playSfx('coin', 0.6), 240);
    } else {
      this.audio.playSfx('winter_sparkle', 0.68);
    }

    const winterSpots = VOCAB_SPOTS.filter((s) => s.env === 'winter');
    const learnedCount = winterSpots.filter((s) => this.save.winterLearnedWords.includes(s.id)).length;
    const justFinishedLearn = isNew && learnedCount >= winterSpots.length;

    this.world.triggerWinterCollectAnim(spot.id);
    this.world.syncWinterProgress(
      this.save.winterLearnedWords,
      this.save.masteredWords,
      this.getWinterPhase()
    );

    if (justFinishedLearn) {
      window.setTimeout(() => this.audio.playSfx('level_up', 0.78), 460);
      this.ui.showToast(
        '🎉 All 10 Winter words learned! Phase 2 unlocked: Walk up to each object and SPELL its English word! ❄️✨',
        4800
      );
    } else if (isNew) {
      this.ui.showToast(
        `📖 Learned "${spot.displayWord.toUpperCase()}" (${learnedCount}/${winterSpots.length})! +5 🪙`,
        2600
      );
    }

    this.refreshHUD();
    saveNow(this.save);
    return true;
  }

  public startWinterSpellPhase(): void {
    const winterSpots = VOCAB_SPOTS.filter((s) => s.env === 'winter');
    this.save.winterLearnedWords = winterSpots.map((s) => s.id);
    this.world.syncWinterProgress(
      this.save.winterLearnedWords,
      this.save.masteredWords,
      'spell'
    );
    this.refreshHUD();
    saveNow(this.save);
  }

  public openSpellFor(spotId: string): boolean {
    const spot = VOCAB_SPOTS.find((s) => s.id === spotId);
    if (!spot) return false;

    if (spot.env === 'christmas' || spot.env === 'winter') {
      this.audio.unlock();
      if (spot.env === 'winter') {
        this.audio.playSfx('winter_sparkle', 0.78);
        this.world.triggerWinterInspectGlow(spot.id);
      } else {
        this.audio.playSfx('click', 0.6);
      }
      this.spellTargetSpot = spot;
      this.spellSolvedWords = [];
      this.spellSolvedStepMap = {};
      this.spellHintLevel = 0;
      this.walkTarget = null;
      this.pendingInteractSpotId = null;
      const alreadyDelivered = this.save.masteredWords.includes(spot.id);
      this.ui.openSpellModal(spot, null, alreadyDelivered);

      if (!this.audio.isMuted()) {
        window.setTimeout(() => {
          if (this.spellTargetSpot?.id === spot.id) {
            this.speakCurrentWord(false);
          }
        }, 420);
      }
      return true;
    }

    const active = this.activeMonsters.find((m) => m.spotId === spotId);
    if (!active) return false;

    this.audio.unlock();
    this.audio.playMonsterAppear(active.speciesId, 0.92);
    this.monsterRevealCooldowns.set(spotId, performance.now());
    this.spellTargetSpot = spot;
    this.spellSolvedWords = [];
    this.spellSolvedStepMap = {};
    this.spellHintLevel = 0;
    this.walkTarget = null;
    this.pendingInteractSpotId = null;
    this.ui.openSpellModal(spot, active.speciesId);

    if (!this.audio.isMuted()) {
      window.setTimeout(() => {
        if (this.spellTargetSpot?.id === spot.id) {
          this.speakCurrentWord(false);
        }
      }, 480);
    }
    return true;
  }

  private getHintTargetInfo(): { label?: string; word: string } {
    const spot = this.spellTargetSpot;
    if (!spot) return { word: '' };
    if (spot.wordSteps && spot.wordSteps.length >= 2) {
      const idx = spot.wordSteps.findIndex((_, i) => !this.spellSolvedStepMap[i]);
      const step = spot.wordSteps[idx >= 0 ? idx : 0];
      return { label: step.label, word: step.canonical.toUpperCase() };
    }
    if (spot.requiredWords && spot.requiredWords.length >= 2) {
      const remaining = spot.requiredWords.find((w) => !this.spellSolvedWords.includes(w));
      return { word: (remaining ?? spot.requiredWords[0]).toUpperCase() };
    }
    return { word: spot.acceptedWords[0].toUpperCase() };
  }

  private buildNextHint(): string {
    if (!this.spellTargetSpot) return '';
    this.audio.playSfx('click', 0.45);
    this.spellHintLevel = Math.min(3, this.spellHintLevel + 1);
    const { label, word } = this.getHintTargetInfo();
    const prefix = label ? `${label}: ` : '';
    const chars = word.split('');
    if (this.spellHintLevel === 1) {
      return `${prefix}${chars[0]} ${chars
        .slice(1)
        .map(() => '_')
        .join(' ')} (${word.length} letters)`;
    }
    if (this.spellHintLevel === 2) {
      const revealed = chars.map((ch, i) => (i === 0 || i === chars.length - 1 || i === 1 ? ch : '_'));
      return `${prefix}${revealed.join(' ')}`;
    }
    return `${prefix}Spell word: ${word}`;
  }

  public submitSpell(rawInput: string): boolean {
    if (!this.spellTargetSpot) return false;
    const cleaned = rawInput.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!cleaned) {
      this.audio.playSfx('error', 0.5);
      this.ui.showSpellFeedback('Type a word first! ✨', false);
      return false;
    }

    const spot = this.spellTargetSpot;

    // 1. Structured Color + Object multi-word steps (Grand Castle)
    if (spot.wordSteps && spot.wordSteps.length >= 2) {
      const steps = spot.wordSteps;
      const tokens = cleaned.split(' ').filter(Boolean);

      let matchedAny = false;
      if (tokens.length >= 2) {
        // Allow typing the whole phrase at once (e.g. "gold bath" or "golden bath")
        for (const tok of tokens) {
          const matchIdx = steps.findIndex(
            (st, idx) => !this.spellSolvedStepMap[idx] && st.accepted.includes(tok)
          );
          if (matchIdx >= 0) {
            this.spellSolvedStepMap[matchIdx] = tok;
            matchedAny = true;
          }
        }
      } else {
        const single = tokens[0];
        const matchIdx = steps.findIndex(
          (st, idx) => !this.spellSolvedStepMap[idx] && st.accepted.includes(single)
        );
        if (matchIdx >= 0) {
          this.spellSolvedStepMap[matchIdx] = single;
          matchedAny = true;
        } else {
          const alreadyIdx = steps.findIndex(
            (st, idx) => Boolean(this.spellSolvedStepMap[idx]) && st.accepted.includes(single)
          );
          if (alreadyIdx >= 0) {
            this.audio.playSfx('error', 0.55);
            this.ui.showSpellFeedback(
              `You already spelled the ${steps[alreadyIdx].label}! Now spell the other part! ✨`,
              false
            );
            return false;
          }
        }
      }

      if (!matchedAny) {
        this.audio.playSfx('error', 0.6);
        this.ui.showSpellFeedback('Almost! Try the Color or Object name, or tap Hint! 💡', false);
        return false;
      }

      this.ui.updateSpellWordSteps(steps, this.spellSolvedStepMap, spot.colorBadgeHex);
      const allSolved = steps.every((_, idx) => Boolean(this.spellSolvedStepMap[idx]));

      if (!allSolved) {
        this.audio.playSfx('coin', 0.65);
        this.spellHintLevel = 0;
        this.ui.clearSpellInput();
        const nextStep = steps.find((_, idx) => !this.spellSolvedStepMap[idx]);
        this.ui.showSpellFeedback(
          `✓ Great! Now spell the ${nextStep?.label ?? 'next word'}! ✨`,
          true
        );
        if (!this.audio.isMuted()) {
          window.setTimeout(() => {
            if (this.spellTargetSpot?.id === spot.id) {
              this.speakCurrentWord(false);
            }
          }, 260);
        }
        return true;
      }
    } else if (spot.requiredWords && spot.requiredWords.length >= 2) {
      // 2. Classic dual-synonym required words (e.g. mat / rug, ruler / rubber)
      const required = spot.requiredWords;
      if (!required.includes(cleaned)) {
        this.audio.playSfx('error', 0.6);
        this.ui.showSpellFeedback('Almost! Try again or tap Hint! 💡', false);
        return false;
      }
      if (this.spellSolvedWords.includes(cleaned)) {
        this.audio.playSfx('error', 0.55);
        this.ui.showSpellFeedback(
          `You already spelled ${cleaned.toUpperCase()}! Now spell the other word! ✨`,
          false
        );
        return false;
      }

      this.spellSolvedWords.push(cleaned);
      this.ui.updateSpellDualProgress(required, this.spellSolvedWords);

      if (this.spellSolvedWords.length < required.length) {
        this.audio.playSfx('coin', 0.65);
        this.spellHintLevel = 0;
        this.ui.clearSpellInput();
        this.ui.showSpellFeedback(
          `✓ Great! ${cleaned.toUpperCase()} solved! Now spell word ${this.spellSolvedWords.length + 1} of ${required.length}! ✨`,
          true
        );
        if (!this.audio.isMuted()) {
          window.setTimeout(() => {
            if (this.spellTargetSpot?.id === spot.id) {
              this.speakCurrentWord(false);
            }
          }, 260);
        }
        return true;
      }
    } else {
      // 3. Standard single-word spot (including Christmas Party family words)
      const isMatch = spot.acceptedWords.includes(cleaned);
      if (!isMatch) {
        this.audio.playSfx('error', 0.6);
        this.ui.showSpellFeedback('Almost! Try again or tap Hint! 💡', false);
        return false;
      }
    }

    // Christmas Party Present-Giving Celebration!
    if (spot.env === 'christmas') {
      const isFirstDelivery = !this.save.masteredWords.includes(spot.id);
      if (isFirstDelivery) {
        this.save.masteredWords.push(spot.id);
        this.save.totalCaught += 1;
      }

      const xmasSpots = VOCAB_SPOTS.filter((s) => s.level === 5);
      const xmasDone = xmasSpots.filter((s) => this.save.masteredWords.includes(s.id)).length;
      const justCompletedAll = isFirstDelivery && xmasDone >= xmasSpots.length;

      let rewardCoins = isFirstDelivery ? 25 : 5;
      if (justCompletedAll) rewardCoins += 50;
      this.save.coins += rewardCoins;

      this.audio.stopSpeech();
      this.audio.playSfx('gift_deliver', 0.85);
      if (justCompletedAll) {
        window.setTimeout(() => this.audio.playSfx('level_up', 0.72), 620);
      }

      this.world.triggerPresentDeliveryAnim(spot.id);
      this.world.syncChristmasDelivered(this.save.masteredWords, spot.id);

      this.spellTargetSpot = null;
      this.spellSolvedWords = [];
      this.spellSolvedStepMap = {};
      this.ui.closeModals(true);

      const toastMsg = justCompletedAll
        ? `🎄🎉 MERRY CHRISTMAS! All ${xmasSpots.length} family members got their presents! (+${rewardCoins} 🪙)`
        : isFirstDelivery
          ? `🎁 Merry Christmas! You gave a present to ${spot.displayWord.toUpperCase()}! (+${rewardCoins} 🪙)`
          : `🎄 ${spot.displayWord.toUpperCase()} loved the extra holiday cheer! (+${rewardCoins} 🪙)`;

      this.ui.showToast(toastMsg, justCompletedAll ? 4600 : 3000);
      this.refreshHUD();
      saveNow(this.save);
      return true;
    }

    // Winter Wonderland Phase 2 (Type & Collect!)
    if (spot.env === 'winter') {
      const isFirstCollect = !this.save.masteredWords.includes(spot.id);
      if (isFirstCollect) {
        this.save.masteredWords.push(spot.id);
        this.save.totalCaught += 1;
      }

      const winterSpots = VOCAB_SPOTS.filter((s) => s.level === 6);
      const winterDone = winterSpots.filter((s) => this.save.masteredWords.includes(s.id)).length;
      const justCompletedAll = isFirstCollect && winterDone >= winterSpots.length;

      let rewardCoins = isFirstCollect ? 25 : 5;
      if (justCompletedAll) rewardCoins += 75;
      this.save.coins += rewardCoins;

      this.audio.stopSpeech();
      this.audio.playSfx('winter_glow', 0.88);
      window.setTimeout(() => this.audio.playSfx('spell_cast', 0.54), 85);
      window.setTimeout(() => this.audio.playSfx('coin', 0.68), 310);
      if (justCompletedAll) {
        window.setTimeout(() => this.audio.playSfx('level_up', 0.8), 620);
      }

      this.world.triggerWinterCollectAnim(spot.id);
      this.world.syncWinterProgress(
        this.save.winterLearnedWords ?? [],
        this.save.masteredWords,
        this.getWinterPhase()
      );

      this.spellTargetSpot = null;
      this.spellSolvedWords = [];
      this.spellSolvedStepMap = {};
      this.ui.closeModals(true);

      const toastMsg = justCompletedAll
        ? `❄️🎉 WINTER MASTER! You collected all ${winterSpots.length} Winter Wonderland words! (+${rewardCoins} 🪙)`
        : isFirstCollect
          ? `❄️✨ Collected ${spot.icon} ${spot.displayWord.toUpperCase()}! (${winterDone}/${winterSpots.length}) +${rewardCoins} 🪙`
          : `❄️ Great spelling of ${spot.displayWord.toUpperCase()}! (+${rewardCoins} 🪙)`;

      this.ui.showToast(toastMsg, justCompletedAll ? 4800 : 3000);
      this.refreshHUD();
      saveNow(this.save);
      return true;
    }

    // Full success! Banish and catch the monster!
    const idx = this.activeMonsters.findIndex((m) => m.spotId === spot.id);
    const caughtEntry = idx >= 0 ? this.activeMonsters.splice(idx, 1)[0] : null;
    const speciesId = caughtEntry?.speciesId ?? 'slime';
    const species = MONSTER_SPECIES[speciesId];

    this.audio.stopSpeech();
    this.audio.playSfx('spell_cast', 0.62);
    window.setTimeout(() => this.audio.playMonsterBanish(speciesId, 0.96), 150);
    window.setTimeout(() => this.audio.playSfx('monster_caught', 0.64), 560);
    this.world.triggerSpellCastAnim(spot.id);

    this.save.caughtMonsters.push({
      uid: `m_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      speciesId,
      caughtFromWord: `${spot.icon} ${spot.displayWord}`,
    });
    this.save.totalCaught += 1;

    const wasNewMastery = !this.save.masteredWords.includes(spot.id);
    if (wasNewMastery) {
      this.save.masteredWords.push(spot.id);
    }

    // Celebrate realm completion without forcibly switching the player to another level!
    let justCompletedRealm = false;
    if (wasNewMastery && this.save.currentLevel <= 3) {
      const levelSpots = this.getLevelSpots(this.save.currentLevel);
      const done = levelSpots.filter((s) => this.save.masteredWords.includes(s.id)).length;
      if (done >= levelSpots.length) {
        justCompletedRealm = true;
      }
    }

    this.spellTargetSpot = null;
    this.spellSolvedWords = [];
    this.spellSolvedStepMap = {};
    this.ui.closeModals(true);

    let levelCompleteMsg = `🎉 Realm Complete! Open the Map to visit another realm or keep playing here! 🗺️`;
    if (this.save.currentLevel === 1) {
      levelCompleteMsg = '🎉 Home Complete! All Home words mastered! Open the Map to visit Nighttime School or keep playing here! 🗺️';
    } else if (this.save.currentLevel === 2) {
      levelCompleteMsg = '🌙 School Complete! All School words mastered! Open the Map to visit the Grand Castle! 🗺️';
    } else if (this.save.currentLevel === 3) {
      levelCompleteMsg = '🏰 Castle Complete! All Castle words mastered! Tell the King & Queen or explore the Map! 👑';
    }

    this.ui.showToast(
      justCompletedRealm ? levelCompleteMsg : `✨ Great spell! Caught ${species.name}!`,
      justCompletedRealm ? 4400 : 2800
    );
    if (justCompletedRealm) {
      window.setTimeout(() => this.audio.playSfx('level_up', 0.72), 680);
    }

    this.ensureActiveMonsters(justCompletedRealm ? 1180 : 1120);
    this.refreshHUD();
    saveNow(this.save);
    return true;
  }

  public exportSaveCode(): string {
    return encodeSaveCode(this.save);
  }

  public importSaveCode(code: string): boolean {
    return this.importSaveCodeWithFeedback(code).ok;
  }

  private importSaveCodeWithFeedback(code: string): { ok: boolean; message: string } {
    const decoded = decodeSaveCode(code);
    if (!decoded) {
      this.audio.playSfx('error', 0.55);
      return {
        ok: false,
        message: 'Invalid save code. Please double-check the code and try again.',
      };
    }

    this.save = decoded;
    this.audio.setMuted(this.save.muted);
    this.applyLevelEnvironment(this.save.currentLevel);
    this.world.applyOwnedShopItems(this.save.ownedShopItems);

    this.activeMonsters = [];
    this.ensureActiveMonsters();
    this.refreshHUD();
    saveNow(this.save);
    this.audio.playSfx('level_up', 0.7);

    const lvlLabel =
      this.save.currentLevel === 5
        ? 'Christmas Party'
        : this.save.currentLevel > 3
          ? 'Master Witch'
          : this.save.currentLevel === 3
            ? 'Level 3 (Grand Castle)'
            : this.save.currentLevel === 2
              ? 'Level 2 (Night School)'
              : 'Level 1 (Home)';
    return {
      ok: true,
      message: `✓ Progress restored! ${lvlLabel} • ${this.save.coins} Gold • ${this.save.caughtMonsters.length} Monsters`,
    };
  }

  private sellMonster(uid: string): void {
    const idx = this.save.caughtMonsters.findIndex((m) => m.uid === uid);
    if (idx < 0) return;
    const m = this.save.caughtMonsters.splice(idx, 1)[0];
    const reward = MONSTER_SPECIES[m.speciesId]?.rewardCoins ?? 20;
    this.save.coins += reward;
    this.audio.playSfx('coin', 0.7);
    if (this.inMarket) this.world.spawnMarketCelebrationBurst('monsters');
    this.ui.showToast(`+${reward} 🪙 Gold coins earned!`, 1800);
    this.refreshHUD();
    saveNow(this.save);
  }

  public sellAllMonsters(): number {
    if (this.save.caughtMonsters.length === 0) return 0;
    let total = 0;
    for (const m of this.save.caughtMonsters) {
      total += MONSTER_SPECIES[m.speciesId]?.rewardCoins ?? 20;
    }
    this.save.caughtMonsters = [];
    this.save.coins += total;
    this.audio.playSfx('coin', 0.75);
    if (this.inMarket) this.world.spawnMarketCelebrationBurst('monsters');
    this.ui.showToast(`🪙 Sold all monsters! +${total} Gold!`, 2400);
    this.refreshHUD();
    saveNow(this.save);
    return total;
  }

  public buyShopItem(itemId: string): boolean {
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return false;
    if (this.save.ownedShopItems.includes(item.id)) return false;
    if (this.save.coins < item.price) {
      this.audio.playSfx('error', 0.5);
      return false;
    }

    this.save.coins -= item.price;
    this.save.ownedShopItems.push(item.id);
    this.world.applyOwnedShopItems(this.save.ownedShopItems);
    if (this.inMarket) {
      this.world.spawnMarketCelebrationBurst(item.category);
    } else {
      this.world.spawnShopPurchaseBurst(item);
    }
    this.audio.playSfx('shop_buy', 0.75);
    this.ui.showToast(
      item.category === 'castle'
        ? `🏰 ${item.name} now shines in the Grand Castle!`
        : item.category === 'school'
          ? `🏫 ${item.name} now decorates the Nighttime School!`
          : item.category === 'garden'
            ? `🌻 ${item.name} is now in your garden!`
            : `✨ ${item.name} now decorates your home!`,
      3000
    );
    this.refreshHUD();
    saveNow(this.save);
    return true;
  }

  private refreshHUD(): void {
    const levelSpots = this.getLevelSpots(this.save.currentLevel);
    const levelDone = levelSpots.filter((s) => this.save.masteredWords.includes(s.id)).length;
    const winterSpots = VOCAB_SPOTS.filter((s) => s.env === 'winter');
    const winterLearnedCount = winterSpots.filter((s) =>
      (this.save.winterLearnedWords ?? []).includes(s.id)
    ).length;

    this.ui.updateHUD({
      coins: this.save.coins,
      bag: this.save.caughtMonsters,
      level: this.save.currentLevel,
      env: this.world.currentEnv,
      levelDone,
      levelTotal: levelSpots.length,
      winterPhase: this.getWinterPhase(),
      winterLearnedCount,
      ownedShopItems: this.save.ownedShopItems,
      muted: this.save.muted,
    });
    this.syncWindowHandle();
  }

  private readGamepadMove(): [number, number] {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      const ax = pad.axes[0] ?? 0;
      const ay = pad.axes[1] ?? 0;
      if (Math.hypot(ax, ay) > 0.22) {
        return [ax, ay];
      }
    }
    return [0, 0];
  }

  private stepSimulation(dt: number): void {
    if (this.screen === 'playing' && this.ui.getActiveModal() === null) {
      let vx = 0;
      let vz = 0;
      const moveSpeed = 5.4;
      let isMoving = false;
      const prevX = this.world.witchRoot.position.x;
      const prevZ = this.world.witchRoot.position.z;

      if (this.world.isFirstPerson()) {
        // 1st-person keyboard turning with ArrowLeft / ArrowRight
        if (this.keys.has('ArrowLeft')) this.world.rotateFirstPerson(2.1 * dt, 0);
        if (this.keys.has('ArrowRight')) this.world.rotateFirstPerson(-2.1 * dt, 0);

        let forward = 0;
        let strafe = 0;
        if (this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.fpPadDirs.has('forward')) {
          forward += 1;
        }
        if (this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.fpPadDirs.has('backward')) {
          forward -= 1;
        }
        if (this.keys.has('KeyA') || this.fpPadDirs.has('left')) strafe -= 1;
        if (this.keys.has('KeyD') || this.fpPadDirs.has('right')) strafe += 1;

        if (forward === 0 && strafe === 0) {
          const [gx, gz] = this.readGamepadMove();
          strafe = gx;
          forward = -gz;
        }

        if (forward !== 0 || strafe !== 0) {
          const len = Math.hypot(forward, strafe);
          const nf = forward / len;
          const ns = strafe / len;
          const yaw = this.world.fpYaw;
          // Forward vector for YXZ rotation is (-sin(yaw), -cos(yaw)); Right is (cos(yaw), -sin(yaw))
          vx = (-Math.sin(yaw) * nf + Math.cos(yaw) * ns) * moveSpeed;
          vz = (-Math.cos(yaw) * nf - Math.sin(yaw) * ns) * moveSpeed;
          this.world.moveWitch(vx, vz, dt);
          isMoving = true;
        } else {
          this.world.moveWitch(0, 0, dt);
        }
      } else {
        if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) vz -= 1;
        if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) vz += 1;
        if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) vx -= 1;
        if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) vx += 1;

        if (vx === 0 && vz === 0) {
          const [gx, gz] = this.readGamepadMove();
          vx = gx;
          vz = gz;
        }

        if (vx !== 0 || vz !== 0) {
          const len = Math.hypot(vx, vz);
          this.world.moveWitch((vx / len) * moveSpeed, (vz / len) * moveSpeed, dt);
          isMoving = true;
        } else if (this.walkTarget) {
          const dx = this.walkTarget.x - this.world.witchRoot.position.x;
          const dz = this.walkTarget.z - this.world.witchRoot.position.z;
          const dist = Math.hypot(dx, dz);
          const stopDist = this.pendingInteractSpotId
            ? 2.15
            : this.pendingInteractStallId || this.pendingInteractRoyalty || this.pendingInteractWinterDoor
              ? 0.95
              : 0.25;
          if (dist <= stopDist) {
            const spotToOpen = this.pendingInteractSpotId;
            const stallToOpen = this.pendingInteractStallId;
            const royalToOpen = this.pendingInteractRoyalty;
            const doorToOpen = this.pendingInteractWinterDoor;
            this.walkTarget = null;
            this.pendingInteractSpotId = null;
            this.pendingInteractStallId = null;
            this.pendingInteractRoyalty = false;
            this.pendingInteractWinterDoor = null;
            this.world.moveWitch(0, 0, dt);
            if (spotToOpen) this.interactWithSpot(spotToOpen);
            else if (stallToOpen) this.openStall(stallToOpen);
            else if (royalToOpen) this.openRoyalDialogue();
            else if (doorToOpen) this.travelTo(doorToOpen === 'to_winter' ? 'winter' : 'christmas');
          } else {
            this.world.moveWitch((dx / dist) * moveSpeed, (dz / dist) * moveSpeed, dt);
            isMoving = true;
          }
        } else {
          this.world.moveWitch(0, 0, dt);
        }
      }

      const movedDist = Math.hypot(
        this.world.witchRoot.position.x - prevX,
        this.world.witchRoot.position.z - prevZ
      );
      if (isMoving && movedDist > 0.002) {
        const inWinter = this.world.currentEnv === 'winter';
        this.footstepTimer -= dt;
        if (this.footstepTimer <= 0) {
          this.footstepTimer = inWinter ? 0.36 : 0.3;
          if (inWinter) {
            this.audio.playSfx('snow_footstep', 0.62);
          } else {
            this.audio.playSfx('footstep', 0.45);
          }
        }
      } else {
        this.footstepTimer = 0.08;
      }

      if (this.inMarket) {
        this.nearbySpot = null;
        this.nearbyRoyalty = false;
        this.nearbyWinterDoor = null;
        this.world.setRoyaltyHighlighted(false);
        this.nearbyStall = this.world.findNearestMarketStall(2.45);
        this.world.setHighlightedStall(this.nearbyStall?.id ?? null);
        this.ui.setNearbyStallPrompt(this.nearbyStall);
      } else {
        this.nearbyStall = null;
        this.world.setHighlightedStall(null);

        this.nearbyRoyalty = this.world.isNearRoyalty(2.45);
        this.world.setRoyaltyHighlighted(this.nearbyRoyalty);
        this.nearbyWinterDoor = this.world.getNearWinterDoor(2.35);

        const prevNearbyId = this.nearbySpot?.id ?? null;
        this.nearbySpot = this.world.findNearestActiveSpot(2.65);
        if (
          this.nearbySpot &&
          this.nearbySpot.id !== prevNearbyId &&
          this.pendingInteractSpotId !== this.nearbySpot.id
        ) {
          const active = this.activeMonsters.find((m) => m.spotId === this.nearbySpot?.id);
          if (active) {
            this.handleMonsterReveal(this.nearbySpot.id, active.speciesId, 0.82);
          }
        }

        if (this.nearbyRoyalty) {
          this.ui.setNearbyRoyaltyPrompt(true);
        } else if (this.nearbyWinterDoor) {
          this.ui.setNearbyWinterDoorPrompt(this.nearbyWinterDoor);
        } else {
          this.ui.setNearbyPrompt(this.nearbySpot);
        }
      }
    } else {
      this.footstepTimer = 0.08;
      this.world.moveWitch(0, 0, dt);
      this.ui.setNearbyPrompt(null);
    }

    this.world.update(dt, this.screen === 'title');
    this.syncWindowHandle();
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: this.save.totalCaught,
        coins: this.save.coins,
        lives: 3,
        level: this.save.currentLevel,
        env: this.world.currentEnv,
        bagCount: this.save.caughtMonsters.length,
        masteredCount: this.save.masteredWords.length,
        winterPhase: this.getWinterPhase(),
        winterLearnedCount: (this.save.winterLearnedWords ?? []).length,
        winterMasteredCount: 0,
        firstPerson: this.world.isFirstPerson(),
        activeMonsters: this.activeMonsters,
        nearbyStall: null,
        nearbyRoyalty: false,
        player: { x: 0, y: 0, z: 0 },
        modalOpen: null,
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const fixedDt = 1 / 60;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(fixedDt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => this.startGame(),
      setLevel: (level: number) => this.setLevel(level),
      enterMarket: () => this.enterMarket(),
      exitMarket: () => this.exitMarket(),
      openMap: () => this.openMap(),
      travelTo: (loc: MapLocationId) => this.travelTo(loc),
      moveToMonster: (spotId?: string) => {
        if (this.inMarket) this.exitMarket();
        const targetId = spotId ?? this.activeMonsters[0]?.spotId;
        if (!targetId) return null;
        const pos = this.world.getSpotPosition(targetId);
        if (!pos) return null;
        this.world.witchRoot.position.set(pos.x, 0, Math.min(5.2, pos.z + 1.65));
        this.nearbySpot = this.world.findNearestActiveSpot(3.0);
        this.ui.setNearbyPrompt(this.nearbySpot);
        this.syncWindowHandle();
        return targetId;
      },
      moveToFamily: (spotId?: string) => {
        if (this.world.currentEnv !== 'christmas') this.travelTo('christmas');
        const xmasSpots = VOCAB_SPOTS.filter((s) => s.env === 'christmas');
        const targetId = spotId ?? xmasSpots[0]?.id;
        if (!targetId) return null;
        const pos = this.world.getSpotPosition(targetId);
        if (!pos) return null;
        this.world.witchRoot.position.set(pos.x, 0, Math.min(5.0, pos.z + 1.45));
        this.nearbySpot = this.world.findNearestActiveSpot(3.0);
        this.ui.setNearbyPrompt(this.nearbySpot);
        this.syncWindowHandle();
        return targetId;
      },
      moveToWinterSpot: (spotId?: string) => {
        if (this.world.currentEnv !== 'winter') this.travelTo('winter');
        const winterSpots = VOCAB_SPOTS.filter((s) => s.env === 'winter');
        const targetId = spotId ?? winterSpots[0]?.id;
        if (!targetId) return null;
        const pos = this.world.getSpotPosition(targetId);
        if (!pos) return null;
        this.world.witchRoot.position.set(pos.x, 0, Math.min(9.5, pos.z + 2.15));
        this.world.lookAtWorldPoint(pos.x, 1.25, pos.z);
        this.nearbySpot = this.world.findNearestActiveSpot(3.4);
        this.ui.setNearbyPrompt(this.nearbySpot);
        this.syncWindowHandle();
        return targetId;
      },
      learnWinterWord: (spotId: string) => this.learnWinterWord(spotId),
      startWinterSpellPhase: () => this.startWinterSpellPhase(),
      moveToStall: (stallId: MarketStallId) => {
        if (!this.inMarket) this.enterMarket();
        const pos = this.world.getStallInteractPosition(stallId);
        if (!pos) return false;
        this.world.witchRoot.position.set(pos.x, 0, pos.z);
        this.nearbyStall = this.world.findNearestMarketStall(2.8);
        this.world.setHighlightedStall(this.nearbyStall?.id ?? null);
        this.ui.setNearbyStallPrompt(this.nearbyStall);
        this.syncWindowHandle();
        return true;
      },
      moveToRoyalty: () => {
        if (this.world.currentEnv !== 'castle') this.setLevel(3);
        const pos = this.world.getRoyaltyInteractPosition();
        this.world.witchRoot.position.set(pos.x, 0, pos.z);
        this.nearbyRoyalty = true;
        this.world.setRoyaltyHighlighted(true);
        this.ui.setNearbyRoyaltyPrompt(true);
        this.syncWindowHandle();
        return true;
      },
      openRoyalDialogue: () => this.openRoyalDialogue(),
      reportToRoyalty: (areaId) => this.reportToRoyalty(areaId),
      submitRoyalWord: (word: string) => this.submitRoyalWord(word),
      openStall: (stallId: MarketStallId) => this.openStall(stallId),
      openSpellFor: (spotId: string) => this.interactWithSpot(spotId),
      submitSpell: (word: string) => this.submitSpell(word),
      sellAllMonsters: () => this.sellAllMonsters(),
      buyShopItem: (itemId: string) => this.buyShopItem(itemId),
      exportSaveCode: () => this.exportSaveCode(),
      importSaveCode: (code: string) => this.importSaveCode(code),
      openBag: () => this.ui.openBag(),
      openShop: (tab?: ShopCategory) => {
        if (!this.inMarket) this.enterMarket();
        this.openStall(tab ?? 'home');
      },
      openSaveModal: () => this.ui.openSaveModal(),
      speakCurrentWord: () => this.speakCurrentWord(true),
    };
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    const winterSpots = VOCAB_SPOTS.filter((s) => s.env === 'winter');
    window.game.state.screen = this.screen;
    window.game.state.score = this.save.totalCaught;
    window.game.state.coins = this.save.coins;
    window.game.state.level = this.save.currentLevel;
    window.game.state.env = this.world.currentEnv;
    window.game.state.bagCount = this.save.caughtMonsters.length;
    window.game.state.masteredCount = this.save.masteredWords.length;
    window.game.state.winterPhase = this.getWinterPhase();
    window.game.state.winterLearnedCount = winterSpots.filter((s) =>
      (this.save.winterLearnedWords ?? []).includes(s.id)
    ).length;
    window.game.state.winterMasteredCount = winterSpots.filter((s) =>
      this.save.masteredWords.includes(s.id)
    ).length;
    window.game.state.firstPerson = this.world.isFirstPerson();
    window.game.state.activeMonsters = this.activeMonsters.map((m) => ({ ...m }));
    window.game.state.nearbyStall = this.nearbyStall?.id ?? null;
    window.game.state.nearbyRoyalty = this.nearbyRoyalty;
    window.game.state.player = {
      x: Math.round(this.world.witchRoot.position.x * 100) / 100,
      y: Math.round(this.world.witchRoot.position.y * 100) / 100,
      z: Math.round(this.world.witchRoot.position.z * 100) / 100,
    };
    window.game.state.modalOpen = this.ui.getActiveModal();
    window.game.state.bgm = this.audio.getBgmState();
    window.game.state.winterSfx = this.audio.getWinterSfxDebug();
  }
}

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
new WitchVocabGame(canvas);
