import React, { useEffect, useState } from 'react';
import { Sparkles, X, Star, Compass, BookOpen, Flame, Feather, Clock, Bookmark } from 'lucide-react';
import { GachaPullResult, GachaRarity } from '../types/study';
import { getGachaItemById, getRarityMeta, RELIC_3STAR_DUST } from '../data/gachaData';
import { audioEngine } from '../utils/audioEngine';

interface WishRevealModalProps {
  results: GachaPullResult[];
  highestRarity: GachaRarity;
  soundEffectsEnabled: boolean;
  onClose: () => void;
  onSelectCompanion?: (itemId: string) => void;
}

export function renderRelicIcon(id: string, className = 'w-8 h-8') {
  if (id.includes('compass') || id.includes('sextant')) return <Compass className={className} />;
  if (id.includes('grimoire') || id.includes('scroll')) return <BookOpen className={className} />;
  if (id.includes('lantern')) return <Flame className={className} />;
  if (id.includes('chronometer')) return <Clock className={className} />;
  if (id.includes('bookmark')) return <Bookmark className={className} />;
  return <Feather className={className} />;
}

export const WishRevealModal: React.FC<WishRevealModalProps> = ({
  results,
  highestRarity,
  soundEffectsEnabled,
  onClose,
  onSelectCompanion,
}) => {
  const [phase, setPhase] = useState<'meteor' | 'cards'>('meteor');
  const [revealedCount, setRevealedCount] = useState<number>(results.length === 1 ? 1 : 0);

  const meta = getRarityMeta(highestRarity);
  const isSingle = results.length === 1;

  useEffect(() => {
    audioEngine.playWishMeteor(soundEffectsEnabled, highestRarity);
    const t = window.setTimeout(() => {
      setPhase('cards');
      audioEngine.playWishReveal(soundEffectsEnabled, highestRarity);
      if (!isSingle) {
        setRevealedCount(1);
      }
    }, 900);
    return () => window.clearTimeout(t);
  }, [highestRarity, isSingle, soundEffectsEnabled]);

  useEffect(() => {
    if (phase !== 'cards' || isSingle || revealedCount >= results.length) return;
    const t = window.setTimeout(() => {
      setRevealedCount((prev) => Math.min(results.length, prev + 1));
    }, 115);
    return () => window.clearTimeout(t);
  }, [phase, isSingle, revealedCount, results.length]);

  const handleSkip = () => {
    setPhase('cards');
    setRevealedCount(results.length);
  };

  const singleResult = isSingle ? results[0] : null;
  const singleItem = singleResult ? getGachaItemById(singleResult.itemId) : null;

  const renderOutcomeLabel = (r: GachaPullResult) => {
    if (r.fiftyFiftyOutcome === 'won') {
      return <span className="text-amber-300 font-semibold">Победа 50/50</span>;
    }
    if (r.fiftyFiftyOutcome === 'lost') {
      return <span className="text-rose-300 font-semibold">Проигрыш 50/50 · 100% гарант!</span>;
    }
    if (r.fiftyFiftyOutcome === 'guaranteed') {
      return <span className="text-emerald-300 font-semibold">100% гарант</span>;
    }
    return null;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Результат молитвы"
    >
      {/* Top Skip / Close Control */}
      <div className="fixed top-5 right-5 z-20 flex items-center gap-2">
        {(phase === 'meteor' || revealedCount < results.length) && (
          <button
            type="button"
            onClick={handleSkip}
            className="px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-800/90 text-slate-200 hover:bg-slate-700 border border-slate-700 transition-colors"
          >
            Пропустить
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть окно молитвы"
          className="p-2 rounded-lg bg-slate-800/90 text-slate-200 hover:bg-slate-700 border border-slate-700 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Phase 1: Dramatic Meteor Streak */}
      {phase === 'meteor' && (
        <div
          className="relative w-full max-w-4xl h-[70vh] flex flex-col items-center justify-center overflow-hidden cursor-pointer"
          onClick={handleSkip}
        >
          {/* Ambient radial glow matching highest rarity */}
          <div
            className="absolute w-96 h-96 rounded-full blur-3xl opacity-50"
            style={{ backgroundColor: meta.color }}
          />
          {/* Diagonal shooting star streak */}
          <div
            className="w-[460px] h-2 rounded-full animate-wish-meteor rotate-[32deg] shadow-2xl"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${meta.color} 45%, #FFFFFF 100%)`,
              boxShadow: `0 0 42px 12px ${meta.glowColor}`,
            }}
          />
          <p className="mt-10 text-sm font-display font-medium text-slate-300 tracking-wide">
            {highestRarity === 5
              ? 'Золотое сияние — выпала легенда!'
              : highestRarity === 4
                ? 'Фиолетовая искра — 4★ в этом прыжке'
                : 'Звёздная пыль спускается...'}
          </p>
        </div>
      )}

      {/* Phase 2: Single Dramatic Card Reveal */}
      {phase === 'cards' && isSingle && singleResult && singleItem && (
        <div className="w-full max-w-md animate-wish-card">
          <div
            className={`relative rounded-2xl overflow-hidden border-2 bg-slate-900 ${meta.borderClass} shadow-2xl`}
            style={{ boxShadow: `0 24px 64px ${meta.glowColor}` }}
          >
            {singleItem.image ? (
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <img
                  src={singleItem.image}
                  alt={singleItem.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-6 space-y-2">
                  <div className="flex items-center gap-1" style={{ color: meta.color }}>
                    {Array.from({ length: singleItem.rarity }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-2xl font-bold text-white">
                      {singleItem.name}
                    </h2>
                    <span className="text-xs font-mono text-slate-300">
                      {singleResult.isNew
                        ? 'Новый'
                        : `С${singleResult.constellationLevel}`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    {singleItem.title}
                    {singleItem.element ? ` · ${singleItem.element}` : ''}
                  </p>
                  {renderOutcomeLabel(singleResult) && (
                    <div className="text-xs pt-1">{renderOutcomeLabel(singleResult)}</div>
                  )}
                  <p className="text-xs text-slate-300 leading-relaxed pt-1">
                    {singleItem.description}
                  </p>
                  {singleResult.starDustAwarded && singleResult.starDustAwarded > 0 && (
                    <p className="text-xs font-mono font-semibold text-teal-300 pt-1">
                      Копия после С6: +{singleResult.starDustAwarded} Звёздной пыли
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-8 text-center space-y-4">
                <div
                  className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center border bg-slate-950"
                  style={{ borderColor: meta.color, color: meta.color }}
                >
                  {renderRelicIcon(singleItem.id, 'w-10 h-10')}
                </div>
                <div className="flex items-center justify-center gap-1" style={{ color: meta.color }}>
                  {Array.from({ length: singleItem.rarity }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-white">{singleItem.name}</h2>
                  <p className="text-xs text-slate-400 mt-1">{singleItem.title}</p>
                </div>
                <p className="text-xs text-slate-300">{singleItem.description}</p>
                {singleItem.type === 'relic' && singleItem.rarity === 4 && singleItem.relicEffect && (
                  <div className="rounded-lg bg-slate-950/90 border border-violet-500/40 px-3.5 py-2.5 text-left space-y-1">
                    <div className="text-xs font-semibold text-violet-300">
                      {singleItem.relicEffect.shortHint}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Снаряжение: можно надеть на активного спутника в коллекции (бонус входит в общий потолок 20%).
                    </div>
                  </div>
                )}
                {singleItem.type === 'relic' && singleItem.rarity === 3 && (
                  <p className="text-xs font-mono font-semibold text-teal-300">
                    +{singleResult.starDustAwarded ?? RELIC_3STAR_DUST} Звёздной пыли
                  </p>
                )}
                {singleResult.refundSparks > 0 && (
                  <p className="text-xs font-mono text-amber-300/90">
                    Кэшбэк звёздного блеска: +{singleResult.refundSparks} Искр
                  </p>
                )}
              </div>
            )}

            <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
              {singleItem.type === 'character' && onSelectCompanion && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectCompanion(singleItem.id);
                    onClose();
                  }}
                  className="flex-1 px-4 py-2.5 rounded-lg text-xs font-medium bg-teal-700 text-white hover:bg-teal-600 transition-colors"
                >
                  Сделать спутником
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-lg text-xs font-medium bg-slate-800 text-white hover:bg-slate-700 transition-colors"
              >
                Отлично
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Phase 2: 10-Pull Grid Reveal */}
      {phase === 'cards' && !isSingle && (
        <div className="w-full max-w-5xl space-y-5 py-12">
          <div className="text-center space-y-1">
            <h2 className="font-display text-xl font-bold text-white">
              Итог 10 молитв
            </h2>
            <p className="text-xs text-slate-400">
              {highestRarity === 5
                ? 'В этой десятке выпал персонаж 5★!'
                : 'Нажмите «Забрать», чтобы продолжить учёбу'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {results.map((res, index) => {
              const item = getGachaItemById(res.itemId);
              if (!item || index >= revealedCount) {
                return (
                  <div
                    key={res.id}
                    className="aspect-[3/4] rounded-xl border border-slate-800 bg-slate-900/60"
                  />
                );
              }
              const rMeta = getRarityMeta(item.rarity);

              return (
                <div
                  key={res.id}
                  className={`relative aspect-[3/4] rounded-xl overflow-hidden border ${rMeta.borderClass} bg-slate-900 animate-wish-card flex flex-col justify-end`}
                  style={{
                    boxShadow: item.rarity >= 4 ? `0 8px 28px ${rMeta.glowColor}` : undefined,
                  }}
                >
                  {item.image ? (
                    <>
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover object-top"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                    </>
                  ) : (
                    <div
                      className="absolute inset-0 flex items-center justify-center pb-10"
                      style={{ color: rMeta.color }}
                    >
                      {renderRelicIcon(item.id, 'w-11 h-11 opacity-85')}
                    </div>
                  )}

                  <div className="relative p-3 space-y-1">
                    <div className="flex items-center gap-0.5" style={{ color: rMeta.color }}>
                      {Array.from({ length: item.rarity }).map((_, idx) => (
                        <Star key={idx} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                    <div className="text-xs font-semibold text-white truncate">{item.name}</div>
                    <div className="text-[11px] text-slate-300 truncate">
                      {item.type === 'relic' && item.rarity === 3
                        ? `+${res.starDustAwarded ?? RELIC_3STAR_DUST} пыли · +${res.refundSparks} Искр`
                        : item.type === 'relic' && item.rarity === 4 && item.relicEffect
                          ? `+${item.relicEffect.basePct}% · ${item.relicEffect.label}`
                          : res.starDustAwarded && res.starDustAwarded > 0
                            ? `+${res.starDustAwarded} пыли (после С6)`
                            : res.fiftyFiftyOutcome
                              ? res.fiftyFiftyOutcome === 'won'
                                ? 'Победа 50/50'
                                : res.fiftyFiftyOutcome === 'lost'
                                  ? 'Проигрыш 50/50'
                                  : '100% гарант'
                              : res.isNew
                                ? 'Новое'
                                : item.type === 'character'
                                  ? `Созв. ${res.constellationLevel}`
                                  : `+${res.refundSparks} Искр`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium bg-teal-700 text-white hover:bg-teal-600 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Забрать награды</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
