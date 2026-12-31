import { X, Sparkles } from 'lucide-react';
import {
  CARD_DEFINITIONS,
  EXPANSION_CARD_TYPES,
  N_MINUS_1_CARD_TYPES,
  type CardType,
} from '@meo-no/shared';
import { CardArt } from './CardArt';

interface RulesDrawerProps {
  open: boolean;
  onClose: () => void;
}

const BASE_TYPES: CardType[] = (Object.keys(CARD_DEFINITIONS) as CardType[]).filter(
  (t) => !EXPANSION_CARD_TYPES.includes(t)
);

export function RulesDrawer({ open, onClose }: RulesDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg h-full bg-[#1b080e] border-l border-amber-300/25 shadow-2xl flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="font-display text-xl text-amber-100">Hướng dẫn & Danh sách bài</h2>
          <button
            onClick={onClose}
            className="rounded-xl p-2 hover:bg-white/10 text-amber-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-sm text-amber-100/85">
          <section className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-1.5">
            <h3 className="font-extrabold text-amber-300">Cách chơi cơ bản</h3>
            <ul className="list-disc pl-5 space-y-1 text-xs leading-relaxed">
              <li>Bấm vào lá bài để chọn (viền sáng nổi bật), rồi <strong>kéo ra giữa bàn</strong> hoặc bấm nút <strong>Đánh bài</strong> trên HUD.</li>
              <li>Bạn có thể đánh bao nhiêu lá tùy thích trước khi <strong>bốc 1 lá</strong> để kết thúc lượt.</li>
              <li>Ai bốc trúng <strong>Mèo Nổ</strong> mà không có lá <strong>Gỡ Bom</strong> (không bị khóa) sẽ bị loại.</li>
              <li>Sau mọi hành động, luôn có cửa sổ phản ứng <strong>5 giây</strong> (kể cả khi không ai cầm ĐÉO!). Bạn <strong>không thể tự chặn bài của mình</strong>, nhưng có thể dùng <strong>ĐÉO!</strong> để <strong>phản chặn (Yup)</strong> khi bị người khác chặn.</li>
              <li>Riêng lá <strong>Phản Đòn</strong> cũng là lá phản ứng <strong>trong 5 giây</strong> ngay khi bạn bị Tấn Công (có thể Phản Đòn nối tiếp nhau!).</li>
              <li>Ghép <strong>2 lá Mèo thường giống nhau</strong> cướp ngẫu nhiên 1 lá, <strong>3 lá giống nhau</strong> đoán tên lá, hoặc <strong>5 lá Mèo thường khác nhau</strong> lấy bất kỳ lá nào từ sấp bài bỏ!</li>
              <li>Mỗi lượt có đồng hồ đếm ngược — đánh 1 lá sẽ <strong>reset thời gian</strong>, quá giờ sẽ <strong>tự động bốc bài</strong>.</li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 font-extrabold text-amber-300">
              <Sparkles className="w-4 h-4" />
              Bộ Bài Mở Rộng ({EXPANSION_CARD_TYPES.length} loại)
            </h3>
            <div className="space-y-2">
              {EXPANSION_CARD_TYPES.map((type) => {
                const def = CARD_DEFINITIONS[type];
                const qtyLabel = N_MINUS_1_CARD_TYPES.includes(type)
                  ? 'N - 1 lá'
                  : `${def.deckCount} lá`;
                return (
                  <div
                    key={type}
                    className="flex items-center gap-3 rounded-2xl border p-2.5 bg-black/35"
                    style={{ borderColor: `${def.border}55` }}
                  >
                    <div
                      className="h-12 w-12 shrink-0 rounded-xl flex items-center justify-center border"
                      style={{
                        background: def.bgGradient ?? `linear-gradient(135deg, ${def.bgFrom}, ${def.bgTo})`,
                        borderColor: def.border,
                      }}
                    >
                      <CardArt type={type} className="w-9 h-9 pixel-art-crisp" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-amber-50">{def.name}</span>
                        <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-black text-amber-300 shrink-0">
                          {qtyLabel}
                        </span>
                      </div>
                      <p className="text-xs text-amber-100/70 mt-0.5 leading-snug">{def.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-2.5">
            <h3 className="font-extrabold text-amber-200">Bộ Bài Mèo Nổ Tiêu Chuẩn</h3>
            <div className="space-y-2">
              {BASE_TYPES.map((type) => {
                const def = CARD_DEFINITIONS[type];
                const qtyLabel =
                  type === 'EXPLODING_KITTEN' || N_MINUS_1_CARD_TYPES.includes(type)
                    ? 'N - 1 lá'
                    : type === 'DEFUSE'
                      ? 'N + 2 lá (mỗi người 1 + 2 trong sấp)'
                      : `${def.deckCount} lá`;
                return (
                  <div
                    key={type}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 p-2 bg-black/25"
                  >
                    <div
                      className="h-10 w-10 shrink-0 rounded-lg flex items-center justify-center border"
                      style={{
                        background: `linear-gradient(135deg, ${def.bgFrom}, ${def.bgTo})`,
                        borderColor: def.border,
                      }}
                    >
                      <CardArt type={type} className="w-7 h-7" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs text-amber-50">{def.name}</span>
                        <span className="text-[10px] font-bold text-amber-200/75">{qtyLabel}</span>
                      </div>
                      <p className="text-[11px] text-amber-100/65 leading-snug">{def.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
