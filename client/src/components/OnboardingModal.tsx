import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AVATAR_OPTIONS, type PlayerIdentity } from '@meo-no/shared';
import { CardBack } from './PlayingCard';
import { PixelAvatar } from './PixelAvatar';

interface OnboardingModalProps {
  initial?: PlayerIdentity | null;
  inviteRoomCode?: string | null;
  onSubmit: (name: string, avatarId: string) => void;
  onCancel?: () => void;
  isEditing?: boolean;
}

export function OnboardingModal({
  initial,
  inviteRoomCode,
  onSubmit,
  onCancel,
  isEditing = false,
}: OnboardingModalProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [avatarId, setAvatarId] = useState(initial?.avatarId ?? AVATAR_OPTIONS[0].id);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Tên nhân vật cần ít nhất 2 ký tự!');
      return;
    }
    if (trimmed.length > 24) {
      setError('Tên nhân vật tối đa 24 ký tự!');
      return;
    }
    setError('');
    onSubmit(trimmed, avatarId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-3xl border border-amber-300/30 bg-gradient-to-b from-[#330d18] to-[#19060c] p-6 sm:p-8 shadow-2xl">
        {/* Decorative floating mini card */}
        <div className="absolute -top-10 -right-5 rotate-12 opacity-90 hidden sm:block pointer-events-none">
          <CardBack size="sm" />
        </div>

        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-300/30 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            {inviteRoomCode
              ? `Được mời vào phòng #${inviteRoomCode}`
              : isEditing
                ? 'Chỉnh sửa hồ sơ'
                : 'Không cần đăng nhập'}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl text-amber-100 tracking-wide drop-shadow">
            Board game thử nghiệm nội bộ
          </h1>
          <p className="mt-2 text-sm text-amber-100/75">
            {isEditing
              ? 'Thay đổi tên hiển thị và mèo đại diện của bạn.'
              : 'Chỉ cần đặt tên 1 lần — hồ sơ sẽ tự động lưu vĩnh viễn trên trình duyệt này!'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-amber-200/80 mb-2">
              Tên nhân vật
            </label>
            <input
              type="text"
              autoFocus
              maxLength={24}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ví dụ: Hoàng Thượng Cam, Sát Thủ Mèo..."
              className="w-full rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-base font-semibold text-amber-50 placeholder:text-amber-100/35 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
            />
            {error && <p className="mt-1.5 text-xs font-semibold text-rose-400">{error}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-amber-200/80 mb-2">
              Chọn Mèo đại diện
            </label>
            <div className="grid grid-cols-4 gap-2.5">
              {AVATAR_OPTIONS.map((av) => {
                const active = avatarId === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarId(av.id)}
                    className={[
                      'flex flex-col items-center gap-1 rounded-2xl border p-2.5 transition-all cursor-pointer',
                      active
                        ? 'border-amber-300 bg-amber-400/20 scale-105 shadow-lg shadow-amber-500/20'
                        : 'border-white/10 bg-white/5 hover:bg-white/10',
                    ].join(' ')}
                  >
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-black shadow-[2px_2px_0_#000] p-1"
                      style={{ backgroundColor: av.bg }}
                    >
                      <PixelAvatar avatarId={av.id} className="w-10 h-10" />
                    </span>
                    <span className="text-[10px] font-bold text-amber-100/85 truncate w-full text-center">
                      {av.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            {isEditing && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 rounded-2xl border border-white/15 bg-white/5 py-3 text-sm font-bold text-amber-100 hover:bg-white/10 transition cursor-pointer"
              >
                Hủy
              </button>
            )}
            <button
              type="submit"
              className="flex-[2] rounded-2xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 py-3.5 text-base font-extrabold text-white shadow-lg shadow-rose-900/50 hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
            >
              {isEditing ? 'Lưu thay đổi' : 'Vào bàn chơi ngay!'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
