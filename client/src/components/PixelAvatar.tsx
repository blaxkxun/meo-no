import { memo } from 'react';

interface PixelAvatarProps {
  avatarId: string;
  dead?: boolean;
  className?: string;
}

/**
 * 8 Unique High-Detail 24x24 Pixel Art Cat Avatars (shapeRendering="crispEdges")
 * plus a crisp pixel cat-skull portrait when eliminated (`dead={true}`).
 */
export const PixelAvatar = memo(function PixelAvatar({
  avatarId,
  dead = false,
  className = 'w-9 h-9',
}: PixelAvatarProps) {
  if (dead) {
    return (
      <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`${className} pixel-art-crisp`}>
        {/* Eliminated Pixel Cat-Skull */}
        <rect x="4" y="3" width="4" height="4" fill="#09090b" />
        <rect x="16" y="3" width="4" height="4" fill="#09090b" />
        <rect x="5" y="4" width="2" height="2" fill="#e2e8f0" />
        <rect x="17" y="4" width="2" height="2" fill="#e2e8f0" />
        <rect x="4" y="6" width="16" height="11" fill="#09090b" />
        <rect x="5" y="7" width="14" height="9" fill="#f1f5f9" />
        <rect x="6" y="8" width="12" height="7" fill="#ffffff" />
        {/* Hollow X-Eyes */}
        <rect x="6" y="9" width="4" height="4" fill="#09090b" />
        <rect x="14" y="9" width="4" height="4" fill="#09090b" />
        <rect x="7" y="10" width="2" height="2" fill="#ef4444" />
        <rect x="15" y="10" width="2" height="2" fill="#ef4444" />
        {/* Skull Nose & Teeth */}
        <rect x="11" y="13" width="2" height="2" fill="#18181b" />
        <rect x="7" y="17" width="10" height="4" fill="#09090b" />
        <rect x="8" y="17" width="2" height="3" fill="#e2e8f0" />
        <rect x="11" y="17" width="2" height="3" fill="#f8fafc" />
        <rect x="14" y="17" width="2" height="3" fill="#e2e8f0" />
      </svg>
    );
  }

  switch (avatarId) {
    // 1. MÈO CAM — Mischievous Ginger Tabby Adventurer with Emerald Eyes & Red Bandana
    case 'cat-orange':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`${className} pixel-art-crisp`}>
          {/* Ears */}
          <rect x="3" y="2" width="5" height="6" fill="#09090b" />
          <rect x="16" y="2" width="5" height="6" fill="#09090b" />
          <rect x="4" y="3" width="3" height="4" fill="#f97316" />
          <rect x="17" y="3" width="3" height="4" fill="#f97316" />
          <rect x="5" y="4" width="2" height="3" fill="#fda4af" />
          <rect x="17" y="4" width="2" height="3" fill="#fda4af" />
          {/* Head */}
          <rect x="3" y="6" width="18" height="13" fill="#09090b" />
          <rect x="4" y="7" width="16" height="11" fill="#fb923c" />
          <rect x="5" y="8" width="14" height="9" fill="#fdba74" />
          {/* Tabby Stripes */}
          <rect x="11" y="7" width="2" height="3" fill="#c2410c" />
          <rect x="8" y="7" width="2" height="2" fill="#c2410c" />
          <rect x="14" y="7" width="2" height="2" fill="#c2410c" />
          <rect x="4" y="12" width="2" height="1" fill="#c2410c" />
          <rect x="18" y="12" width="2" height="1" fill="#c2410c" />
          {/* Bright Emerald Eyes */}
          <rect x="6" y="10" width="4" height="4" fill="#09090b" />
          <rect x="14" y="10" width="4" height="4" fill="#09090b" />
          <rect x="7" y="11" width="2" height="2" fill="#34d399" />
          <rect x="15" y="11" width="2" height="2" fill="#34d399" />
          <rect x="7" y="10" width="1" height="1" fill="#ffffff" />
          <rect x="15" y="10" width="1" height="1" fill="#ffffff" />
          {/* Cute Muzzle & Grin */}
          <rect x="9" y="14" width="6" height="3" fill="#fff7ed" />
          <rect x="11" y="14" width="2" height="1" fill="#fb7185" />
          <rect x="10" y="16" width="4" height="1" fill="#7c2d12" />
          {/* Crimson Adventurer Bandana */}
          <rect x="5" y="19" width="14" height="4" fill="#09090b" />
          <rect x="6" y="19" width="12" height="3" fill="#dc2626" />
          <rect x="10" y="20" width="4" height="2" fill="#fef08a" />
        </svg>
      );

    // 2. MÈO ĐEN — Mystic Midnight Witch Cat with Glowing Golden Eyes & Crescent Moon Charm
    case 'cat-black':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`${className} pixel-art-crisp`}>
          {/* Tall Pointed Ears */}
          <rect x="3" y="1" width="5" height="7" fill="#020617" />
          <rect x="16" y="1" width="5" height="7" fill="#020617" />
          <rect x="4" y="2" width="3" height="5" fill="#1e293b" />
          <rect x="17" y="2" width="3" height="5" fill="#1e293b" />
          <rect x="5" y="4" width="2" height="3" fill="#7e22ce" />
          <rect x="17" y="4" width="2" height="3" fill="#7e22ce" />
          {/* Sleek Midnight Head */}
          <rect x="3" y="6" width="18" height="13" fill="#020617" />
          <rect x="4" y="7" width="16" height="11" fill="#18181b" />
          <rect x="5" y="8" width="14" height="9" fill="#27272a" />
          {/* Forehead Gold Crescent Moon */}
          <rect x="11" y="7" width="3" height="1" fill="#fef08a" />
          <rect x="10" y="8" width="2" height="2" fill="#facc15" />
          <rect x="11" y="10" width="3" height="1" fill="#fef08a" />
          {/* Piercing Luminous Amber Slit Eyes */}
          <rect x="5" y="11" width="5" height="4" fill="#facc15" />
          <rect x="14" y="11" width="5" height="4" fill="#facc15" />
          <rect x="6" y="12" width="3" height="2" fill="#fef08a" />
          <rect x="15" y="12" width="3" height="2" fill="#fef08a" />
          <rect x="7" y="11" width="1" height="4" fill="#09090b" />
          <rect x="16" y="11" width="1" height="4" fill="#09090b" />
          {/* Tiny Pink Nose & Whiskers */}
          <rect x="11" y="15" width="2" height="1" fill="#f472b6" />
          <rect x="2" y="14" width="2" height="1" fill="#94a3b8" />
          <rect x="20" y="14" width="2" height="1" fill="#94a3b8" />
          {/* Velvet Violet Collar + Gold Bell */}
          <rect x="5" y="19" width="14" height="4" fill="#020617" />
          <rect x="6" y="19" width="12" height="3" fill="#6b21a8" />
          <rect x="10" y="19" width="4" height="3" fill="#facc15" />
          <rect x="11" y="20" width="2" height="1" fill="#ffffff" />
        </svg>
      );

    // 3. MÈO CƯỜI — Joyful Golden Cream Tavern Cat with ^_^ Happy Eyes & Big Laugh
    case 'cat-grin':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`${className} pixel-art-crisp`}>
          {/* Ears */}
          <rect x="3" y="2" width="5" height="6" fill="#09090b" />
          <rect x="16" y="2" width="5" height="6" fill="#09090b" />
          <rect x="4" y="3" width="3" height="4" fill="#eab308" />
          <rect x="17" y="3" width="3" height="4" fill="#eab308" />
          <rect x="5" y="4" width="2" height="3" fill="#fecaca" />
          <rect x="17" y="4" width="2" height="3" fill="#fecaca" />
          {/* Round Cheerful Head */}
          <rect x="2" y="6" width="20" height="14" fill="#09090b" />
          <rect x="3" y="7" width="18" height="12" fill="#facc15" />
          <rect x="4" y="8" width="16" height="10" fill="#fef08a" />
          {/* Happy Curved ^_^ Eyes */}
          <rect x="6" y="10" width="3" height="1" fill="#18181b" />
          <rect x="5" y="11" width="1" height="2" fill="#18181b" />
          <rect x="9" y="11" width="1" height="2" fill="#18181b" />
          <rect x="15" y="10" width="3" height="1" fill="#18181b" />
          <rect x="14" y="11" width="1" height="2" fill="#18181b" />
          <rect x="18" y="11" width="1" height="2" fill="#18181b" />
          {/* Rosy Cheeks */}
          <rect x="4" y="13" width="3" height="2" fill="#fb7185" />
          <rect x="17" y="13" width="3" height="2" fill="#fb7185" />
          {/* Huge Open Laughing Mouth */}
          <rect x="8" y="14" width="8" height="4" fill="#7f1d1d" />
          <rect x="9" y="14" width="6" height="1" fill="#ffffff" />
          <rect x="10" y="16" width="4" height="2" fill="#fb7185" />
          {/* Emerald Bowtie */}
          <rect x="7" y="20" width="10" height="3" fill="#09090b" />
          <rect x="8" y="20" width="3" height="2" fill="#10b981" />
          <rect x="13" y="20" width="3" height="2" fill="#10b981" />
          <rect x="11" y="20" width="2" height="2" fill="#34d399" />
        </svg>
      );

    // 4. MÈO MÊ — Fluffy White Aristocrat Persian Cat with Sparkling Heart Eyes & Tiara Bow
    case 'cat-heart':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`${className} pixel-art-crisp`}>
          {/* Little Golden Crown Bow */}
          <rect x="9" y="1" width="6" height="4" fill="#09090b" />
          <rect x="10" y="2" width="4" height="2" fill="#f43f5e" />
          <rect x="11" y="1" width="2" height="2" fill="#fef08a" />
          {/* Fluffy Ears */}
          <rect x="3" y="3" width="5" height="5" fill="#09090b" />
          <rect x="16" y="3" width="5" height="5" fill="#09090b" />
          <rect x="4" y="4" width="3" height="3" fill="#fce7f3" />
          <rect x="17" y="4" width="3" height="3" fill="#fce7f3" />
          <rect x="5" y="5" width="2" height="2" fill="#f472b6" />
          <rect x="17" y="5" width="2" height="2" fill="#f472b6" />
          {/* Fluffy White Persian Head */}
          <rect x="2" y="7" width="20" height="13" fill="#09090b" />
          <rect x="3" y="8" width="18" height="11" fill="#fdf2f8" />
          <rect x="4" y="8" width="16" height="10" fill="#ffffff" />
          {/* Glowing Ruby Heart Eyes */}
          <rect x="5" y="10" width="2" height="2" fill="#e11d48" />
          <rect x="8" y="10" width="2" height="2" fill="#e11d48" />
          <rect x="5" y="11" width="5" height="2" fill="#f43f5e" />
          <rect x="6" y="13" width="3" height="1" fill="#e11d48" />
          <rect x="7" y="14" width="1" height="1" fill="#be123c" />
          <rect x="6" y="10" width="1" height="1" fill="#ffffff" />

          <rect x="14" y="10" width="2" height="2" fill="#e11d48" />
          <rect x="17" y="10" width="2" height="2" fill="#e11d48" />
          <rect x="14" y="11" width="5" height="2" fill="#f43f5e" />
          <rect x="15" y="13" width="3" height="1" fill="#e11d48" />
          <rect x="16" y="14" width="1" height="1" fill="#be123c" />
          <rect x="15" y="10" width="1" height="1" fill="#ffffff" />
          {/* Pink Blush & Sweet Smile */}
          <rect x="4" y="15" width="2" height="1" fill="#f9a8d4" />
          <rect x="18" y="15" width="2" height="1" fill="#f9a8d4" />
          <rect x="11" y="15" width="2" height="1" fill="#fb7185" />
          <rect x="10" y="16" width="4" height="1" fill="#be185d" />
          {/* Pearl Necklace */}
          <rect x="6" y="20" width="12" height="3" fill="#09090b" />
          <rect x="7" y="20" width="2" height="2" fill="#fbcfe8" />
          <rect x="10" y="20" width="2" height="2" fill="#ffffff" />
          <rect x="13" y="20" width="2" height="2" fill="#fbcfe8" />
          <rect x="15" y="20" width="2" height="2" fill="#ffffff" />
        </svg>
      );

    // 5. MÈO GIAN — Sly Aristocratic Violet Trickster Cat with Monocle & Smirk
    case 'cat-smirk':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`${className} pixel-art-crisp`}>
          {/* Sleek Ears */}
          <rect x="3" y="2" width="5" height="6" fill="#09090b" />
          <rect x="16" y="2" width="5" height="6" fill="#09090b" />
          <rect x="4" y="3" width="3" height="4" fill="#6d28d9" />
          <rect x="17" y="3" width="3" height="4" fill="#6d28d9" />
          <rect x="5" y="4" width="2" height="2" fill="#c4b5fd" />
          <rect x="17" y="4" width="2" height="2" fill="#c4b5fd" />
          {/* Head */}
          <rect x="3" y="6" width="18" height="13" fill="#09090b" />
          <rect x="4" y="7" width="16" height="11" fill="#7c3aed" />
          <rect x="5" y="8" width="14" height="9" fill="#8b5cf6" />
          {/* Raised Sly Eyebrows */}
          <rect x="5" y="9" width="5" height="2" fill="#2e1065" />
          <rect x="14" y="8" width="5" height="2" fill="#2e1065" />
          {/* Left Half-Lidded Scheming Eye */}
          <rect x="6" y="11" width="4" height="3" fill="#fef08a" />
          <rect x="8" y="11" width="2" height="3" fill="#09090b" />
          {/* Right Golden Monocle Eye + Hanging Chain */}
          <rect x="13" y="10" width="6" height="5" fill="#facc15" />
          <rect x="14" y="11" width="4" height="3" fill="#bae6fd" />
          <rect x="16" y="11" width="2" height="3" fill="#09090b" />
          <rect x="18" y="15" width="1" height="5" fill="#facc15" />
          {/* Crooked Confident Smirk */}
          <rect x="11" y="14" width="2" height="1" fill="#ddd6fe" />
          <rect x="9" y="16" width="5" height="1" fill="#1e1b4b" />
          <rect x="14" y="15" width="2" height="1" fill="#ffffff" />
          {/* High Aristocrat Collar */}
          <rect x="4" y="19" width="16" height="4" fill="#09090b" />
          <rect x="5" y="19" width="14" height="3" fill="#3b0764" />
          <rect x="10" y="19" width="4" height="3" fill="#e9d5ff" />
        </svg>
      );

    // 6. MÈO HOẢNG — Wide-Eyed Panicked Exploding-Kittens Tuxedo Cat Screaming!
    case 'cat-scream':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`${className} pixel-art-crisp`}>
          {/* Spiky Shocked Hair Tufts & Ears */}
          <rect x="2" y="2" width="5" height="6" fill="#09090b" />
          <rect x="17" y="2" width="5" height="6" fill="#09090b" />
          <rect x="10" y="1" width="4" height="4" fill="#09090b" />
          <rect x="3" y="3" width="3" height="4" fill="#475569" />
          <rect x="18" y="3" width="3" height="4" fill="#475569" />
          <rect x="11" y="2" width="2" height="2" fill="#f8fafc" />
          {/* Head */}
          <rect x="3" y="5" width="18" height="15" fill="#09090b" />
          <rect x="4" y="6" width="16" height="13" fill="#334155" />
          <rect x="6" y="12" width="12" height="7" fill="#f8fafc" />
          {/* Giant Shocked Bug-Eyes */}
          <rect x="4" y="7" width="6" height="6" fill="#ffffff" />
          <rect x="14" y="7" width="6" height="6" fill="#ffffff" />
          <rect x="6" y="9" width="2" height="2" fill="#09090b" />
          <rect x="16" y="9" width="2" height="2" fill="#09090b" />
          {/* Sweat Drop */}
          <rect x="20" y="7" width="2" height="3" fill="#38bdf8" />
          <rect x="20" y="6" width="1" height="1" fill="#bae6fd" />
          {/* Giant Screaming "O" Mouth */}
          <rect x="9" y="14" width="6" height="5" fill="#09090b" />
          <rect x="10" y="15" width="4" height="3" fill="#dc2626" />
          <rect x="11" y="16" width="2" height="2" fill="#fb7185" />
          {/* Panicked Paws on Cheeks */}
          <rect x="2" y="16" width="4" height="5" fill="#09090b" />
          <rect x="3" y="17" width="2" height="3" fill="#ffffff" />
          <rect x="18" y="16" width="4" height="5" fill="#09090b" />
          <rect x="19" y="17" width="2" height="3" fill="#ffffff" />
        </svg>
      );

    // 7. MÈO HÔN — Charming Silver-Blue Sailor Cat Winking with Floating Pink Heart
    case 'cat-kiss':
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`${className} pixel-art-crisp`}>
          {/* Little White Sailor Cap */}
          <rect x="7" y="1" width="10" height="5" fill="#09090b" />
          <rect x="8" y="2" width="8" height="3" fill="#ffffff" />
          <rect x="8" y="4" width="8" height="1" fill="#0284c7" />
          {/* Ears */}
          <rect x="3" y="3" width="4" height="5" fill="#09090b" />
          <rect x="17" y="3" width="4" height="5" fill="#09090b" />
          <rect x="4" y="4" width="2" height="3" fill="#67e8f9" />
          <rect x="18" y="4" width="2" height="3" fill="#67e8f9" />
          {/* Head */}
          <rect x="3" y="6" width="18" height="13" fill="#09090b" />
          <rect x="4" y="7" width="16" height="11" fill="#22d3ee" />
          <rect x="5" y="8" width="14" height="9" fill="#a5f3fc" />
          {/* Left Sparkling Eye + Right Charming Wink */}
          <rect x="6" y="10" width="4" height="4" fill="#0f172a" />
          <rect x="7" y="10" width="1" height="1" fill="#ffffff" />
          <rect x="14" y="11" width="4" height="1" fill="#0f172a" />
          <rect x="17" y="12" width="1" height="1" fill="#0f172a" />
          {/* Rosy Cheeks & Kissy "3" Mouth */}
          <rect x="4" y="14" width="3" height="2" fill="#f472b6" />
          <rect x="17" y="14" width="3" height="2" fill="#f472b6" />
          <rect x="11" y="14" width="3" height="1" fill="#be185d" />
          <rect x="12" y="15" width="2" height="1" fill="#be185d" />
          <rect x="11" y="16" width="3" height="1" fill="#be185d" />
          {/* Floating Kiss Heart */}
          <rect x="19" y="13" width="2" height="2" fill="#f43f5e" />
          <rect x="21" y="13" width="2" height="2" fill="#f43f5e" />
          <rect x="20" y="15" width="2" height="1" fill="#fb7185" />
          {/* Sailor Collar */}
          <rect x="5" y="19" width="14" height="4" fill="#09090b" />
          <rect x="6" y="19" width="12" height="3" fill="#0369a1" />
          <rect x="9" y="20" width="6" height="1" fill="#ffffff" />
        </svg>
      );

    // 8. MÈO NINJA — Stealthy Emerald Shinobi Cat with Hood, Crimson Headband & Sharp Eyes
    case 'cat-ninja':
    default:
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={`${className} pixel-art-crisp`}>
          {/* Fluttering Crimson Headband Tails */}
          <rect x="20" y="7" width="3" height="2" fill="#ef4444" />
          <rect x="21" y="9" width="3" height="2" fill="#dc2626" />
          {/* Hooded Ninja Cat Ears */}
          <rect x="3" y="2" width="5" height="6" fill="#020617" />
          <rect x="16" y="2" width="5" height="6" fill="#020617" />
          <rect x="4" y="3" width="3" height="4" fill="#0f172a" />
          <rect x="17" y="3" width="3" height="4" fill="#0f172a" />
          {/* Dark Shinobi Hood */}
          <rect x="3" y="6" width="18" height="14" fill="#020617" />
          <rect x="4" y="7" width="16" height="12" fill="#1e293b" />
          {/* Crimson & Metal Headband Plate */}
          <rect x="4" y="7" width="16" height="3" fill="#dc2626" />
          <rect x="8" y="7" width="8" height="3" fill="#cbd5e1" />
          <rect x="10" y="8" width="4" height="1" fill="#0f172a" />
          {/* Exposed Mask Eye Slit with Fierce Glowing Emerald Eyes */}
          <rect x="5" y="11" width="14" height="4" fill="#fed7aa" />
          <rect x="6" y="12" width="4" height="2" fill="#09090b" />
          <rect x="14" y="12" width="4" height="2" fill="#09090b" />
          <rect x="7" y="12" width="2" height="2" fill="#34d399" />
          <rect x="15" y="12" width="2" height="2" fill="#34d399" />
          <rect x="8" y="12" width="1" height="1" fill="#ffffff" />
          <rect x="16" y="12" width="1" height="1" fill="#ffffff" />
          {/* Lower Dark Cloth Mask & Scarf */}
          <rect x="5" y="15" width="14" height="4" fill="#0f172a" />
          <rect x="7" y="16" width="10" height="1" fill="#334155" />
          <rect x="5" y="19" width="14" height="4" fill="#020617" />
          <rect x="6" y="20" width="12" height="2" fill="#059669" />
          <rect x="10" y="20" width="4" height="2" fill="#34d399" />
        </svg>
      );
  }
});
