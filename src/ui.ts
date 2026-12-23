import type {
  CaughtMonster,
  MapLocationId,
  MarketStallDef,
  MarketStallId,
  MonsterSpeciesId,
  RoyalWordStatus,
  SpellWordStep,
  VocabSpotDef,
  WorldEnvId,
} from './types';
import { MARKET_STALLS, MONSTER_SPECIES, SHOP_ITEMS, VOCAB_SPOTS } from './vocabData';

export interface UICallbacks {
  onStart: () => void;
  onToggleMute: () => void;
  onOpenMap: () => void;
  onTravelToLocation: (loc: MapLocationId) => void;
  onNearbyCta: () => void;
  onSubmitSpell: (word: string) => void;
  onCloseSpell: () => void;
  onRequestHint: () => string;
  onSpeakWord: () => void;
  onKeyTap?: () => void;
  onSellMonster: (uid: string) => void;
  onSellAll: () => void;
  onBuyShopItem: (itemId: string) => void;
  onSubmitRoyalWord: (word: string) => {
    ok: boolean;
    reward: number;
    reply: string;
    matchedSpotId?: string;
  };
  onRequestRoyalHint: () => string;
  onSpeakRoyalHint: () => void;
  getRoyalClearedWords: () => RoyalWordStatus[];
  getMapProgress: () => {
    homeDone: number;
    homeTotal: number;
    schoolDone: number;
    schoolTotal: number;
    castleDone: number;
    castleTotal: number;
    christmasDone: number;
    christmasTotal: number;
    winterLearned: number;
    winterDone: number;
    winterTotal: number;
    trophyOwned: number;
    trophyTotal: number;
  };
  onConfirmLearnWord: () => void;
  onSpeakLearnWord: () => void;
  onCloseLearn: () => void;
  onFpPadDirChange: (dir: 'forward' | 'backward' | 'left' | 'right', active: boolean) => void;
  onExportSaveCode: () => string;
  onImportSaveCode: (code: string) => { ok: boolean; message: string };
  getMonsterPreview: (speciesId: MonsterSpeciesId) => string | null;
  getFurniturePreview: (
    modelName: string,
    colorTint?: number,
    colorMetallic?: boolean
  ) => string | null;
  onModalStateChange: (modal: string | null) => void;
}

const QWERTY_ROWS: string[][] = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', 'BACKSPACE'],
];

const MAP_NODE_COORDS: Record<MapLocationId, { left: string; top: string }> = {
  home: { left: '18%', top: '72%' },
  school: { left: '21%', top: '26%' },
  trophy: { left: '50%', top: '38%' },
  castle: { left: '79%', top: '24%' },
  market: { left: '82%', top: '72%' },
  christmas: { left: '39%', top: '82%' },
  winter: { left: '63%', top: '82%' },
};

const MAX_SPELL_LEN = 26;

export class GameUI {
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private uiLayer = document.getElementById('ui-layer')!;

  private hudCoins = document.getElementById('hud-coins')!;
  private hudBagCount = document.getElementById('hud-bag-count')!;
  private hudLevel = document.getElementById('hud-level')!;
  private hudProgress = document.getElementById('hud-progress')!;
  private btnOpenMap = document.getElementById('btn-open-map') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private nearbyCta = document.getElementById('nearby-cta') as HTMLButtonElement;
  private controlsHint = document.getElementById('controls-hint')!;
  private toastEl = document.getElementById('toast')!;

  private fpReticle = document.getElementById('fp-reticle')!;
  private fpMovePad = document.getElementById('fp-move-pad')!;

  private learnModal = document.getElementById('learn-modal')!;
  private learnModalTitle = document.getElementById('learn-modal-title')!;
  private learnProgressPill = document.getElementById('learn-progress-pill')!;
  private learnObjectPreview = document.getElementById('learn-object-preview') as HTMLImageElement;
  private learnEnglishWord = document.getElementById('learn-english-word')!;
  private learnGermanHint = document.getElementById('learn-german-hint')!;
  private learnClueText = document.getElementById('learn-clue-text')!;
  private btnLearnSpeak = document.getElementById('btn-learn-speak') as HTMLButtonElement;
  private btnLearnConfirm = document.getElementById('btn-learn-confirm') as HTMLButtonElement;

  private spellModal = document.getElementById('spell-modal')!;
  private spellModalTitle = document.getElementById('spell-modal-title')!;
  private spellPreviewWrap = document.getElementById('spell-preview-wrap')!;
  private spellObjectPreview = document.getElementById('spell-object-preview') as HTMLImageElement;
  private spellMonsterBadge = document.getElementById('spell-monster-badge')!;
  private btnSpeakWord = document.getElementById('btn-speak-word') as HTMLButtonElement;
  private spellCluePrompt = document.getElementById('spell-clue-prompt')!;
  private spellHintBox = document.getElementById('spell-hint-box')!;
  private spellDualSlots = document.getElementById('spell-dual-slots')!;
  private spellWordDisplay = document.getElementById('spell-word-display')!;
  private spellWordText = document.getElementById('spell-word-text')!;
  private spellFeedback = document.getElementById('spell-feedback')!;
  private keyboardEl = document.getElementById('virtual-keyboard')!;

  private mapModal = document.getElementById('map-modal')!;
  private mapWitchToken = document.getElementById('map-witch-token')!;
  private mapMetaHome = document.getElementById('map-meta-home')!;
  private mapMetaSchool = document.getElementById('map-meta-school')!;
  private mapMetaTrophy = document.getElementById('map-meta-trophy')!;
  private mapMetaCastle = document.getElementById('map-meta-castle')!;
  private mapMetaChristmas = document.getElementById('map-meta-christmas')!;
  private mapMetaWinter = document.getElementById('map-meta-winter')!;
  private mapNodes: Record<MapLocationId, HTMLButtonElement> = {
    home: document.getElementById('map-node-home') as HTMLButtonElement,
    school: document.getElementById('map-node-school') as HTMLButtonElement,
    trophy: document.getElementById('map-node-trophy') as HTMLButtonElement,
    castle: document.getElementById('map-node-castle') as HTMLButtonElement,
    market: document.getElementById('map-node-market') as HTMLButtonElement,
    christmas: document.getElementById('map-node-christmas') as HTMLButtonElement,
    winter: document.getElementById('map-node-winter') as HTMLButtonElement,
  };
  private mapTravelTimer: number | null = null;
  private mapTraveling = false;

  private royalModal = document.getElementById('royal-modal')!;
  private royalKingImg = document.getElementById('royal-king-img') as HTMLImageElement;
  private royalQueenImg = document.getElementById('royal-queen-img') as HTMLImageElement;
  private royalSpeaker = document.getElementById('royal-speaker')!;
  private royalDialogueText = document.getElementById('royal-dialogue-text')!;
  private royalHintBox = document.getElementById('royal-hint-box')!;
  private btnRoyalSpeak = document.getElementById('btn-royal-speak') as HTMLButtonElement;
  private royalProgressLabel = document.getElementById('royal-progress-label')!;
  private royalWordChips = document.getElementById('royal-word-chips')!;
  private royalWordDisplay = document.getElementById('royal-word-display')!;
  private royalWordText = document.getElementById('royal-word-text')!;
  private royalFeedback = document.getElementById('royal-feedback')!;
  private royalKeyboardEl = document.getElementById('royal-keyboard')!;

  private bagModal = document.getElementById('bag-modal')!;
  private bagTotalCount = document.getElementById('bag-total-count')!;
  private bagTotalValue = document.getElementById('bag-total-value')!;
  private bagList = document.getElementById('bag-list')!;
  private btnSellAll = document.getElementById('btn-sell-all') as HTMLButtonElement;

  private stallModal = document.getElementById('stall-modal')!;
  private stallTitle = document.getElementById('stall-title')!;
  private stallCoins = document.getElementById('stall-coins')!;
  private stallSubtitle = document.getElementById('stall-subtitle')!;
  private stallMonsterSummary = document.getElementById('stall-monster-summary')!;
  private stallMonsterCount = document.getElementById('stall-monster-count')!;
  private stallMonsterValue = document.getElementById('stall-monster-value')!;
  private btnStallSellAll = document.getElementById('btn-stall-sell-all') as HTMLButtonElement;
  private stallList = document.getElementById('stall-list')!;

  private saveModal = document.getElementById('save-modal')!;
  private saveCodeDisplay = document.getElementById('save-code-display')!;
  private btnCopyCode = document.getElementById('btn-copy-code') as HTMLButtonElement;
  private saveCodeInput = document.getElementById('save-code-input') as HTMLInputElement;
  private btnLoadCode = document.getElementById('btn-load-code') as HTMLButtonElement;
  private saveCodeStatus = document.getElementById('save-code-status')!;

  private activeModal: string | null = null;
  private activeStallId: MarketStallId = 'monsters';
  private toastTimer: number | null = null;
  private isTouchDevice = false;

  private spellValue = '';
  private keyButtons = new Map<string, HTMLButtonElement>();
  private royalValue = '';
  private royalKeyButtons = new Map<string, HTMLButtonElement>();
  private keyboardUnlockAt = 0;
  private keyboardPointerDownAllowed = false;

  private lastCoins = 0;
  private lastEnv: WorldEnvId = 'home';
  private lastWinterPhase: 'learn' | 'spell' = 'learn';
  private lastOwned: string[] = [];
  private lastBag: CaughtMonster[] = [];

  constructor(private cb: UICallbacks) {
    this.isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    this.buildVirtualKeyboard();
    this.buildRoyalKeyboard();
    this.bindEvents();
    this.updateDeviceCopy();
  }

  private lockVirtualKeyboard(ms = 320): void {
    this.keyboardUnlockAt = performance.now() + ms;
    this.keyboardPointerDownAllowed = false;
  }

  private shouldBlockKeyboardClick(e: MouseEvent): boolean {
    if (performance.now() < this.keyboardUnlockAt) {
      e.preventDefault();
      e.stopPropagation();
      return true;
    }
    // If a real pointer interaction occurred (detail > 0) and pointerdown didn't start on the keyboard after unlock, ignore it
    if (e.detail > 0 && !this.keyboardPointerDownAllowed) {
      e.preventDefault();
      e.stopPropagation();
      return true;
    }
    this.keyboardPointerDownAllowed = false;
    return false;
  }

  private updateDeviceCopy(): void {
    if (this.lastEnv === 'winter') {
      const action =
        this.lastWinterPhase === 'learn'
          ? 'tap an object (or press E) to LEARN its English word! ❄️'
          : 'tap an object (or press E) to SPELL & collect it! ✨';
      this.controlsHint.textContent = this.isTouchDevice
        ? `Use pad to walk • Drag sky/snow to look around • ${action}`
        : `WASD to walk • Drag or ←/→ to look around • ${action}`;
    } else if (this.lastEnv === 'christmas') {
      this.controlsHint.textContent = this.isTouchDevice
        ? 'Tap the floor to walk • Tap a family member to give a Christmas present! 🎁'
        : 'WASD / Arrows to walk • Click a family member or press E to give a present! 🎁';
    } else if (this.lastEnv === 'trophy') {
      this.controlsHint.textContent = this.isTouchDevice
        ? 'Tap the marble floor to stroll through your illuminated Trophy Hall! 🏆'
        : 'WASD / Arrows or Click to stroll & admire your glowing Trophies! 🏆';
    } else if (this.lastEnv === 'market') {
      this.controlsHint.textContent = this.isTouchDevice
        ? 'Tap the square to walk • Tap a market stall to buy or sell!'
        : 'WASD / Arrows or Click to walk • Walk to a stall and press E to trade!';
    } else if (this.lastEnv === 'castle') {
      this.controlsHint.textContent = this.isTouchDevice
        ? 'Tap colored objects to spell Color + Object • Tap King & Queen to report!'
        : 'WASD / Arrows to walk • Click colored objects or the King & Queen (E)!';
    } else if (this.isTouchDevice) {
      this.controlsHint.textContent =
        'Tap the floor to walk • Tap a sparkling object to cast a spell!';
    } else {
      this.controlsHint.textContent =
        'WASD / Arrows to walk • Click a sparkling object or press E to cast a spell!';
    }
  }

  private bindKeyboardContainerGuard(container: HTMLElement): void {
    container.addEventListener('pointerdown', (e) => {
      if (performance.now() < this.keyboardUnlockAt) {
        e.preventDefault();
        e.stopPropagation();
        this.keyboardPointerDownAllowed = false;
        return;
      }
      this.keyboardPointerDownAllowed = true;
    });
  }

  private buildVirtualKeyboard(): void {
    this.keyboardEl.innerHTML = '';
    this.keyButtons.clear();
    this.bindKeyboardContainerGuard(this.keyboardEl);

    QWERTY_ROWS.forEach((row, rowIdx) => {
      const rowEl = document.createElement('div');
      rowEl.className = `vk-row vk-row-${rowIdx}`;

      for (const key of row) {
        const btn = document.createElement('button');
        btn.type = 'button';
        if (key === 'BACKSPACE') {
          btn.className = 'vk-key vk-backspace';
          btn.textContent = '⌫';
          btn.setAttribute('aria-label', 'Backspace');
          btn.addEventListener('click', (e) => {
            if (this.shouldBlockKeyboardClick(e)) return;
            this.handleVirtualKey('BACKSPACE');
          });
        } else {
          btn.className = 'vk-key';
          btn.textContent = key.toUpperCase();
          btn.dataset.key = key;
          btn.addEventListener('click', (e) => {
            if (this.shouldBlockKeyboardClick(e)) return;
            this.handleVirtualKey(key);
          });
        }
        this.keyButtons.set(key, btn);
        rowEl.appendChild(btn);
      }
      this.keyboardEl.appendChild(rowEl);
    });

    const actionRow = document.createElement('div');
    actionRow.className = 'vk-row vk-row-actions';

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'vk-key vk-utility';
    clearBtn.textContent = 'Clear';
    clearBtn.addEventListener('click', (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.handleVirtualKey('CLEAR');
    });

    const spaceBtn = document.createElement('button');
    spaceBtn.type = 'button';
    spaceBtn.className = 'vk-key vk-space';
    spaceBtn.textContent = 'Space';
    spaceBtn.addEventListener('click', (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.handleVirtualKey(' ');
    });
    this.keyButtons.set(' ', spaceBtn);

    const hintBtn = document.createElement('button');
    hintBtn.type = 'button';
    hintBtn.id = 'btn-spell-hint';
    hintBtn.className = 'vk-key vk-hint';
    hintBtn.textContent = '💡 Hint';
    hintBtn.addEventListener('click', (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.triggerHint();
    });

    const castBtn = document.createElement('button');
    castBtn.type = 'button';
    castBtn.id = 'btn-cast-spell';
    castBtn.className = 'vk-key vk-cast';
    castBtn.textContent = '✨ Cast!';
    castBtn.addEventListener('click', (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.cb.onSubmitSpell(this.spellValue);
    });
    this.keyButtons.set('ENTER', castBtn);

    actionRow.append(clearBtn, spaceBtn, hintBtn, castBtn);
    this.keyboardEl.appendChild(actionRow);
  }

  private buildRoyalKeyboard(): void {
    this.royalKeyboardEl.innerHTML = '';
    this.royalKeyButtons.clear();
    this.bindKeyboardContainerGuard(this.royalKeyboardEl);

    QWERTY_ROWS.forEach((row, rowIdx) => {
      const rowEl = document.createElement('div');
      rowEl.className = `vk-row vk-row-${rowIdx}`;

      for (const key of row) {
        const btn = document.createElement('button');
        btn.type = 'button';
        if (key === 'BACKSPACE') {
          btn.className = 'vk-key vk-backspace';
          btn.textContent = '⌫';
          btn.setAttribute('aria-label', 'Backspace');
          btn.addEventListener('click', (e) => {
            if (this.shouldBlockKeyboardClick(e)) return;
            this.handleRoyalKey('BACKSPACE');
          });
        } else {
          btn.className = 'vk-key';
          btn.textContent = key.toUpperCase();
          btn.dataset.key = key;
          btn.addEventListener('click', (e) => {
            if (this.shouldBlockKeyboardClick(e)) return;
            this.handleRoyalKey(key);
          });
        }
        this.royalKeyButtons.set(key, btn);
        rowEl.appendChild(btn);
      }
      this.royalKeyboardEl.appendChild(rowEl);
    });

    const actionRow = document.createElement('div');
    actionRow.className = 'vk-row vk-row-actions';

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'vk-key vk-utility';
    clearBtn.textContent = 'Clear';
    clearBtn.addEventListener('click', (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.handleRoyalKey('CLEAR');
    });

    const spaceBtn = document.createElement('button');
    spaceBtn.type = 'button';
    spaceBtn.className = 'vk-key vk-space';
    spaceBtn.textContent = 'Space';
    spaceBtn.addEventListener('click', (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.handleRoyalKey(' ');
    });
    this.royalKeyButtons.set(' ', spaceBtn);

    const hintBtn = document.createElement('button');
    hintBtn.type = 'button';
    hintBtn.id = 'btn-royal-hint';
    hintBtn.className = 'vk-key vk-hint';
    hintBtn.textContent = '💡 Hint';
    hintBtn.addEventListener('click', (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.triggerRoyalHint();
    });

    const tellBtn = document.createElement('button');
    tellBtn.type = 'button';
    tellBtn.id = 'btn-royal-submit';
    tellBtn.className = 'vk-key vk-cast';
    tellBtn.textContent = '👑 Tell!';
    tellBtn.addEventListener('click', (e) => {
      if (this.shouldBlockKeyboardClick(e)) return;
      this.submitRoyalInput();
    });
    this.royalKeyButtons.set('ENTER', tellBtn);

    actionRow.append(clearBtn, spaceBtn, hintBtn, tellBtn);
    this.royalKeyboardEl.appendChild(actionRow);
  }

  private handleVirtualKey(key: string): void {
    if (this.activeModal !== 'spell') return;

    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(10);
      } catch {
        // Ignore on unsupported browsers
      }
    }

    if (key === 'BACKSPACE') {
      if (this.spellValue.length > 0) {
        this.spellValue = this.spellValue.slice(0, -1);
        this.cb.onKeyTap?.();
      }
    } else if (key === 'CLEAR') {
      if (this.spellValue.length > 0) {
        this.spellValue = '';
        this.cb.onKeyTap?.();
      }
    } else if (key === ' ') {
      if (
        this.spellValue.length > 0 &&
        this.spellValue.length < MAX_SPELL_LEN &&
        !this.spellValue.endsWith(' ')
      ) {
        this.spellValue += ' ';
        this.cb.onKeyTap?.();
      }
    } else if (/^[a-z]$/.test(key)) {
      if (this.spellValue.length < MAX_SPELL_LEN) {
        this.spellValue += key;
        this.cb.onKeyTap?.();
      }
    }

    this.renderSpellWord();
    if (this.spellFeedback.textContent) {
      this.spellFeedback.textContent = '';
    }
  }

  private handleRoyalKey(key: string): void {
    if (this.activeModal !== 'royal') return;

    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(10);
      } catch {
        // Ignore on unsupported browsers
      }
    }

    if (key === 'BACKSPACE') {
      if (this.royalValue.length > 0) {
        this.royalValue = this.royalValue.slice(0, -1);
        this.cb.onKeyTap?.();
      }
    } else if (key === 'CLEAR') {
      if (this.royalValue.length > 0) {
        this.royalValue = '';
        this.cb.onKeyTap?.();
      }
    } else if (key === ' ') {
      if (
        this.royalValue.length > 0 &&
        this.royalValue.length < MAX_SPELL_LEN &&
        !this.royalValue.endsWith(' ')
      ) {
        this.royalValue += ' ';
        this.cb.onKeyTap?.();
      }
    } else if (/^[a-z]$/.test(key)) {
      if (this.royalValue.length < MAX_SPELL_LEN) {
        this.royalValue += key;
        this.cb.onKeyTap?.();
      }
    }

    this.renderRoyalWord();
    if (this.royalFeedback.textContent) {
      this.royalFeedback.textContent = '';
    }
  }

  private flashKey(key: string): void {
    const btn = this.keyButtons.get(key);
    if (!btn) return;
    btn.classList.add('active-flash');
    window.setTimeout(() => btn.classList.remove('active-flash'), 110);
  }

  private flashRoyalKey(key: string): void {
    const btn = this.royalKeyButtons.get(key);
    if (!btn) return;
    btn.classList.add('active-flash');
    window.setTimeout(() => btn.classList.remove('active-flash'), 110);
  }

  private triggerHint(): void {
    const hint = this.cb.onRequestHint();
    if (!hint) return;
    this.spellHintBox.textContent = hint;
    this.spellHintBox.classList.remove('hidden');
  }

  private triggerRoyalHint(): void {
    const hint = this.cb.onRequestRoyalHint();
    if (!hint) return;
    this.royalHintBox.textContent = hint;
    this.royalHintBox.classList.remove('hidden');
  }

  private renderSpellWord(): void {
    if (this.spellValue.length === 0) {
      this.spellWordText.textContent = this.isTouchDevice
        ? 'Tap letters below...'
        : 'Type or tap letters...';
      this.spellWordDisplay.classList.add('empty');
    } else {
      this.spellWordText.textContent = this.spellValue.toUpperCase();
      this.spellWordDisplay.classList.remove('empty');
    }
  }

  private renderRoyalWord(): void {
    if (this.royalValue.length === 0) {
      this.royalWordText.textContent = this.isTouchDevice
        ? 'Tap COLOR + OBJECT (e.g. RED CHAIR) or word...'
        : 'Type COLOR + OBJECT (e.g. RED CHAIR) or word...';
      this.royalWordDisplay.classList.add('empty');
    } else {
      this.royalWordText.textContent = this.royalValue.toUpperCase();
      this.royalWordDisplay.classList.remove('empty');
    }
  }

  private submitRoyalInput(): void {
    const res = this.cb.onSubmitRoyalWord(this.royalValue);
    this.royalSpeaker.textContent =
      res.reward > 0 ? `👑 Royal Reward! (+${res.reward} 🪙)` : '👑 King & Queen';
    this.royalDialogueText.textContent = res.reply;

    if (res.ok) {
      this.royalValue = '';
      this.renderRoyalWord();
      this.royalHintBox.textContent = '';
      this.royalHintBox.classList.add('hidden');
      this.royalFeedback.textContent =
        res.reward > 0 ? `✨ Wonderful! +${res.reward} Royal Gold!` : '✨ Already reported! Try another cleared word!';
      this.royalFeedback.className = 'spell-feedback ok';
      this.renderRoyalReports();
    } else {
      this.royalFeedback.textContent = 'Try another cleared word or tap 💡 Hint!';
      this.royalFeedback.className = 'spell-feedback';
      this.royalWordDisplay.classList.remove('shake');
      void this.royalWordDisplay.offsetWidth;
      this.royalWordDisplay.classList.add('shake');
    }
  }

  public clearSpellInput(): void {
    this.spellValue = '';
    this.renderSpellWord();
    this.spellHintBox.textContent = '';
    this.spellHintBox.classList.add('hidden');
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.cb.onStart());
    this.btnMute.addEventListener('click', () => this.cb.onToggleMute());
    this.btnOpenMap.addEventListener('click', () => this.cb.onOpenMap());
    this.nearbyCta.addEventListener('click', () => this.cb.onNearbyCta());

    // World Map Modal
    document.getElementById('btn-close-map')!.addEventListener('click', () => this.closeModals());
    (Object.keys(this.mapNodes) as MapLocationId[]).forEach((loc) => {
      this.mapNodes[loc].addEventListener('click', () => this.handleMapNodeClick(loc));
    });

    // Royal Dialogue Modal
    document.getElementById('btn-close-royal')!.addEventListener('click', () => this.closeModals());
    this.btnRoyalSpeak.addEventListener('click', () => {
      this.btnRoyalSpeak.classList.add('speaking');
      window.setTimeout(() => this.btnRoyalSpeak.classList.remove('speaking'), 240);
      this.cb.onSpeakRoyalHint();
    });

    // Learn Card modal buttons
    document.getElementById('btn-close-learn')!.addEventListener('click', () => this.closeModals());
    this.btnLearnSpeak.addEventListener('click', () => {
      this.btnLearnSpeak.classList.add('speaking');
      window.setTimeout(() => this.btnLearnSpeak.classList.remove('speaking'), 240);
      this.cb.onSpeakLearnWord();
    });
    this.btnLearnConfirm.addEventListener('click', () => this.cb.onConfirmLearnWord());

    // First-person touch movement pad (pointer hold)
    const padBtns = this.fpMovePad.querySelectorAll<HTMLButtonElement>('[data-fp-dir]');
    padBtns.forEach((btn) => {
      const dir = btn.dataset.fpDir as 'forward' | 'backward' | 'left' | 'right';
      const setPressed = (active: boolean) => {
        btn.classList.toggle('pressed', active);
        this.cb.onFpPadDirChange(dir, active);
      };
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        btn.setPointerCapture?.(e.pointerId);
        setPressed(true);
      });
      const release = (e: PointerEvent) => {
        e.stopPropagation();
        setPressed(false);
      };
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', () => setPressed(false));
    });

    // Spell modal close & speaker button
    document.getElementById('btn-close-spell')!.addEventListener('click', () => this.closeModals());
    this.btnSpeakWord.addEventListener('click', () => {
      this.btnSpeakWord.classList.add('speaking');
      window.setTimeout(() => this.btnSpeakWord.classList.remove('speaking'), 240);
      this.cb.onSpeakWord();
    });

    // Seamless physical keyboard support when spell or royal modal is open (never triggers OS keyboard!)
    window.addEventListener('keydown', (e) => {
      if (this.activeModal !== 'spell' && this.activeModal !== 'royal') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const isRoyal = this.activeModal === 'royal';
      if (e.key === 'Enter') {
        e.preventDefault();
        if (isRoyal) {
          this.flashRoyalKey('ENTER');
          this.submitRoyalInput();
        } else {
          this.flashKey('ENTER');
          this.cb.onSubmitSpell(this.spellValue);
        }
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        if (isRoyal) {
          this.flashRoyalKey('BACKSPACE');
          this.handleRoyalKey('BACKSPACE');
        } else {
          this.flashKey('BACKSPACE');
          this.handleVirtualKey('BACKSPACE');
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        if (isRoyal) {
          this.flashRoyalKey(' ');
          this.handleRoyalKey(' ');
        } else {
          this.flashKey(' ');
          this.handleVirtualKey(' ');
        }
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        const lower = e.key.toLowerCase();
        if (isRoyal) {
          this.flashRoyalKey(lower);
          this.handleRoyalKey(lower);
        } else {
          this.flashKey(lower);
          this.handleVirtualKey(lower);
        }
      }
    });

    // Monster Bag modal
    document.getElementById('btn-open-bag')!.addEventListener('click', () => this.openBag());
    document.getElementById('btn-close-bag')!.addEventListener('click', () => this.closeModals());
    this.btnSellAll.addEventListener('click', () => this.cb.onSellAll());

    // Stall Counter modal
    document.getElementById('btn-close-stall')!.addEventListener('click', () => this.closeModals());
    this.btnStallSellAll.addEventListener('click', () => this.cb.onSellAll());

    // Save / Load Transfer Code modal
    document.getElementById('btn-open-save')!.addEventListener('click', () => this.openSaveModal());
    document.getElementById('btn-close-save')!.addEventListener('click', () => this.closeModals());
    this.btnCopyCode.addEventListener('click', () => this.copySaveCode());
    this.btnLoadCode.addEventListener('click', () => this.handleImportCode());
    this.saveCodeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.handleImportCode();
      }
    });
  }

  private handleMapNodeClick(targetLoc: MapLocationId): void {
    if (this.mapTraveling) return;
    if (targetLoc === this.lastEnv) {
      this.closeModals();
      return;
    }

    this.mapTraveling = true;
    const dest = MAP_NODE_COORDS[targetLoc];
    this.mapWitchToken.classList.add('traveling');
    this.mapWitchToken.style.left = dest.left;
    this.mapWitchToken.style.top = dest.top;

    if (this.mapTravelTimer !== null) window.clearTimeout(this.mapTravelTimer);
    this.mapTravelTimer = window.setTimeout(() => {
      this.mapTravelTimer = null;
      this.mapTraveling = false;
      this.mapWitchToken.classList.remove('traveling');
      this.cb.onTravelToLocation(targetLoc);
    }, 560);
  }

  public openMapModal(): void {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add('hidden');
    this.mapTraveling = false;
    this.mapWitchToken.classList.remove('traveling');

    const prog = this.cb.getMapProgress();
    this.mapMetaHome.textContent = `Lv.1 • ${prog.homeDone}/${prog.homeTotal}`;
    this.mapMetaSchool.textContent = `Lv.2 • ${prog.schoolDone}/${prog.schoolTotal}`;
    this.mapMetaTrophy.textContent = `Trophies • ${prog.trophyOwned}/${prog.trophyTotal}`;
    this.mapMetaCastle.textContent = `Lv.3 • ${prog.castleDone}/${prog.castleTotal}`;
    this.mapMetaChristmas.textContent = `Family • ${prog.christmasDone}/${prog.christmasTotal}`;
    this.mapMetaWinter.textContent =
      prog.winterLearned < prog.winterTotal
        ? `Learn • ${prog.winterLearned}/${prog.winterTotal}`
        : `Spell • ${prog.winterDone}/${prog.winterTotal}`;

    (Object.keys(this.mapNodes) as MapLocationId[]).forEach((loc) => {
      this.mapNodes[loc].classList.toggle('current', loc === this.lastEnv);
    });

    const curCoords = MAP_NODE_COORDS[this.lastEnv] ?? MAP_NODE_COORDS.home;
    this.mapWitchToken.style.transition = 'none';
    this.mapWitchToken.style.left = curCoords.left;
    this.mapWitchToken.style.top = curCoords.top;
    void this.mapWitchToken.offsetWidth;
    this.mapWitchToken.style.transition = '';

    this.activeModal = 'map';
    this.mapModal.classList.remove('hidden');
    this.syncFirstPersonOverlay();
    this.cb.onModalStateChange('map');
  }

  public openRoyalModal(): void {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add('hidden');
    this.lockVirtualKeyboard(320);

    const kingUrl = this.cb.getFurniturePreview('Castle_king');
    const queenUrl = this.cb.getFurniturePreview('Castle_queen');
    if (kingUrl) this.royalKingImg.src = kingUrl;
    if (queenUrl) this.royalQueenImg.src = queenUrl;

    const cleared = this.cb.getRoyalClearedWords();
    const hasCastleCleared = cleared.some((w) => w.hasColorWord && !w.reported);
    this.royalSpeaker.textContent = '👑 King & Queen';
    this.royalDialogueText.textContent =
      cleared.length > 0
        ? hasCastleCleared
          ? 'Welcome, brave little witch! For Castle items, type COLOR + OBJECT (2 words, like "red chair" or "gold bath"). For Home & School, type the object word (like "sofa")!'
          : 'Welcome, brave little witch! Type a cleared word to earn Royal Gold! (Remember: Castle items need COLOR + OBJECT, like "red chair"!)'
        : 'Welcome, brave little witch! Catch monsters around the Castle, School, or Home, then come back and type their words (for Castle items, type COLOR + OBJECT like "red chair")!';

    this.royalValue = '';
    this.renderRoyalWord();
    this.royalHintBox.textContent = '';
    this.royalHintBox.classList.add('hidden');
    this.royalFeedback.textContent = '';
    this.royalFeedback.className = 'spell-feedback';

    this.activeModal = 'royal';
    this.royalModal.classList.remove('hidden');
    this.cb.onModalStateChange('royal');
    this.renderRoyalReports();
  }

  private renderRoyalReports(): void {
    const words = this.cb.getRoyalClearedWords();
    const reportedCount = words.filter((w) => w.reported).length;
    this.royalProgressLabel.textContent = `📜 Cleared Words Reported: ${reportedCount} / ${words.length}`;
    this.royalWordChips.innerHTML = '';

    if (words.length === 0) {
      const chip = document.createElement('span');
      chip.className = 'royal-word-chip';
      chip.textContent = 'Catch a monster first! ✨';
      this.royalWordChips.appendChild(chip);
      return;
    }

    for (const w of words) {
      const chip = document.createElement('span');
      chip.className = w.reported ? 'royal-word-chip reported' : 'royal-word-chip';

      if (w.reported) {
        const check = document.createElement('span');
        check.textContent = '✓';
        chip.appendChild(check);
      }

      if (w.hasColorWord && w.colorBadgeHex) {
        const dot = document.createElement('span');
        dot.className = 'color-swatch-dot';
        dot.style.background = w.colorBadgeHex;
        chip.appendChild(dot);
      }

      const thumbUrl = this.cb.getFurniturePreview(w.modelName, w.colorTint, w.colorMetallic);
      if (thumbUrl) {
        const img = document.createElement('img');
        img.className = 'royal-chip-thumb';
        img.src = thumbUrl;
        img.alt = w.reported ? w.displayWord : w.hasColorWord ? 'Colored castle item' : 'Cleared item';
        chip.appendChild(img);
      } else {
        const iconSpan = document.createElement('span');
        iconSpan.textContent = w.icon;
        chip.appendChild(iconSpan);
      }

      const label = document.createElement('span');
      label.textContent = w.reported
        ? w.displayWord.toUpperCase()
        : w.hasColorWord
          ? 'Color + Object'
          : '???';
      chip.appendChild(label);

      this.royalWordChips.appendChild(chip);
    }
  }

  private async copySaveCode(): Promise<void> {
    const code = this.saveCodeDisplay.textContent?.trim() ?? '';
    if (!code) return;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const tmp = document.createElement('textarea');
        tmp.value = code;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
        copied = true;
      } catch {
        copied = false;
      }
    }

    this.btnCopyCode.textContent = copied ? '✓ Copied!' : 'Select & Copy';
    window.setTimeout(() => {
      this.btnCopyCode.textContent = '📋 Copy Code';
    }, 1800);
  }

  private handleImportCode(): void {
    const raw = this.saveCodeInput.value.trim();
    if (!raw) {
      this.saveCodeStatus.textContent = 'Please paste or enter a transfer code first.';
      this.saveCodeStatus.className = 'save-status';
      return;
    }
    const res = this.cb.onImportSaveCode(raw);
    this.saveCodeStatus.textContent = res.message;
    this.saveCodeStatus.className = res.ok ? 'save-status ok' : 'save-status';
    if (res.ok) {
      this.saveCodeDisplay.textContent = this.cb.onExportSaveCode();
      this.saveCodeInput.value = '';
    }
  }

  public setReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.setAttribute('data-gate', 'ready');
    this.btnStart.textContent = '✨ Start Adventure!';
  }

  public syncFirstPersonOverlay(): void {
    const showFp =
      this.lastEnv === 'winter' &&
      this.activeModal === null &&
      this.titleOverlay.classList.contains('hidden');
    this.fpReticle.classList.toggle('hidden', !showFp);
    this.fpMovePad.classList.toggle('hidden', !showFp);
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');
    this.syncFirstPersonOverlay();
  }

  public getActiveModal(): string | null {
    return this.activeModal;
  }

  public updateHUD(params: {
    coins: number;
    bag: CaughtMonster[];
    level: number;
    env: WorldEnvId;
    levelDone: number;
    levelTotal: number;
    winterPhase?: 'learn' | 'spell';
    winterLearnedCount?: number;
    ownedShopItems: string[];
    muted: boolean;
  }): void {
    this.lastCoins = params.coins;
    this.lastEnv = params.env;
    this.lastWinterPhase = params.winterPhase ?? 'learn';
    this.lastBag = params.bag;
    this.lastOwned = params.ownedShopItems;

    this.hudCoins.textContent = String(params.coins);
    this.hudBagCount.textContent = String(params.bag.length);

    if (params.env === 'winter') {
      if (this.lastWinterPhase === 'learn') {
        this.hudLevel.textContent = '❄️ Winter • Learn';
        this.hudProgress.textContent = `(${params.winterLearnedCount ?? 0}/${params.levelTotal})`;
      } else {
        this.hudLevel.textContent = '❄️ Winter • Spell';
        this.hudProgress.textContent = `(${params.levelDone}/${params.levelTotal})`;
      }
    } else if (params.env === 'christmas') {
      this.hudLevel.textContent = '🎄 Christmas Party';
      this.hudProgress.textContent = `(${params.levelDone}/${params.levelTotal})`;
    } else if (params.env === 'trophy') {
      const trophyItems = SHOP_ITEMS.filter((i) => i.category === 'trophy');
      const trophyOwned = trophyItems.filter((i) => params.ownedShopItems.includes(i.id)).length;
      this.hudLevel.textContent = '🏆 Trophy Hall';
      this.hudProgress.textContent = `(${trophyOwned}/${trophyItems.length})`;
    } else if (params.env === 'market') {
      this.hudLevel.textContent = '3D Market';
      this.hudProgress.textContent = '';
    } else if (params.env === 'castle') {
      this.hudLevel.textContent = 'Lv.3 Castle';
      this.hudProgress.textContent = `(${params.levelDone}/${params.levelTotal})`;
    } else if (params.env === 'school') {
      this.hudLevel.textContent = 'Lv.2 School';
      this.hudProgress.textContent = `(${params.levelDone}/${params.levelTotal})`;
    } else {
      this.hudLevel.textContent = params.level >= 4 ? 'Home & Garden' : 'Lv.1 Home';
      this.hudProgress.textContent = `(${params.levelDone}/${params.levelTotal})`;
    }

    this.btnMute.textContent = params.muted ? '🔇' : '🔊';
    this.updateDeviceCopy();
    this.syncFirstPersonOverlay();

    if (this.activeModal === 'bag') this.renderBag();
    if (this.activeModal === 'stall') this.renderStall();
    if (this.activeModal === 'royal') this.renderRoyalReports();
    if (this.activeModal === 'save') {
      this.saveCodeDisplay.textContent = this.cb.onExportSaveCode();
    }
  }

  public setNearbyWinterDoorPrompt(dir: 'to_winter' | 'to_christmas' | null): void {
    if (!dir || this.activeModal) {
      this.nearbyCta.classList.add('hidden');
      return;
    }
    this.nearbyCta.textContent =
      dir === 'to_winter'
        ? this.isTouchDevice
          ? '❄️ Step Outside to Winter Yard!'
          : '❄️ Step Outside to Winter Yard! (E)'
        : this.isTouchDevice
          ? '🎄 Enter Christmas Party Cabin'
          : '🎄 Enter Christmas Party Cabin (E)';
    this.nearbyCta.classList.remove('hidden');
  }

  public setNearbyPrompt(spot: VocabSpotDef | null): void {
    if (!spot || this.activeModal) {
      this.nearbyCta.classList.add('hidden');
      return;
    }
    if (spot.env === 'winter') {
      if (this.lastWinterPhase === 'learn') {
        this.nearbyCta.textContent = this.isTouchDevice
          ? `📖 Learn Word! ${spot.icon}`
          : `📖 Learn Word! ${spot.icon} (E)`;
      } else {
        this.nearbyCta.textContent = this.isTouchDevice
          ? `❄️ Spell & Collect! ${spot.icon}`
          : `❄️ Spell & Collect! ${spot.icon} (E)`;
      }
    } else if (spot.env === 'christmas') {
      this.nearbyCta.textContent = this.isTouchDevice
        ? `🎁 Give Present! ${spot.icon}`
        : `🎁 Give Present! ${spot.icon} (E)`;
    } else {
      this.nearbyCta.textContent = this.isTouchDevice
        ? `✨ Cast Spell! ${spot.icon}`
        : `✨ Cast Spell! ${spot.icon} (E)`;
    }
    this.nearbyCta.classList.remove('hidden');
  }

  public setNearbyRoyaltyPrompt(visible: boolean): void {
    if (!visible || this.activeModal) {
      this.nearbyCta.classList.add('hidden');
      return;
    }
    this.nearbyCta.textContent = this.isTouchDevice
      ? '👑 Talk to King & Queen'
      : '👑 Talk to King & Queen (E)';
    this.nearbyCta.classList.remove('hidden');
  }

  public setNearbyStallPrompt(stall: MarketStallDef | null): void {
    if (!stall || this.activeModal) {
      this.nearbyCta.classList.add('hidden');
      return;
    }
    const actionLabel = stall.id === 'monsters' ? 'Sell Monsters' : stall.title;
    this.nearbyCta.textContent = this.isTouchDevice
      ? `${stall.icon} Visit ${actionLabel}`
      : `${stall.icon} ${actionLabel} (E)`;
    this.nearbyCta.classList.remove('hidden');
  }

  public openLearnModal(
    spot: VocabSpotDef,
    learnedCount: number,
    totalCount: number,
    alreadyLearned: boolean
  ): void {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add('hidden');

    this.learnModalTitle.textContent = `❄️ Winter Spellbook — Learn!`;
    this.learnProgressPill.textContent = `❄️ Words Learned: ${learnedCount} / ${totalCount}`;

    const objThumb = this.cb.getFurniturePreview(spot.modelName);
    if (objThumb) {
      this.learnObjectPreview.src = objThumb;
      this.learnObjectPreview.alt = `3D model of ${spot.displayWord}`;
    }

    this.learnEnglishWord.textContent = spot.displayWord.toUpperCase();
    if (spot.germanHint) {
      this.learnGermanHint.textContent = `🇩🇪 ${spot.germanHint}`;
      this.learnGermanHint.classList.remove('hidden');
    } else {
      this.learnGermanHint.classList.add('hidden');
    }
    this.learnClueText.textContent = spot.clue;
    this.btnLearnConfirm.textContent = alreadyLearned
      ? '✓ Already Learned — Continue!'
      : '✓ Got It! (+5 🪙)';

    this.learnModal.classList.remove('hidden');
    this.activeModal = 'learn';
    this.syncFirstPersonOverlay();
    this.cb.onModalStateChange('learn');
  }

  public openSpellModal(
    spot: VocabSpotDef,
    speciesId: MonsterSpeciesId | null,
    alreadyDelivered = false
  ): void {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add('hidden');
    this.lockVirtualKeyboard(320);

    const isChristmas = spot.env === 'christmas';
    const isWinter = spot.env === 'winter';
    this.spellModalTitle.textContent = isWinter
      ? '❄️ Spell the Winter Word!'
      : isChristmas
        ? '🎁 Give a Christmas Present!'
        : '🪄 Cast a Spell!';
    const castBtn = this.keyButtons.get('ENTER');
    if (castBtn) {
      castBtn.textContent = isWinter ? '❄️ Collect!' : isChristmas ? '🎁 Give Gift!' : '✨ Cast!';
    }

    // Render 3D furniture/object or family member preview
    const objThumb = this.cb.getFurniturePreview(
      spot.modelName,
      spot.colorTint,
      spot.colorMetallic
    );
    if (objThumb) {
      this.spellObjectPreview.src = objThumb;
      this.spellObjectPreview.alt = `3D model of ${spot.id}`;
      this.spellObjectPreview.classList.remove('hidden');
      this.spellPreviewWrap.classList.remove('hidden');
    } else {
      this.spellPreviewWrap.classList.add('hidden');
    }

    this.spellMonsterBadge.innerHTML = '';
    if (isWinter) {
      const labelSpan = document.createElement('span');
      labelSpan.textContent = alreadyDelivered
        ? '❄️ Already Collected! Practice again!'
        : spot.germanHint
          ? `❄️ Phase 2: Type the English word for "${spot.germanHint}"!`
          : '❄️ Phase 2: Type the English word to collect!';
      this.spellMonsterBadge.appendChild(labelSpan);
    } else if (isChristmas) {
      const labelSpan = document.createElement('span');
      labelSpan.textContent = alreadyDelivered
        ? '🎄 Present Delivered! Practice again!'
        : '🎁 Waiting for a Christmas present!';
      this.spellMonsterBadge.appendChild(labelSpan);
    } else if (speciesId) {
      // Monster badge with tiny 3D monster thumbnail
      const sp = MONSTER_SPECIES[speciesId];
      const monsterThumb = this.cb.getMonsterPreview(speciesId);
      if (monsterThumb) {
        const img = document.createElement('img');
        img.className = 'spell-monster-mini';
        img.src = monsterThumb;
        img.alt = sp.name;
        this.spellMonsterBadge.appendChild(img);
      }
      const labelSpan = document.createElement('span');
      labelSpan.textContent = `${sp.name} is hiding here!`;
      this.spellMonsterBadge.appendChild(labelSpan);
    }

    this.spellCluePrompt.textContent = spot.clue;
    this.spellHintBox.textContent = '';
    this.spellHintBox.classList.add('hidden');

    if (spot.wordSteps && spot.wordSteps.length >= 2) {
      this.updateSpellWordSteps(spot.wordSteps, {}, spot.colorBadgeHex);
    } else {
      this.updateSpellDualProgress(spot.requiredWords ?? [], []);
    }

    this.spellValue = '';
    this.renderSpellWord();
    this.spellFeedback.textContent = '';
    this.spellFeedback.className = 'spell-feedback';

    this.spellModal.classList.remove('hidden');
    this.activeModal = 'spell';
    this.syncFirstPersonOverlay();
    this.cb.onModalStateChange('spell');
  }

  public updateSpellWordSteps(
    steps: SpellWordStep[],
    solvedMap: Record<number, string>,
    colorBadgeHex?: string
  ): void {
    this.spellDualSlots.innerHTML = '';
    if (steps.length < 2) {
      this.spellDualSlots.classList.add('hidden');
      return;
    }

    this.spellDualSlots.classList.remove('hidden');
    const firstUnsolvedIdx = steps.findIndex((_, i) => !solvedMap[i]);

    steps.forEach((step, i) => {
      const slot = document.createElement('div');
      const solvedWord = solvedMap[i];
      if (solvedWord) {
        slot.className = 'spell-slot solved';
        slot.textContent = `✓ ${step.label}: ${solvedWord.toUpperCase()}`;
      } else {
        slot.className = i === firstUnsolvedIdx ? 'spell-slot active-step' : 'spell-slot';
        if (i === 0 && colorBadgeHex) {
          const dot = document.createElement('span');
          dot.className = 'color-swatch-dot';
          dot.style.background = colorBadgeHex;
          slot.appendChild(dot);
          const txt = document.createElement('span');
          txt.textContent = `1. ${step.label}`;
          slot.appendChild(txt);
        } else {
          slot.textContent = `${step.icon ?? '⬜'} ${i + 1}. ${step.label}`;
        }
      }
      this.spellDualSlots.appendChild(slot);
    });
  }

  public updateSpellDualProgress(requiredWords: string[], solvedWords: string[]): void {
    this.spellDualSlots.innerHTML = '';
    if (requiredWords.length < 2) {
      this.spellDualSlots.classList.add('hidden');
      return;
    }

    this.spellDualSlots.classList.remove('hidden');
    const total = requiredWords.length;

    for (let i = 0; i < total; i++) {
      const slot = document.createElement('div');
      if (i < solvedWords.length) {
        slot.className = 'spell-slot solved';
        slot.textContent = `✓ ${solvedWords[i].toUpperCase()}`;
      } else if (i === solvedWords.length) {
        slot.className = 'spell-slot active-step';
        slot.textContent = `⬜ Word ${i + 1} of ${total}`;
      } else {
        slot.className = 'spell-slot';
        slot.textContent = `⬜ Word ${i + 1} of ${total}`;
      }
      this.spellDualSlots.appendChild(slot);
    }
  }

  public showSpellFeedback(message: string, ok: boolean): void {
    this.spellFeedback.textContent = message;
    this.spellFeedback.className = ok ? 'spell-feedback ok' : 'spell-feedback';
    if (!ok) {
      this.spellWordDisplay.classList.remove('shake');
      void this.spellWordDisplay.offsetWidth;
      this.spellWordDisplay.classList.add('shake');
    }
  }

  public openBag(): void {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add('hidden');
    this.activeModal = 'bag';
    this.bagModal.classList.remove('hidden');
    this.syncFirstPersonOverlay();
    this.cb.onModalStateChange('bag');
    this.renderBag();
  }

  private renderBag(): void {
    this.bagTotalCount.textContent = String(this.lastBag.length);
    const totalVal = this.lastBag.reduce(
      (sum, m) => sum + (MONSTER_SPECIES[m.speciesId]?.rewardCoins ?? 20),
      0
    );
    this.bagTotalValue.textContent = String(totalVal);
    this.btnSellAll.disabled = this.lastBag.length === 0;
    this.btnSellAll.textContent =
      totalVal > 0 ? `Sell All (+${totalVal} 🪙)` : 'Sell All';

    this.bagList.innerHTML = '';
    if (this.lastBag.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.style.gridColumn = '1 / -1';
      empty.textContent =
        'Your monster bag is empty! Find sparkling monsters around Home, School, or the Grand Castle and catch them with a spell. ✨';
      this.bagList.appendChild(empty);
      return;
    }

    for (const m of this.lastBag) {
      const sp = MONSTER_SPECIES[m.speciesId];
      const thumbUrl = this.cb.getMonsterPreview(m.speciesId);

      const card = document.createElement('div');
      card.className = 'item-card';

      const head = document.createElement('div');
      head.className = 'item-card-head';

      if (thumbUrl) {
        const thumbWrap = document.createElement('div');
        thumbWrap.className = 'monster-thumb-wrap';
        const img = document.createElement('img');
        img.className = 'monster-thumb-img';
        img.src = thumbUrl;
        img.alt = sp.name;
        thumbWrap.appendChild(img);
        head.appendChild(thumbWrap);
      } else {
        const iconFallback = document.createElement('div');
        iconFallback.className = 'item-icon';
        iconFallback.textContent = sp.emoji;
        head.appendChild(iconFallback);
      }

      const nameEl = document.createElement('div');
      nameEl.className = 'item-name';
      nameEl.textContent = sp.name;
      head.appendChild(nameEl);

      const desc = document.createElement('div');
      desc.className = 'item-desc';
      desc.innerHTML = `Caught at: <strong>${m.caughtFromWord}</strong><br/>${sp.description}`;

      const btn = document.createElement('button');
      btn.className = 'item-btn';
      btn.textContent = `Sell (+${sp.rewardCoins} 🪙)`;
      btn.addEventListener('click', () => this.cb.onSellMonster(m.uid));

      card.append(head, desc, btn);
      this.bagList.appendChild(card);
    }
  }

  public openStallModal(stallId: MarketStallId): void {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add('hidden');
    this.activeStallId = stallId;
    this.activeModal = 'stall';
    this.stallModal.classList.remove('hidden');
    this.cb.onModalStateChange('stall');
    this.renderStall();
  }

  private getShopItemPreviewModel(item: (typeof SHOP_ITEMS)[number]): string | null {
    if (item.trophyModelName) return item.trophyModelName;
    if (item.gardenModelName) return item.gardenModelName;
    if (item.schoolModelName) return item.schoolModelName;
    if (item.castleModelName) return item.castleModelName;
    if (item.targetSpotId) {
      const spot = VOCAB_SPOTS.find((s) => s.id === item.targetSpotId);
      return spot?.modelName ?? null;
    }
    return null;
  }

  private renderStall(): void {
    const def = MARKET_STALLS.find((s) => s.id === this.activeStallId) ?? MARKET_STALLS[0];
    this.stallTitle.textContent = `${def.icon} ${def.title}`;
    this.stallCoins.textContent = String(this.lastCoins);
    this.stallSubtitle.textContent = def.subtitle;
    this.stallList.innerHTML = '';

    if (def.id === 'monsters') {
      this.stallMonsterSummary.classList.remove('hidden');
      this.stallMonsterCount.textContent = String(this.lastBag.length);
      const totalVal = this.lastBag.reduce(
        (sum, m) => sum + (MONSTER_SPECIES[m.speciesId]?.rewardCoins ?? 20),
        0
      );
      this.stallMonsterValue.textContent = String(totalVal);
      this.btnStallSellAll.disabled = this.lastBag.length === 0;
      this.btnStallSellAll.textContent =
        totalVal > 0 ? `Sell All (+${totalVal} 🪙)` : 'Sell All';

      if (this.lastBag.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.style.gridColumn = '1 / -1';
        empty.textContent =
          'No monsters to sell right now! Open the World Map to visit Home, Night School, or the Grand Castle! ✨';
        this.stallList.appendChild(empty);
        return;
      }

      for (const m of this.lastBag) {
        const sp = MONSTER_SPECIES[m.speciesId];
        const thumbUrl = this.cb.getMonsterPreview(m.speciesId);

        const card = document.createElement('div');
        card.className = 'item-card';

        const head = document.createElement('div');
        head.className = 'item-card-head';

        if (thumbUrl) {
          const thumbWrap = document.createElement('div');
          thumbWrap.className = 'monster-thumb-wrap';
          const img = document.createElement('img');
          img.className = 'monster-thumb-img';
          img.src = thumbUrl;
          img.alt = sp.name;
          thumbWrap.appendChild(img);
          head.appendChild(thumbWrap);
        } else {
          const iconFallback = document.createElement('div');
          iconFallback.className = 'item-icon';
          iconFallback.textContent = sp.emoji;
          head.appendChild(iconFallback);
        }

        const nameEl = document.createElement('div');
        nameEl.className = 'item-name';
        nameEl.textContent = sp.name;
        head.appendChild(nameEl);

        const desc = document.createElement('div');
        desc.className = 'item-desc';
        desc.innerHTML = `Caught at: <strong>${m.caughtFromWord}</strong>`;

        const btn = document.createElement('button');
        btn.className = 'item-btn';
        btn.textContent = `Sell (+${sp.rewardCoins} 🪙)`;
        btn.addEventListener('click', () => this.cb.onSellMonster(m.uid));

        card.append(head, desc, btn);
        this.stallList.appendChild(card);
      }
      return;
    }

    this.stallMonsterSummary.classList.add('hidden');
    const ownedSet = new Set(this.lastOwned);
    const items = SHOP_ITEMS.filter((it) => it.category === def.id);

    for (const item of items) {
      const isOwned = ownedSet.has(item.id);
      const canAfford = this.lastCoins >= item.price;
      const card = document.createElement('div');
      card.className = isOwned ? 'item-card owned' : 'item-card';

      const head = document.createElement('div');
      head.className = 'item-card-head';

      const modelName = this.getShopItemPreviewModel(item);
      const previewUrl = modelName ? this.cb.getFurniturePreview(modelName) : null;
      if (previewUrl) {
        const wrap = document.createElement('div');
        wrap.className = 'stall-thumb-wrap';
        const img = document.createElement('img');
        img.className = 'stall-thumb-img';
        img.src = previewUrl;
        img.alt = item.name;
        wrap.appendChild(img);
        head.appendChild(wrap);
      } else {
        const iconEl = document.createElement('div');
        iconEl.className = 'item-icon';
        iconEl.textContent = item.icon;
        head.appendChild(iconEl);
      }

      const nameEl = document.createElement('div');
      nameEl.className = 'item-name';
      nameEl.textContent = item.name;
      head.appendChild(nameEl);

      const descEl = document.createElement('div');
      descEl.className = 'item-desc';
      descEl.textContent = item.description;

      const btn = document.createElement('button');
      if (isOwned) {
        btn.className = 'item-btn owned-badge';
        btn.textContent = '✓ Owned!';
        btn.disabled = true;
      } else {
        btn.className = 'item-btn';
        btn.textContent = canAfford ? `Buy (${item.price} 🪙)` : `Needs ${item.price} 🪙`;
        btn.disabled = !canAfford;
        btn.addEventListener('click', () => this.cb.onBuyShopItem(item.id));
      }

      card.append(head, descEl, btn);
      this.stallList.appendChild(card);
    }
  }

  public openSaveModal(): void {
    this.closeModals(true);
    this.hideToast();
    this.uiLayer.classList.add('hidden');
    this.activeModal = 'save';
    this.saveCodeDisplay.textContent = this.cb.onExportSaveCode();
    this.saveCodeInput.value = '';
    this.saveCodeStatus.textContent = '';
    this.saveCodeStatus.className = 'save-status';
    this.btnCopyCode.textContent = '📋 Copy Code';
    this.saveModal.classList.remove('hidden');
    this.syncFirstPersonOverlay();
    this.cb.onModalStateChange('save');
  }

  public closeModals(silent = false): void {
    if (this.mapTravelTimer !== null) {
      window.clearTimeout(this.mapTravelTimer);
      this.mapTravelTimer = null;
      this.mapTraveling = false;
      this.mapWitchToken.classList.remove('traveling');
    }
    this.learnModal.classList.add('hidden');
    this.spellModal.classList.add('hidden');
    this.mapModal.classList.add('hidden');
    this.royalModal.classList.add('hidden');
    this.bagModal.classList.add('hidden');
    this.stallModal.classList.add('hidden');
    this.saveModal.classList.add('hidden');
    const wasSpell = this.activeModal === 'spell';
    const wasLearn = this.activeModal === 'learn';
    this.activeModal = null;
    if (this.titleOverlay.classList.contains('hidden')) {
      this.uiLayer.classList.remove('hidden');
    }
    this.syncFirstPersonOverlay();
    if (!silent) {
      if (wasSpell) this.cb.onCloseSpell();
      if (wasLearn) this.cb.onCloseLearn();
      this.cb.onModalStateChange(null);
    }
  }

  public hideToast(): void {
    this.toastEl.classList.remove('show');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
  }

  public showToast(msg: string, durationMs = 2600): void {
    if (this.activeModal !== null) return;
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('show');
      this.toastTimer = null;
    }, durationMs);
  }
}
