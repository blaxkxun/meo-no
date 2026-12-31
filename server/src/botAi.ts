import crypto from 'node:crypto';
import {
  CAT_CARD_TYPES,
  canPlayerPlayCounter,
  canPlayerPlayNope,
  type CardInstance,
  type CardType,
} from '@meo-no/shared';
import type { MeoNoRoom } from './gameEngine';

function pickRandom<T>(arr: T[]): T | undefined {
  if (arr.length === 0) return undefined;
  return arr[crypto.randomInt(0, arr.length)];
}

/**
 * Executes a single smart AI step if a bot needs to act in the room.
 * Returns true if an action was taken.
 */
export function runBotStep(room: MeoNoRoom): boolean {
  if (room.status !== 'PLAYING') return false;

  // 1. Handle active interaction prompts belonging to a bot (or AFK human under bot takeover)
  if (room.interaction) {
    const inter = room.interaction;
    const bot = room.getPlayer(inter.playerId);
    if (!bot || !room.isBotControlled(bot) || !bot.alive) return false;

    // BOMB_DEFUSE for bots is handled by the exact 2s timer inside MeoNoRoom
    if (inter.type === 'BOMB_DEFUSE') {
      return false;
    }

    if (inter.type === 'FAVOR_GIVE') {
      const unlocked = bot.hand.filter((c) => !c.locked);
      // Prefer giving cat cards or low-priority expansion cards over Defuse/Nope
      const sorted = [...unlocked].sort((a, b) => cardKeepValue(a.type) - cardKeepValue(b.type));
      if (sorted[0]) {
        room.favorGive(bot.playerId, sorted[0].id);
        return true;
      }
      return false;
    }

    if (inter.type === 'DEFUSE_INSERT') {
      // Place bomb near top/middle to surprise opponents
      const maxPos = Math.min(inter.deckSize, 5);
      const pos = maxPos > 0 ? crypto.randomInt(0, maxPos + 1) : 0;
      room.defuseInsert(bot.playerId, pos);
      return true;
    }

    if (inter.type === 'ALTER_FUTURE') {
      // Put safe cards first (if bot has 1 turn), bombs after safe cards so opponent hits them!
      const bombs = inter.cards.filter((c) => c.type === 'EXPLODING_KITTEN');
      const safes = inter.cards.filter((c) => c.type !== 'EXPLODING_KITTEN');
      let ordered: CardInstance[];
      if (room.turnsRemaining === 1 && safes.length > 0) {
        // Draw 1 safe card, put bombs immediately after
        ordered = [safes[0], ...bombs, ...safes.slice(1)];
      } else {
        ordered = [...safes, ...bombs];
      }
      room.alterFutureConfirm(
        bot.playerId,
        ordered.map((c) => c.id)
      );
      return true;
    }

    if (inter.type === 'DRAW_RANDOM') {
      const pos = inter.deckSize > 1 ? crypto.randomInt(0, inter.deckSize) : 0;
      room.drawRandomPick(bot.playerId, pos);
      return true;
    }

    if (inter.type === 'BARGAIN_PICK') {
      // Always slip a drawn Exploding Kitten back into the deck first!
      const bomb = bot.hand.find((c) => c.type === 'EXPLODING_KITTEN');
      if (bomb) {
        room.bargainPick(bot.playerId, bomb.id);
        return true;
      }
      const sorted = [...bot.hand].sort((a, b) => cardKeepValue(a.type) - cardKeepValue(b.type));
      if (sorted[0]) {
        room.bargainPick(bot.playerId, sorted[0].id);
        return true;
      }
      return false;
    }

    if (inter.type === 'BARGAIN_INSERT') {
      const isBomb = inter.chosenCard?.type === 'EXPLODING_KITTEN';
      if (isBomb) {
        // Trap upcoming opponents by putting the bomb near the top
        const maxPos = Math.min(inter.deckSize, 3);
        const pos = maxPos > 0 ? crypto.randomInt(0, maxPos + 1) : 0;
        room.bargainInsert(bot.playerId, pos);
      } else {
        // Bury weak card deeper in the deck
        const mid = Math.floor(inter.deckSize / 2);
        const pos = inter.deckSize > mid ? crypto.randomInt(mid, inter.deckSize + 1) : inter.deckSize;
        room.bargainInsert(bot.playerId, pos);
      }
      return true;
    }

    if (inter.type === 'DISCARD_PICK') {
      const sorted = [...inter.discardCards].sort(
        (a, b) => cardKeepValue(b.type) - cardKeepValue(a.type)
      );
      if (sorted[0]) {
        room.discardPick(bot.playerId, sorted[0].id);
        return true;
      }
      return false;
    }
  }

  // 2. Handle 5-second reaction window decisions for bots (COUNTER & NOPE)
  if (room.pendingAction) {
    const pending = room.pendingAction;
    for (const bot of room.getLivingPlayers()) {
      if (!room.isBotControlled(bot)) continue;
      if (pending.passedPlayerIds.includes(bot.playerId)) continue;

      // Priority 1: React with COUNTER within 5s when attacked!
      const hasCounter = bot.hand.some((c) => c.type === 'COUNTER' && !c.locked);
      if (hasCounter && canPlayerPlayCounter(pending, bot.playerId)) {
        if (Math.random() < 0.85) {
          room.playCounter(bot.playerId);
          return true;
        }
      }

      if (!canPlayerPlayNope(pending, bot.playerId)) {
        room.passNope(bot.playerId);
        continue;
      }
      const hasNope = bot.hand.some((c) => c.type === 'NOPE' && !c.locked);
      if (!hasNope) {
        room.passNope(bot.playerId);
        continue;
      }

      const isTargetedAtMe = pending.targetId === bot.playerId;
      const isOdd = pending.nopeCount % 2 === 1;
      const isMyActionBlocked = isOdd && pending.actorId === bot.playerId;
      const dangerousTypes: CardType[] = ['ATTACK', 'COUNTER', 'ANNOY_2', 'ANNOY_1', 'FAVOR', 'STEAL'];
      const shouldNope =
        (isMyActionBlocked && Math.random() < 0.5) ||
        (!isOdd &&
          pending.actorId !== bot.playerId &&
          ((isTargetedAtMe && Math.random() < 0.55) ||
            (dangerousTypes.includes(pending.effectiveType) && Math.random() < 0.2)));

      if (shouldNope) {
        room.playNope(bot.playerId);
      } else {
        room.passNope(bot.playerId);
      }
      return true;
    }
    return false;
  }

  // 3. Normal turn decision for current bot
  const bot = room.getPlayer(room.currentTurnPlayerId);
  if (!bot || !room.isBotControlled(bot) || !bot.alive) return false;

  const known = room.botKnownTopCards.get(bot.playerId) ?? [];
  const topIsBomb = known[0] === 'EXPLODING_KITTEN';
  const hasDefuse = bot.hand.some((c) => c.type === 'DEFUSE' && !c.locked);
  const opponents = room.getLivingPlayers().filter((p) => p.playerId !== bot.playerId);

  const findUnlocked = (type: CardType) => bot.hand.find((c) => c.type === type && !c.locked);

  // If bot knows top card is a bomb, avoid drawing it — or exploit BARGAIN to steal card #2 & bury the bomb!
  if (topIsBomb) {
    const bargain = findUnlocked('BARGAIN');
    if (bargain && room.deck.length >= 2) {
      room.playCards(bot.playerId, { cardIds: [bargain.id] });
      return true;
    }
    const alter = findUnlocked('ALTER_FUTURE');
    if (alter) {
      room.playCards(bot.playerId, { cardIds: [alter.id] });
      return true;
    }
    const attack = findUnlocked('ATTACK');
    if (attack) {
      room.playCards(bot.playerId, { cardIds: [attack.id] });
      return true;
    }
    const drawBottom = findUnlocked('DRAW_BOTTOM');
    if (drawBottom && room.deck.length > 1) {
      room.playCards(bot.playerId, { cardIds: [drawBottom.id] });
      return true;
    }
    const skip = findUnlocked('REVERSE') ?? findUnlocked('SKIP');
    if (skip) {
      room.playCards(bot.playerId, { cardIds: [skip.id] });
      return true;
    }
    const shuffle = findUnlocked('SHUFFLE');
    if (shuffle) {
      room.playCards(bot.playerId, { cardIds: [shuffle.id] });
      return true;
    }
    const drawRand = findUnlocked('DRAW_RANDOM');
    if (drawRand && room.deck.length > 1) {
      room.playCards(bot.playerId, { cardIds: [drawRand.id] });
      return true;
    }
  }

  // Otherwise, occasionally play useful cards before drawing
  if (known.length === 0 && Math.random() < 0.45) {
    const seeCard =
      findUnlocked('SEE_FUTURE') ?? findUnlocked('SHORT_FUTURE') ?? findUnlocked('ALTER_FUTURE');
    if (seeCard) {
      room.playCards(bot.playerId, { cardIds: [seeCard.id] });
      return true;
    }
  }

  // Play SUPER_CAT (Siêu Mèo Thường) eagerly when opponents hold cards
  if (Math.random() < 0.65 && opponents.some((o) => o.hand.length > 0)) {
    const superCat = findUnlocked('SUPER_CAT');
    if (superCat) {
      room.playCards(bot.playerId, { cardIds: [superCat.id] });
      return true;
    }
  }

  // Play ANNOY 2 / ANNOY 1 on opponents with unlocked cards
  if (Math.random() < 0.35) {
    const annoyTargets = opponents.filter((o) => o.hand.some((c) => !c.locked));
    const annoyCard = findUnlocked('ANNOY_2') ?? findUnlocked('ANNOY_1');
    if (annoyCard && annoyTargets.length > 0) {
      const target = pickRandom(annoyTargets)!;
      room.playCards(bot.playerId, { cardIds: [annoyCard.id], targetId: target.playerId });
      return true;
    }
  }

  // Play combo 2 cat cards to steal
  if (Math.random() < 0.4) {
    const stealTargets = opponents.filter((o) => o.hand.length > 0);
    if (stealTargets.length > 0) {
      for (const catType of CAT_CARD_TYPES) {
        const matches = bot.hand.filter((c) => c.type === catType && !c.locked);
        if (matches.length >= 2) {
          const target = pickRandom(stealTargets)!;
          room.playCards(bot.playerId, {
            cardIds: [matches[0].id, matches[1].id],
            targetId: target.playerId,
          });
          return true;
        }
      }
    }
  }

  // Play STEAL (Cướp Bài)
  if (Math.random() < 0.45) {
    const stealTargets = opponents.filter((o) => o.hand.length > 0);
    const stealCard = findUnlocked('STEAL');
    if (stealCard && stealTargets.length > 0) {
      const target = pickRandom(stealTargets)!;
      room.playCards(bot.playerId, { cardIds: [stealCard.id], targetId: target.playerId });
      return true;
    }
  }

  // Play FAVOR
  if (Math.random() < 0.35) {
    const favorTargets = opponents.filter((o) => o.hand.some((c) => !c.locked));
    const favor = findUnlocked('FAVOR');
    if (favor && favorTargets.length > 0) {
      const target = pickRandom(favorTargets)!;
      room.playCards(bot.playerId, { cardIds: [favor.id], targetId: target.playerId });
      return true;
    }
  }

  // Play COPIES if top card is valuable and safe
  const copyType = room.getCopyableTopType();
  if (Math.random() < 0.3 && copyType) {
    const copies = findUnlocked('COPIES');
    if (copies) {
      const needsTarget =
        copyType === 'FAVOR' ||
        copyType === 'STEAL' ||
        copyType === 'ANNOY_1' ||
        copyType === 'ANNOY_2';
      if (needsTarget) {
        const targets = opponents.filter((o) =>
          copyType === 'STEAL' ? o.hand.length > 0 : o.hand.some((c) => !c.locked)
        );
        if (targets.length > 0) {
          room.playCards(bot.playerId, { cardIds: [copies.id], targetId: pickRandom(targets)!.playerId });
          return true;
        }
      } else if (copyType !== 'SELF_ATTACK' && copyType !== 'COUNTER') {
        room.playCards(bot.playerId, { cardIds: [copies.id] });
        return true;
      }
    }
  }

  // Play ATTACK / SKIP occasionally when facing multiple turns or without defuse
  if (room.turnsRemaining >= 2 || (!hasDefuse && Math.random() < 0.45)) {
    const attack = findUnlocked('ATTACK');
    if (attack) {
      room.playCards(bot.playerId, { cardIds: [attack.id] });
      return true;
    }
    const skip = findUnlocked('REVERSE') ?? findUnlocked('SKIP');
    if (skip) {
      room.playCards(bot.playerId, { cardIds: [skip.id] });
      return true;
    }
  }

  // Play SELF_ATTACK rarely for fun only if bot holds a Defuse or Counter
  if (hasDefuse && room.turnsRemaining === 1 && Math.random() < 0.08) {
    const selfAttack = findUnlocked('SELF_ATTACK');
    if (selfAttack) {
      room.playCards(bot.playerId, { cardIds: [selfAttack.id] });
      return true;
    }
  }

  // Otherwise draw a card (or use BARGAIN / DRAW_BOTTOM strategically)
  const bargain = findUnlocked('BARGAIN');
  if (bargain && room.deck.length >= 2 && Math.random() < 0.42) {
    room.playCards(bot.playerId, { cardIds: [bargain.id] });
    return true;
  }

  if (!topIsBomb && room.deck.length > 1 && Math.random() < 0.2) {
    const drawBottom = findUnlocked('DRAW_BOTTOM');
    if (drawBottom) {
      room.playCards(bot.playerId, { cardIds: [drawBottom.id] });
      return true;
    }
  }

  room.drawCard(bot.playerId);
  return true;
}

function cardKeepValue(type: CardType): number {
  switch (type) {
    case 'DEFUSE':
      return 100;
    case 'SUPER_CAT':
      return 82;
    case 'NOPE':
      return 80;
    case 'BARGAIN':
      return 78;
    case 'COUNTER':
      return 70;
    case 'ATTACK':
    case 'ALTER_FUTURE':
      return 65;
    case 'REVERSE':
    case 'SKIP':
    case 'DRAW_BOTTOM':
      return 56;
    case 'SEE_FUTURE':
    case 'ANNOY_2':
    case 'ANNOY_1':
    case 'STEAL':
      return 52;
    case 'COPIES':
    case 'SHORT_FUTURE':
    case 'DRAW_RANDOM':
    case 'SHUFFLE':
    case 'FAVOR':
      return 40;
    case 'SELF_ATTACK':
      return 10;
    default:
      return 20;
  }
}
