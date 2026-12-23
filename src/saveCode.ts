import type { CaughtMonster, MonsterSpeciesId, SaveData } from './types';
import { SHOP_ITEMS, VOCAB_SPOTS } from './vocabData';

const CODE_PREFIX = 'WVA1';
// Crockford-style unambiguous uppercase Base32 alphabet (no I, L, O, U)
const B32_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const SPECIES_ORDER: MonsterSpeciesId[] = ['slime', 'fluff', 'imp'];

const ROYAL_REPORT_KEYS = [
  'home_progress',
  'home_complete',
  'school_progress',
  'school_complete',
  'castle_progress',
  'castle_complete',
  'garden_progress',
  'garden_complete',
];

function writeVarUint(out: number[], value: number): void {
  let v = Math.max(0, Math.floor(value)) >>> 0;
  while (v >= 0x80) {
    out.push((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  out.push(v & 0x7f);
}

function readVarUint(bytes: Uint8Array, offset: { i: number }): number | null {
  let result = 0;
  let shift = 0;
  while (offset.i < bytes.length) {
    const b = bytes[offset.i++];
    result |= (b & 0x7f) << shift;
    if ((b & 0x80) === 0) return result >>> 0;
    shift += 7;
    if (shift > 35) return null;
  }
  return null;
}

function computeChecksum(bytes: number[] | Uint8Array, length: number): number {
  let hash = 0x5a;
  for (let i = 0; i < length; i++) {
    hash = ((hash * 31) ^ bytes[i]) & 0xff;
  }
  return hash;
}

function bytesToBase32(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      out += B32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    out += B32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return out;
}

function base32ToBytes(str: string): Uint8Array | null {
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (let i = 0; i < str.length; i++) {
    let ch = str[i];
    // Friendly typo forgiveness for manual entry across devices
    if (ch === 'O') ch = '0';
    else if (ch === 'I' || ch === 'L') ch = '1';
    const idx = B32_ALPHABET.indexOf(ch);
    if (idx < 0) return null;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

function findSpotIndexForCaughtWord(caughtFromWord: string): number {
  const lower = caughtFromWord.toLowerCase();
  for (let i = 0; i < VOCAB_SPOTS.length; i++) {
    const s = VOCAB_SPOTS[i];
    if (
      lower.includes(s.displayWord.toLowerCase()) ||
      s.acceptedWords.some((w) => lower.includes(w.toLowerCase()))
    ) {
      return i;
    }
  }
  return 63; // unknown fallback
}

/**
 * Encodes player progress into a compact, human-transferable code:
 * e.g. WVA1-XXXX-XXXX-XXXX-XXXX
 * Format version 4 supports up to 64 vocab spots (Home, School, Castle, Garden, Christmas Party),
 * 32 shop items (including Castle Decor), and 8 royal report milestones.
 */
export function encodeSaveCode(save: SaveData): string {
  const bytes: number[] = [];

  // Byte 0: format version (4)
  bytes.push(4);

  // Byte 1: level (bits 0..2, range 1..6) | muted (bit 3)
  const levelClamped = Math.max(1, Math.min(6, Math.floor(save.currentLevel || 1)));
  bytes.push((levelClamped & 0x07) | (save.muted ? 0x08 : 0));

  // Varuints: coins & totalCaught
  writeVarUint(bytes, save.coins || 0);
  writeVarUint(bytes, save.totalCaught || 0);

  // 64-bit bitmask of mastered VOCAB_SPOTS (8 bytes)
  const masteredSet = new Set(save.masteredWords);
  const masteredBytes = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < Math.min(64, VOCAB_SPOTS.length); i++) {
    if (masteredSet.has(VOCAB_SPOTS[i].id)) {
      masteredBytes[i >> 3] |= 1 << (i & 7);
    }
  }
  bytes.push(...masteredBytes);

  // 32-bit bitmask of owned SHOP_ITEMS (4 bytes)
  let shopMask = 0;
  const shopSet = new Set(save.ownedShopItems);
  for (let i = 0; i < Math.min(32, SHOP_ITEMS.length); i++) {
    if (shopSet.has(SHOP_ITEMS[i].id)) {
      shopMask = (shopMask | (1 << i)) >>> 0;
    }
  }
  bytes.push(
    shopMask & 0xff,
    (shopMask >>> 8) & 0xff,
    (shopMask >>> 16) & 0xff,
    (shopMask >>> 24) & 0xff
  );

  // 8-bit bitmask of royal report milestones (1 byte)
  let royalMask = 0;
  const royalSet = new Set(save.royalReportsClaimed ?? []);
  for (let i = 0; i < ROYAL_REPORT_KEYS.length; i++) {
    if (royalSet.has(ROYAL_REPORT_KEYS[i])) {
      royalMask |= 1 << i;
    }
  }
  bytes.push(royalMask & 0xff);

  // Caught monsters (cap at 60 to keep code compact)
  const monsters = save.caughtMonsters.slice(0, 60);
  bytes.push(monsters.length);
  for (const m of monsters) {
    const spIdx = Math.max(0, SPECIES_ORDER.indexOf(m.speciesId)) & 0x03;
    const spotIdx = findSpotIndexForCaughtWord(m.caughtFromWord) & 0x3f;
    bytes.push((spIdx << 6) | spotIdx);
  }

  // Trailing 8-bit checksum
  bytes.push(computeChecksum(bytes, bytes.length));

  const raw = bytesToBase32(new Uint8Array(bytes));
  const grouped = raw.match(/.{1,4}/g)?.join('-') ?? raw;
  return `${CODE_PREFIX}-${grouped}`;
}

/**
 * Decodes and validates a transfer code (v1, v2, v3, or v4) back into a full SaveData object.
 * Returns null if the code is malformed or fails the checksum.
 */
export function decodeSaveCode(rawInput: string): SaveData | null {
  const cleaned = rawInput.trim().toUpperCase().replace(/[\s-]+/g, '');
  if (!cleaned.startsWith(CODE_PREFIX)) return null;

  const body = cleaned.slice(CODE_PREFIX.length);
  if (body.length < 8) return null;

  const bytes = base32ToBytes(body);
  if (!bytes || bytes.length < 10) return null;

  // Verify checksum
  const expected = computeChecksum(bytes, bytes.length - 1);
  if (bytes[bytes.length - 1] !== expected) return null;

  const payloadLen = bytes.length - 1;
  const offset = { i: 0 };

  const version = bytes[offset.i++];
  if (version !== 1 && version !== 2 && version !== 3 && version !== 4) return null;

  const flags = bytes[offset.i++];
  const currentLevel = Math.max(1, Math.min(6, flags & 0x07));
  const muted = (flags & 0x08) !== 0;

  const coins = readVarUint(bytes, offset);
  const totalCaught = readVarUint(bytes, offset);
  if (coins === null || totalCaught === null) return null;

  const masteredWords: string[] = [];
  const ownedShopItems: string[] = [];
  const royalReportsClaimed: string[] = [];

  if (version === 1) {
    if (offset.i + 6 > payloadLen) return null;
    const masteredMask =
      (bytes[offset.i] | (bytes[offset.i + 1] << 8) | (bytes[offset.i + 2] << 16)) >>> 0;
    offset.i += 3;
    const shopMask = (bytes[offset.i] | (bytes[offset.i + 1] << 8)) >>> 0;
    offset.i += 2;
    for (let i = 0; i < Math.min(24, VOCAB_SPOTS.length); i++) {
      if (((masteredMask >>> i) & 1) !== 0) masteredWords.push(VOCAB_SPOTS[i].id);
    }
    for (let i = 0; i < Math.min(16, SHOP_ITEMS.length); i++) {
      if (((shopMask >>> i) & 1) !== 0) ownedShopItems.push(SHOP_ITEMS[i].id);
    }
  } else if (version === 2) {
    if (offset.i + 8 > payloadLen) return null;
    const masteredMask =
      (bytes[offset.i] |
        (bytes[offset.i + 1] << 8) |
        (bytes[offset.i + 2] << 16) |
        (bytes[offset.i + 3] << 24)) >>>
      0;
    offset.i += 4;
    const shopMask =
      (bytes[offset.i] | (bytes[offset.i + 1] << 8) | (bytes[offset.i + 2] << 16)) >>> 0;
    offset.i += 3;
    for (let i = 0; i < Math.min(32, VOCAB_SPOTS.length); i++) {
      if (((masteredMask >>> i) & 1) !== 0) masteredWords.push(VOCAB_SPOTS[i].id);
    }
    for (let i = 0; i < Math.min(24, SHOP_ITEMS.length); i++) {
      if (((shopMask >>> i) & 1) !== 0) ownedShopItems.push(SHOP_ITEMS[i].id);
    }
  } else {
    // Version 3: 6 bytes masteredWords + 4 bytes shopItems + 1 byte royalReports
    // Version 4: 8 bytes masteredWords + 4 bytes shopItems + 1 byte royalReports
    const masteredByteLen = version === 4 ? 8 : 6;
    const masteredBitCount = masteredByteLen * 8;
    if (offset.i + masteredByteLen + 6 > payloadLen) return null;
    for (let i = 0; i < Math.min(masteredBitCount, VOCAB_SPOTS.length); i++) {
      const byteVal = bytes[offset.i + (i >> 3)];
      if (((byteVal >>> (i & 7)) & 1) !== 0) {
        masteredWords.push(VOCAB_SPOTS[i].id);
      }
    }
    offset.i += masteredByteLen;
    const shopMask =
      (bytes[offset.i] |
        (bytes[offset.i + 1] << 8) |
        (bytes[offset.i + 2] << 16) |
        (bytes[offset.i + 3] << 24)) >>>
      0;
    offset.i += 4;
    for (let i = 0; i < Math.min(32, SHOP_ITEMS.length); i++) {
      if (((shopMask >>> i) & 1) !== 0) ownedShopItems.push(SHOP_ITEMS[i].id);
    }
    const royalMask = bytes[offset.i++];
    for (let i = 0; i < ROYAL_REPORT_KEYS.length; i++) {
      if (((royalMask >>> i) & 1) !== 0) royalReportsClaimed.push(ROYAL_REPORT_KEYS[i]);
    }
  }

  const monsterCount = bytes[offset.i++];
  if (monsterCount > 60 || offset.i + monsterCount > payloadLen) return null;

  const caughtMonsters: CaughtMonster[] = [];
  const now = Date.now();
  for (let i = 0; i < monsterCount; i++) {
    const packed = bytes[offset.i++];
    const spIdx = (packed >>> 6) & 0x03;
    const spotIdx = packed & 0x3f;
    const speciesId = SPECIES_ORDER[spIdx] ?? 'slime';
    const spot = spotIdx < VOCAB_SPOTS.length ? VOCAB_SPOTS[spotIdx] : null;
    caughtMonsters.push({
      uid: `m_${now}_${i}`,
      speciesId,
      caughtFromWord: spot ? `${spot.icon} ${spot.displayWord}` : '✨ Magic Spell',
    });
  }

  return {
    schemaVersion: 1,
    coins,
    currentLevel,
    caughtMonsters,
    masteredWords,
    winterLearnedWords: masteredWords.filter((id) => id.startsWith('winter_')),
    ownedShopItems,
    royalReportsClaimed,
    totalCaught: Math.max(totalCaught, caughtMonsters.length),
    muted,
  };
}
