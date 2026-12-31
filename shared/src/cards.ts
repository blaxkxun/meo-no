export type CardType =
  // Base deck
  | 'EXPLODING_KITTEN'
  | 'DEFUSE'
  | 'NOPE'
  | 'ATTACK'
  | 'SKIP'
  | 'FAVOR'
  | 'SHUFFLE'
  | 'SEE_FUTURE'
  | 'CAT_TACO'
  | 'CAT_MELON'
  | 'CAT_POTATO'
  | 'CAT_BEARD'
  | 'CAT_RAINBOW'
  // Expansion deck (user requested)
  | 'SELF_ATTACK'
  | 'COUNTER'
  | 'SHORT_FUTURE'
  | 'ALTER_FUTURE'
  | 'COPIES'
  | 'ANNOY_2'
  | 'ANNOY_1'
  | 'DRAW_BOTTOM'
  | 'DRAW_RANDOM'
  | 'STEAL'
  | 'REVERSE'
  | 'BARGAIN'
  | 'SUPER_CAT';

export interface CardDefinition {
  type: CardType;
  name: string;
  shortName: string;
  category: 'danger' | 'defuse' | 'nope' | 'action' | 'future' | 'cat' | 'expansion';
  isExpansion: boolean;
  /** Default count in the deck (excluding EXPLODING_KITTEN & DEFUSE which depend on player count). */
  deckCount: number;
  description: string;
  shortHint: string;
  /** Whether this card requires choosing another living player as target. */
  needsTarget: boolean;
  /** Pixel theme colors used by the card UI */
  accent: string;
  bgFrom: string;
  bgTo: string;
  bgGradient?: string;
  panelBg: string;
  border: string;
  textColor: string;
  isLight?: boolean;
  badgeText?: string;
}

export const CARD_DEFINITIONS: Record<CardType, CardDefinition> = {
  EXPLODING_KITTEN: {
    type: 'EXPLODING_KITTEN',
    name: 'Mèo Nổ',
    shortName: 'Mèo Nổ',
    category: 'danger',
    isExpansion: false,
    deckCount: 0,
    description: 'Bốc trúng sẽ NỔ ngay lập tức nếu không có lá Gỡ Bom (không bị khóa)!',
    shortHint: 'NỔ NGAY!',
    needsTarget: false,
    accent: '#ff4500',
    bgFrom: '#1c0a0a',
    bgTo: '#450a0a',
    panelBg: '#2b0909',
    border: '#f97316',
    textColor: '#fff7ed',
    badgeText: 'BOM',
  },
  DEFUSE: {
    type: 'DEFUSE',
    name: 'Gỡ Bom',
    shortName: 'Gỡ Bom',
    category: 'defuse',
    isExpansion: false,
    deckCount: 6,
    description: 'Cứu bạn khỏi Mèo Nổ và cho phép nhét lại Mèo Nổ vào bất kỳ vị trí nào trong sấp bài.',
    shortHint: 'Chống Mèo Nổ',
    needsTarget: false,
    accent: '#10b981',
    bgFrom: '#047857',
    bgTo: '#065f46',
    panelBg: '#064e3b',
    border: '#6ee7b7',
    textColor: '#ecfdf5',
    badgeText: 'THỦ',
  },
  // NOPE -> MÀU XANH DƯƠNG
  NOPE: {
    type: 'NOPE',
    name: 'ĐÉO!',
    shortName: 'ĐÉO!',
    category: 'nope',
    isExpansion: false,
    deckCount: 5,
    description: 'Chặn đứng mọi hành động (trừ Mèo Nổ & Gỡ Bom). ĐÉO! của ĐÉO! = Cho phép!',
    shortHint: 'Chặn tức thì',
    needsTarget: false,
    accent: '#3b82f6',
    bgFrom: '#2563eb',
    bgTo: '#1d4ed8',
    panelBg: '#1e3a8a',
    border: '#93c5fd',
    textColor: '#eff6ff',
    badgeText: 'THỦ',
  },
  // ATTACK -> MÀU ĐỎ
  ATTACK: {
    type: 'ATTACK',
    name: 'Tấn Công',
    shortName: 'Tấn Công',
    category: 'action',
    isExpansion: false,
    deckCount: 4,
    description: 'Kết thúc lượt không cần bốc. Người kế tiếp phải bốc cộng dồn +2 lượt!',
    shortHint: '+2 lượt người sau',
    needsTarget: false,
    accent: '#ef4444',
    bgFrom: '#dc2626',
    bgTo: '#b91c1c',
    panelBg: '#7f1d1d',
    border: '#fca5a5',
    textColor: '#fef2f2',
    badgeText: 'CÔNG',
  },
  SKIP: {
    type: 'SKIP',
    name: 'Bỏ Lượt',
    shortName: 'Bỏ Lượt',
    category: 'action',
    isExpansion: false,
    deckCount: 4,
    description: 'Giảm 1 lượt phải bốc ngay lập tức. Nếu chỉ còn 1 lượt, kết thúc lượt an toàn!',
    shortHint: 'Bỏ 1 lần bốc',
    needsTarget: false,
    accent: '#06b6d4',
    bgFrom: '#0891b2',
    bgTo: '#0e7490',
    panelBg: '#164e63',
    border: '#a5f3fc',
    textColor: '#ecfeff',
    badgeText: 'CÔNG',
  },
  FAVOR: {
    type: 'FAVOR',
    name: 'Xin Xỏ',
    shortName: 'Xin Xỏ',
    category: 'action',
    isExpansion: false,
    deckCount: 4,
    description: 'Chọn 1 người chơi khác. Họ bắt buộc phải chọn 1 lá trên tay để đưa cho bạn.',
    shortHint: 'Đòi 1 lá bài',
    needsTarget: true,
    accent: '#f59e0b',
    bgFrom: '#d97706',
    bgTo: '#b45309',
    panelBg: '#78350f',
    border: '#fde68a',
    textColor: '#fffbeb',
    badgeText: 'CƯỚP',
  },
  SHUFFLE: {
    type: 'SHUFFLE',
    name: 'Xào Bài',
    shortName: 'Xào Bài',
    category: 'action',
    isExpansion: false,
    deckCount: 4,
    description: 'Xáo trộn ngẫu nhiên toàn bộ sấp bài bốc hiện tại.',
    shortHint: 'Xáo trộn ngẫu nhiên',
    needsTarget: false,
    accent: '#a16207',
    bgFrom: '#854d0e',
    bgTo: '#713f12',
    panelBg: '#422006',
    border: '#fcd34d',
    textColor: '#fefce8',
    badgeText: 'SẤP BÀI',
  },
  // SEE_FUTURE -> MÀU HỒNG
  SEE_FUTURE: {
    type: 'SEE_FUTURE',
    name: 'Soi 3',
    shortName: 'Soi 3',
    category: 'future',
    isExpansion: false,
    deckCount: 5,
    description: 'Bí mật xem trước 3 lá trên cùng của sấp bài (giữ nguyên thứ tự).',
    shortHint: 'Xem 3 lá đỉnh',
    needsTarget: false,
    accent: '#ec4899',
    bgFrom: '#ec4899',
    bgTo: '#db2777',
    panelBg: '#9d174d',
    border: '#fbcfe8',
    textColor: '#fdf2f8',
    badgeText: 'TIÊN TRI',
  },
  // 5 LÁ MÈO THƯỜNG -> NHỢT NHẠT, MÀU TRẮNG
  CAT_TACO: {
    type: 'CAT_TACO',
    name: 'Mèo Taco',
    shortName: 'Mèo Taco',
    category: 'cat',
    isExpansion: false,
    deckCount: 4,
    description: 'Ghép 2 lá giống nhau cướp ngẫu nhiên, 3 lá đoán tên, hoặc 5 lá mèo khác nhau lấy bài từ sấp bỏ!',
    shortHint: 'Combo 2 / 3 / 5',
    needsTarget: true,
    accent: '#d97706',
    bgFrom: '#fafaf9',
    bgTo: '#e7e5e4',
    panelBg: '#f5f5f4',
    border: '#d6d3d1',
    textColor: '#1c1917',
    isLight: true,
    badgeText: 'MÈO',
  },
  CAT_MELON: {
    type: 'CAT_MELON',
    name: 'Mèo Dưa Hấu',
    shortName: 'Mèo Dưa',
    category: 'cat',
    isExpansion: false,
    deckCount: 4,
    description: 'Ghép 2 lá giống nhau cướp ngẫu nhiên, 3 lá đoán tên, hoặc 5 lá mèo khác nhau lấy bài từ sấp bỏ!',
    shortHint: 'Combo 2 / 3 / 5',
    needsTarget: true,
    accent: '#16a34a',
    bgFrom: '#f8faf8',
    bgTo: '#e6ede8',
    panelBg: '#f2f7f3',
    border: '#cbd5cd',
    textColor: '#1c1917',
    isLight: true,
    badgeText: 'MÈO',
  },
  CAT_POTATO: {
    type: 'CAT_POTATO',
    name: 'Mèo Khoai Tây',
    shortName: 'Mèo Khoai',
    category: 'cat',
    isExpansion: false,
    deckCount: 4,
    description: 'Ghép 2 lá giống nhau cướp ngẫu nhiên, 3 lá đoán tên, hoặc 5 lá mèo khác nhau lấy bài từ sấp bỏ!',
    shortHint: 'Combo 2 / 3 / 5',
    needsTarget: true,
    accent: '#b45309',
    bgFrom: '#fbfaf7',
    bgTo: '#ebe6dc',
    panelBg: '#f6f3ec',
    border: '#d6cfc2',
    textColor: '#1c1917',
    isLight: true,
    badgeText: 'MÈO',
  },
  CAT_BEARD: {
    type: 'CAT_BEARD',
    name: 'Mèo Râu Dê',
    shortName: 'Mèo Râu',
    category: 'cat',
    isExpansion: false,
    deckCount: 4,
    description: 'Ghép 2 lá giống nhau cướp ngẫu nhiên, 3 lá đoán tên, hoặc 5 lá mèo khác nhau lấy bài từ sấp bỏ!',
    shortHint: 'Combo 2 / 3 / 5',
    needsTarget: true,
    accent: '#64748b',
    bgFrom: '#f8fafc',
    bgTo: '#e2e8f0',
    panelBg: '#f1f5f9',
    border: '#cbd5e1',
    textColor: '#1e293b',
    isLight: true,
    badgeText: 'MÈO',
  },
  CAT_RAINBOW: {
    type: 'CAT_RAINBOW',
    name: 'Mèo Cầu Vồng',
    shortName: 'Mèo Vồng',
    category: 'cat',
    isExpansion: false,
    deckCount: 4,
    description: 'Ghép 2 lá giống nhau cướp ngẫu nhiên, 3 lá đoán tên, hoặc 5 lá mèo khác nhau lấy bài từ sấp bỏ!',
    shortHint: 'Combo 2 / 3 / 5',
    needsTarget: true,
    accent: '#6366f1',
    bgFrom: '#faf9fc',
    bgTo: '#e9e7f0',
    panelBg: '#f4f2f8',
    border: '#d4cfe0',
    textColor: '#1e1b4b',
    isLight: true,
    badgeText: 'MÈO',
  },

  // === 9 LÁ BÀI MỞ RỘNG ===
  // SELF_ATTACK (dạng tấn công) -> MÀU ĐỎ NHẠT HƠN TẤN CÔNG ĐỂ DỄ PHÂN BIỆT
  SELF_ATTACK: {
    type: 'SELF_ATTACK',
    name: 'Tự Vả',
    shortName: 'Tự Vả',
    category: 'expansion',
    isExpansion: true,
    deckCount: 2,
    description: 'Khi đánh xuống, bạn phải tự nhận thêm +1 lượt bốc cho bản thân!',
    shortHint: 'Tự +1 lượt bốc',
    needsTarget: false,
    accent: '#fca5a5',
    bgFrom: '#f87171',
    bgTo: '#ef4444',
    panelBg: '#991b1b',
    border: '#fee2e2',
    textColor: '#ffffff',
    badgeText: 'CÔNG',
  },
  // COUNTER (phản công phản ứng 5s) -> ĐỎ CAM RỰC
  COUNTER: {
    type: 'COUNTER',
    name: 'Phản Đòn',
    shortName: 'Phản Đòn',
    category: 'expansion',
    isExpansion: true,
    deckCount: 2,
    description: 'Phản ứng trong 5 giây khi bị Tấn Công: phản lại TOÀN BỘ số lượt tấn công ngược về người vừa đánh bạn!',
    shortHint: 'Phản lại lượt tấn công',
    needsTarget: false,
    accent: '#ea580c',
    bgFrom: '#ea580c',
    bgTo: '#c2410c',
    panelBg: '#7c2d12',
    border: '#fed7aa',
    textColor: '#fff7ed',
    badgeText: 'THỦ',
  },
  // SHORT_FUTURE (nhìn tương lai) -> MÀU HỒNG
  SHORT_FUTURE: {
    type: 'SHORT_FUTURE',
    name: 'Soi 1',
    shortName: 'Soi 1',
    category: 'expansion',
    isExpansion: true,
    deckCount: 5,
    description: 'Chỉ nhìn lén được đúng 1 lá trên đỉnh sấp bài.',
    shortHint: 'Xem 1 lá đỉnh',
    needsTarget: false,
    accent: '#f472b6',
    bgFrom: '#f472b6',
    bgTo: '#db2777',
    panelBg: '#831843',
    border: '#fce7f3',
    textColor: '#fdf2f8',
    badgeText: 'TIÊN TRI',
  },
  // ALTER_FUTURE (Thao túng) -> GRADIENT TÍM - HỒNG
  ALTER_FUTURE: {
    type: 'ALTER_FUTURE',
    name: 'Thao túng',
    shortName: 'Thao túng',
    category: 'expansion',
    isExpansion: true,
    deckCount: 1,
    description: 'Xem trước 5 lá trên cùng và tự tay sắp xếp lại thứ tự của chúng!',
    shortHint: 'Xem & xếp 5 lá',
    needsTarget: false,
    accent: '#c026d3',
    bgFrom: '#7e22ce',
    bgTo: '#ec4899',
    bgGradient: 'linear-gradient(150deg, #6b21a8 0%, #a855f7 48%, #ec4899 100%)',
    panelBg: '#581c87',
    border: '#fbcfe8',
    textColor: '#fdf2f8',
    badgeText: 'TIÊN TRI',
  },
  // COPIES (Copy) -> GRADIENT XANH CYAN - TRẮNG
  COPIES: {
    type: 'COPIES',
    name: 'Copy',
    shortName: 'Copy',
    category: 'expansion',
    isExpansion: true,
    deckCount: 2,
    description: 'Sao chép chức năng của lá ngửa gần nhất trên sấp bài bỏ. Không chép được ĐÉO! & Gỡ Bom.',
    shortHint: 'Chép lá ngửa',
    needsTarget: false,
    accent: '#06b6d4',
    bgFrom: '#06b6d4',
    bgTo: '#ffffff',
    bgGradient: 'linear-gradient(150deg, #0891b2 0%, #22d3ee 46%, #cffafe 80%, #ffffff 100%)',
    panelBg: '#164e63',
    border: '#67e8f9',
    textColor: '#083344',
    isLight: true,
    badgeText: 'ĐẶC BIỆT',
  },
  ANNOY_2: {
    type: 'ANNOY_2',
    name: 'Lock 2',
    shortName: 'Lock 2',
    category: 'expansion',
    isExpansion: true,
    deckCount: 1,
    description: 'Chọn 1 người chơi — yêu tinh sẽ tự khóa ngẫu nhiên 2 lá trên tay họ cho tới khi họ bốc bài.',
    shortHint: 'Khóa ngẫu nhiên 2 lá',
    needsTarget: true,
    accent: '#fb7185',
    bgFrom: '#3f3f46',
    bgTo: '#27272a',
    panelBg: '#18181b',
    border: '#fda4af',
    textColor: '#fafafa',
    badgeText: 'CÔNG',
  },
  ANNOY_1: {
    type: 'ANNOY_1',
    name: 'Lock 1',
    shortName: 'Lock 1',
    category: 'expansion',
    isExpansion: true,
    deckCount: 2,
    description: 'Chọn 1 người chơi — yêu tinh sẽ tự khóa ngẫu nhiên 1 lá trên tay họ cho tới khi họ bốc bài.',
    shortHint: 'Khóa ngẫu nhiên 1 lá',
    needsTarget: true,
    accent: '#fb923c',
    bgFrom: '#475569',
    bgTo: '#334155',
    panelBg: '#1e293b',
    border: '#fed7aa',
    textColor: '#f8fafc',
    badgeText: 'CÔNG',
  },
  DRAW_BOTTOM: {
    type: 'DRAW_BOTTOM',
    name: 'Bốc Đáy',
    shortName: 'Bốc Đáy',
    category: 'expansion',
    isExpansion: true,
    deckCount: 2,
    description: 'Bốc 1 lá từ ĐÁY sấp bài thay vì trên đỉnh (tính là 1 lượt bốc bài).',
    shortHint: 'Bốc lá dưới đáy',
    needsTarget: false,
    accent: '#84cc16',
    bgFrom: '#65a30d',
    bgTo: '#4d7c0f',
    panelBg: '#365314',
    border: '#d9f99d',
    textColor: '#f7fee7',
    badgeText: 'SẤP BÀI',
  },
  DRAW_RANDOM: {
    type: 'DRAW_RANDOM',
    name: 'Bốc Ngẫu Nhiên',
    shortName: 'Bốc Chọn',
    category: 'expansion',
    isExpansion: true,
    deckCount: 1,
    description: 'Tự chọn 1 vị trí bất kỳ trong sấp bài (từ đỉnh đến đáy) để bốc!',
    shortHint: 'Chọn vị trí bốc',
    needsTarget: false,
    accent: '#22c55e',
    bgFrom: '#16a34a',
    bgTo: '#15803d',
    panelBg: '#14532d',
    border: '#bbf7d0',
    textColor: '#f0fdf4',
    badgeText: 'SẤP BÀI',
  },
  STEAL: {
    type: 'STEAL',
    name: 'Cướp Bài',
    shortName: 'Cướp Bài',
    category: 'expansion',
    isExpansion: true,
    deckCount: 5,
    description: 'Chọn 1 người chơi bất kỳ để cướp ngay 1 lá bài ngẫu nhiên trên tay họ (như combo 2 lá giống nhau)!',
    shortHint: 'Lấy ngẫu nhiên 1 lá',
    needsTarget: true,
    accent: '#facc15',
    bgFrom: '#292524',
    bgTo: '#1c1917',
    panelBg: '#0c0a09',
    border: '#fde047',
    textColor: '#fefce8',
    badgeText: 'CƯỚP',
  },
  REVERSE: {
    type: 'REVERSE',
    name: 'Đảo Chiều',
    shortName: 'Đảo Chiều',
    category: 'expansion',
    isExpansion: true,
    deckCount: 3,
    description: 'Giảm 1 lượt phải bốc giống Bỏ Lượt, đồng thời ĐẢO NGƯỢC chiều đánh bài của cả bàn!',
    shortHint: 'Bỏ 1 lượt & Đảo chiều',
    needsTarget: false,
    accent: '#818cf8',
    bgFrom: '#4f46e5',
    bgTo: '#3730a3',
    panelBg: '#312e81',
    border: '#c7d2fe',
    textColor: '#eef2ff',
    badgeText: 'CÔNG',
  },
  // BARGAIN (Trả Giá) -> GRADIENT VÀNG - BẠC
  BARGAIN: {
    type: 'BARGAIN',
    name: 'Trả Giá',
    shortName: 'Trả Giá',
    category: 'expansion',
    isExpansion: true,
    deckCount: 1,
    description: 'Rút cùng lúc 2 lá về tay rồi bí mật chọn 1 lá bất kỳ trên tay (kể cả Mèo Nổ vừa bốc!) nhét lại vào bất kỳ vị trí nào trong sấp bài. Nếu bốc liền 2 Mèo Nổ thì được nhét lại 1 lá, lá còn lại xử lý như bom bình thường.',
    shortHint: 'Lấy 2 lá, nhét lại 1 lá',
    needsTarget: false,
    accent: '#eab308',
    bgFrom: '#eab308',
    bgTo: '#cbd5e1',
    bgGradient: 'linear-gradient(150deg, #ca8a04 0%, #facc15 44%, #e2e8f0 78%, #cbd5e1 100%)',
    panelBg: '#78350f',
    border: '#fef08a',
    textColor: '#1e293b',
    isLight: true,
    badgeText: 'RÚT',
  },
  // SUPER_CAT (Vua mèo) -> GRADIENT HỒNG ĐẬM - CAM
  SUPER_CAT: {
    type: 'SUPER_CAT',
    name: 'Vua mèo',
    shortName: 'Vua mèo',
    category: 'expansion',
    isExpansion: true,
    deckCount: 1,
    description: 'Lá Huyền Thoại: Mỗi người chơi khác bắt buộc phải đưa cho bạn 1 lá Mèo thường nếu trên tay họ có!',
    shortHint: 'Thu 1 lá Mèo mỗi người',
    needsTarget: false,
    accent: '#e11d48',
    bgFrom: '#be185d',
    bgTo: '#f97316',
    bgGradient: 'linear-gradient(150deg, #9d174d 0%, #e11d48 48%, #f97316 100%)',
    panelBg: '#500724',
    border: '#fde047',
    textColor: '#fff7ed',
    badgeText: 'ĐẶC BIỆT',
  },
};

export const CAT_CARD_TYPES: CardType[] = [
  'CAT_TACO',
  'CAT_MELON',
  'CAT_POTATO',
  'CAT_BEARD',
  'CAT_RAINBOW',
];

export const ALL_GUESSABLE_CARD_TYPES: CardType[] = (
  Object.keys(CARD_DEFINITIONS) as CardType[]
).filter((t) => t !== 'EXPLODING_KITTEN');

export const EXPANSION_CARD_TYPES: CardType[] = [
  'SELF_ATTACK',
  'COUNTER',
  'SHORT_FUTURE',
  'ALTER_FUTURE',
  'COPIES',
  'ANNOY_2',
  'ANNOY_1',
  'DRAW_BOTTOM',
  'DRAW_RANDOM',
  'STEAL',
  'REVERSE',
  'BARGAIN',
  'SUPER_CAT',
];

/** Action cards scaled dynamically to (N - 1) copies based on player count N. */
export const N_MINUS_1_CARD_TYPES: CardType[] = [
  'SHORT_FUTURE',
  'STEAL',
  'NOPE',
  'ATTACK',
  'SKIP',
  'FAVOR',
  'SHUFFLE',
  'SEE_FUTURE',
];

/**
 * Computes the exact copy count of a card type for a match with `playerCount` players.
 * - EXPLODING_KITTEN: N - 1
 * - DEFUSE (total including dealt starting hands): N + 2
 * - N_MINUS_1_CARD_TYPES: N - 1
 * - All other cards: fixed CARD_DEFINITIONS[type].deckCount
 */
export function getDeckCountForPlayers(type: CardType, playerCount: number): number {
  const n = Math.max(2, playerCount);
  if (type === 'EXPLODING_KITTEN') return Math.max(1, n - 1);
  if (type === 'DEFUSE') return n + 2;
  if (N_MINUS_1_CARD_TYPES.includes(type)) return Math.max(1, n - 1);
  return CARD_DEFINITIONS[type].deckCount;
}

export const NON_COPYABLE_TYPES: CardType[] = [
  'NOPE',
  'DEFUSE',
  'EXPLODING_KITTEN',
];

export function isCatCard(type: CardType): boolean {
  return CAT_CARD_TYPES.includes(type);
}

export function getCardDef(type: CardType): CardDefinition {
  return CARD_DEFINITIONS[type];
}

const HAND_SORT_ORDER: Record<CardType, number> = {
  // Legendary cards always sit cleanly to the LEFT of Defuse in hand
  SUPER_CAT: 0.1,
  BARGAIN: 0.2,
  ALTER_FUTURE: 0.3,
  COPIES: 0.4,
  DEFUSE: 1,
  NOPE: 2,
  ATTACK: 3,
  SELF_ATTACK: 4,
  COUNTER: 5,
  SKIP: 6,
  REVERSE: 6.5,
  SEE_FUTURE: 8,
  SHORT_FUTURE: 9,
  SHUFFLE: 10,
  FAVOR: 11,
  STEAL: 11.5,
  ANNOY_2: 13,
  ANNOY_1: 14,
  DRAW_BOTTOM: 15,
  DRAW_RANDOM: 16,
  // Matching regular cat cards are strictly grouped right next to each other
  CAT_TACO: 20,
  CAT_MELON: 21,
  CAT_POTATO: 22,
  CAT_BEARD: 23,
  CAT_RAINBOW: 24,
  EXPLODING_KITTEN: 99,
};

/**
 * Sorts a hand so identical regular cat cards are always adjacent to each other,
 * and action cards are neatly grouped by function.
 */
export function sortHandCards<T extends { type: CardType; id: string }>(cards: T[]): T[] {
  return [...cards].sort((a, b) => {
    const diff = (HAND_SORT_ORDER[a.type] ?? 50) - (HAND_SORT_ORDER[b.type] ?? 50);
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  });
}

export const AVATAR_OPTIONS = [
  { id: 'cat-orange', emoji: '🐱', label: 'Mèo Cam', bg: '#ea580c' },
  { id: 'cat-black', emoji: '🐈‍⬛', label: 'Mèo Đen', bg: '#334155' },
  { id: 'cat-grin', emoji: '😸', label: 'Mèo Cười', bg: '#ca8a04' },
  { id: 'cat-heart', emoji: '😻', label: 'Mèo Mê', bg: '#db2777' },
  { id: 'cat-smirk', emoji: '😼', label: 'Mèo Gian', bg: '#7e22ce' },
  { id: 'cat-scream', emoji: '🙀', label: 'Mèo Hoảng', bg: '#dc2626' },
  { id: 'cat-kiss', emoji: '😽', label: 'Mèo Hôn', bg: '#0891b2' },
  { id: 'cat-ninja', emoji: '🥷', label: 'Mèo Ninja', bg: '#059669' },
];

export const EMOJI_REACTIONS = [
  { emoji: '😂', label: 'Cười xỉu' },
  { emoji: '😱', label: 'Hoảng quá!' },
  { emoji: '😼', label: 'Cười đểu' },
  { emoji: '😡', label: 'Cay cú!' },
  { emoji: '🙏', label: 'Tha cho tui!' },
  { emoji: '😭', label: 'Khóc ròng' },
  { emoji: '💣', label: 'Coi chừng bom!' },
  { emoji: '👏', label: 'Hay quá!' },
  { emoji: '🔥', label: 'Cháy quá!' },
  { emoji: '🫣', label: 'Hồi hộp...' },
] as const;
