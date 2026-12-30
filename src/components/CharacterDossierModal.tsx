import React, { useEffect } from 'react';
import {
  ArrowUpCircle,
  BookOpen,
  Check,
  Gem,
  Heart,
  Lock,
  Star,
  X,
} from 'lucide-react';
import { GachaItem, GachaState } from '../types/study';
import {
  FRIENDSHIP_LEVEL_MINUTES,
  MAX_CHARACTER_LEVEL,
  MAX_TOTAL_BONUS_PCT,
  OVERFLOW_DUST_4STAR,
  OVERFLOW_DUST_5STAR,
  formatBonusPct,
  getC6FrameClass,
  getCharacterLevel,
  getCompanionBonusBreakdown,
  getConstellationLevel,
  getEquippedRelic,
  getFriendshipInfo,
  getLevelUpDustCost,
  getRarityMeta,
} from '../data/gachaData';
import { renderRelicIcon } from './WishRevealModal';

interface CharacterDossierModalProps {
  char: GachaItem;
  gacha: GachaState;
  acquisitionDetail: string;
  onClose: () => void;
  onSelectCompanion: (itemId: string) => void;
  onLevelUpCharacter: (itemId: string) => void;
  onEquipRelic: (relicId: string | null) => void;
  onOpenRelicsFilter: () => void;
}

export const CharacterDossierModal: React.FC<CharacterDossierModalProps> = ({
  char,
  gacha,
  acquisitionDetail,
  onClose,
  onSelectCompanion,
  onLevelUpCharacter,
  onEquipRelic,
  onOpenRelicsFilter,
}) => {
  const starDust = gacha.starDust || 0;
  const owned = (gacha.ownedCounts[char.id] || 0) > 0;
  const constellation = getConstellationLevel(gacha, char.id);
  const charLevel = getCharacterLevel(gacha, char.id);
  const levelCost = getLevelUpDustCost(charLevel);
  const breakdown = getCompanionBonusBreakdown(char, constellation, charLevel);
  const c6Frame = owned ? getC6FrameClass(char, constellation) : '';
  const friendship = getFriendshipInfo(gacha.friendshipSeconds?.[char.id] || 0);
  const isCompanion = gacha.activeCompanionId === char.id;
  const rarityMeta = getRarityMeta(char.rarity);
  const equippedRelic = getEquippedRelic(gacha);
  const nextConstellationSkill = owned
    ? char.constellations?.find((s) => s.tier === constellation + 1)
    : char.constellations?.[0];
  const unlockedConstellationQuotes = owned
    ? (char.constellations || []).filter(
        (s) => s.tier <= constellation && s.kind === 'quote' && s.quote
      )
    : [];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-950/80 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="character-dossier-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] sm:max-h-[88vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-slate-900 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <h3
              id="character-dossier-title"
              className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 truncate"
            >
              {char.name}
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate hidden sm:inline">
              · {char.title}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-teal-700 dark:text-teal-300">
              <Gem className="w-3.5 h-3.5 shrink-0" />
              <span>{starDust}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть карточку персонажа"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Top Overview: Portrait + Stats + Controls */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-4 flex items-start gap-4 md:flex-col md:items-stretch">
              <div
                className={`w-24 sm:w-28 md:w-full aspect-[3/4] rounded-xl overflow-hidden border-2 shrink-0 bg-slate-900 ${
                  owned
                    ? `${rarityMeta.borderClass} ${c6Frame}`
                    : 'border-slate-300 dark:border-slate-700 grayscale-[70%] opacity-80'
                }`}
              >
                {char.image && (
                  <img
                    src={char.image}
                    alt={char.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-2 md:space-y-2.5">
                <div
                  className="flex items-center gap-0.5 flex-wrap"
                  style={{ color: rarityMeta.color }}
                >
                  {Array.from({ length: char.rarity }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                  ))}
                  {owned && (
                    <span className="ml-1.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                      С{constellation} · Ур.{charLevel}/{MAX_CHARACTER_LEVEL}
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {char.title}
                  {char.element ? ` · ${char.element}` : ''}
                  {owned && constellation >= 6 && (
                    <span className="ml-1.5 text-amber-600 dark:text-amber-300 font-medium">
                      · Рамка С6
                    </span>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {char.description}
                </p>

                {owned ? (
                  <button
                    type="button"
                    onClick={() => onSelectCompanion(char.id)}
                    disabled={isCompanion}
                    className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      isCompanion
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                        : 'bg-teal-700 text-white hover:bg-teal-600'
                    }`}
                  >
                    {isCompanion && <Check className="w-3.5 h-3.5 shrink-0" />}
                    <span>{isCompanion ? 'Активный спутник' : 'Поставить на экран'}</span>
                  </button>
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 p-2.5 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                    {acquisitionDetail}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Bonus, Level-Up, Relic, Friendship */}
            <div className="md:col-span-8 space-y-4">
              {/* Passive Bonus Card */}
              {char.bonus && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
                      Бонус: +{formatBonusPct(breakdown.totalPct)} Искр
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Общий потолок с реликвией: {MAX_TOTAL_BONUS_PCT}%
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    База С{constellation}: +{formatBonusPct(breakdown.basePct)}
                    {breakdown.c3c5Pct > 0 && ` · С3/С5: +${breakdown.c3c5Pct}%`}
                    {breakdown.levelPct > 0 &&
                      ` · Ур.${charLevel}: +${formatBonusPct(breakdown.levelPct)}`}
                    {breakdown.c6SkillPct > 0 &&
                      ` · С6: +${formatBonusPct(breakdown.c6SkillPct)}`}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {char.bonus.shortHint} Действуют умения только активного спутника.
                  </p>

                  {/* Level-up control */}
                  {owned && (
                    <div className="pt-1 flex flex-wrap items-center gap-2">
                      {charLevel < MAX_CHARACTER_LEVEL ? (
                        <button
                          type="button"
                          disabled={starDust < levelCost}
                          onClick={() => onLevelUpCharacter(char.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
                        >
                          <ArrowUpCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Повысить ур. {charLevel}→{charLevel + 1} ({levelCost} пыли, +0,3%)
                          </span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-300">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>Максимальный уровень 10 (+2,7%)</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Equipped 4★ Relic Strip */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                {isCompanion ? (
                  equippedRelic && equippedRelic.item.relicEffect ? (
                    <>
                      <div className="inline-flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-900 text-violet-300 border border-slate-700 shrink-0">
                          {renderRelicIcon(equippedRelic.item.id, 'w-4 h-4')}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-violet-700 dark:text-violet-300 truncate">
                            {equippedRelic.item.name} · +{formatBonusPct(equippedRelic.bonusPct)}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {equippedRelic.item.relicEffect.label}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={onOpenRelicsFilter}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
                        >
                          Сменить
                        </button>
                        <button
                          type="button"
                          onClick={() => onEquipRelic(null)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
                        >
                          Снять
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Реликвия 4★ не надета на активного спутника.
                      </span>
                      <button
                        type="button"
                        onClick={onOpenRelicsFilter}
                        className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-slate-200 text-slate-900 hover:bg-teal-700 hover:text-white dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-teal-700 transition-colors whitespace-nowrap"
                      >
                        Выбрать реликвию
                      </button>
                    </>
                  )
                ) : (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Реликвия 4★ действует только когда персонаж выбран активным спутником.
                  </span>
                )}
              </div>

              {/* Friendship Level Bar */}
              {owned && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                      <Heart className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>Дружба ур. {friendship.level} / 5</span>
                    </span>
                    <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                      {friendship.isMax
                        ? `${friendship.minutes} мин`
                        : `${friendship.minutes}/${friendship.nextLevelMin} мин`}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-rose-500 transition-all duration-300"
                      style={{ width: `${friendship.progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Constellations С1–С6 */}
              {char.constellations && char.constellations.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      Созвездия С1–С6
                    </span>
                    {nextConstellationSkill ? (
                      <span className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                        {owned
                          ? `Следующее (С${nextConstellationSkill.tier}): ${nextConstellationSkill.title}`
                          : 'Открываются дубликатами после С0'}
                      </span>
                    ) : (
                      <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                        Все открыты (+{char.rarity === 5 ? OVERFLOW_DUST_5STAR : OVERFLOW_DUST_4STAR} пыли за копию)
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {char.constellations.map((skill) => {
                      const isUnlocked = owned && constellation >= skill.tier;
                      const isNext = owned && constellation + 1 === skill.tier;
                      return (
                        <div
                          key={skill.tier}
                          className={`p-2.5 rounded-lg border text-xs space-y-0.5 ${
                            isUnlocked
                              ? 'bg-white dark:bg-slate-950/70 border-teal-500/60 text-slate-800 dark:text-slate-100'
                              : isNext
                                ? 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-400/70 text-slate-800 dark:text-slate-100'
                                : 'bg-slate-100/70 dark:bg-slate-900/40 border-dashed border-slate-300 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-bold text-[11px] inline-flex items-center gap-1.5">
                              {isUnlocked ? (
                                <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                              ) : (
                                <Lock className="w-3 h-3 shrink-0 opacity-70" />
                              )}
                              <span>
                                С{skill.tier} · {skill.title}
                              </span>
                            </span>
                            {isNext && (
                              <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                                Далее
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] leading-snug opacity-90">{skill.description}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quotes & Lore */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-2">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Реплики (открываются за дружбу)
              </div>
              <div className="space-y-2">
                {(char.quotes || []).map((quote, idx) => {
                  const reqLevel = idx + 1;
                  const unlocked = owned && friendship.level >= reqLevel;
                  return (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-lg border ${
                        unlocked
                          ? 'bg-slate-50/70 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                          : 'bg-slate-100/70 dark:bg-slate-900/40 border-dashed border-slate-300 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {unlocked ? (
                        <p className="leading-relaxed">{quote}</p>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <Lock className="w-3 h-3 shrink-0" />
                          <span>
                            Дружба ур. {reqLevel} ({FRIENDSHIP_LEVEL_MINUTES[reqLevel - 1]} мин)
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
                {unlockedConstellationQuotes.map((s) => (
                  <div
                    key={`c-quote-${s.tier}`}
                    className="p-2.5 rounded-lg border border-amber-300/60 dark:border-amber-500/40 bg-amber-50/60 dark:bg-amber-950/25 text-slate-800 dark:text-slate-100"
                  >
                    <div className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 mb-0.5">
                      Реплика С{s.tier}
                    </div>
                    <p className="leading-relaxed">{s.quote}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                <span>История персонажа</span>
              </div>
              <div className="space-y-2">
                {(char.lore || []).map((entry, idx) => {
                  const unlocked = owned && friendship.level >= entry.unlockLevel;
                  return (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-lg border ${
                        unlocked
                          ? 'bg-slate-50/70 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                          : 'bg-slate-100/70 dark:bg-slate-900/40 border-dashed border-slate-300 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {unlocked ? (
                        <div className="space-y-1">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {entry.title}
                          </div>
                          <p className="leading-relaxed text-[11px] text-slate-600 dark:text-slate-300">
                            {entry.text}
                          </p>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <Lock className="w-3 h-3 shrink-0" />
                          <span>
                            «{entry.title}» — ур. {entry.unlockLevel} (
                            {FRIENDSHIP_LEVEL_MINUTES[entry.unlockLevel - 1]} мин)
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
