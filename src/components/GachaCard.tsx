import React from 'react';
import { Sparkles, Star } from 'lucide-react';
import { GachaState } from '../types/study';
import {
  getGachaItemById,
  getRarityMeta,
  WISH_COST,
} from '../data/gachaData';

interface GachaCardProps {
  gacha: GachaState;
  activeFeaturedName: string;
  countdownText: string;
  onWishSingle: () => void;
  onOpenBanner: () => void;
}

export const GachaCard: React.FC<GachaCardProps> = ({
  gacha,
  activeFeaturedName,
  countdownText,
  onWishSingle,
  onOpenBanner,
}) => {
  const companion = getGachaItemById(gacha.activeCompanionId) || getGachaItemById('char-noah')!;
  const meta = getRarityMeta(companion.rarity);
  const ownedCount = gacha.ownedCounts[companion.id] || 1;
  const constellation = companion.type === 'character' ? Math.min(6, Math.max(0, ownedCount - 1)) : 0;

  const canPullOne = gacha.sparks >= WISH_COST;
  const pityPct = Math.min(100, Math.round((gacha.pity5 / 90) * 100));

  return (
    <div className="rounded-xl overflow-hidden bg-slate-900 dark:bg-slate-950 border border-slate-800 text-slate-100">
      {/* Top Row */}
      <div className="flex items-center justify-between px-4 pt-3.5 pb-2 text-xs">
        <span className="font-mono tabular-nums text-amber-300 inline-flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>{gacha.sparks} Искр</span>
        </span>
        <button
          type="button"
          onClick={onOpenBanner}
          className="text-teal-300 hover:text-teal-200 font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          К баннеру
        </button>
      </div>

      {/* Active Companion Showcase */}
      <div className="px-4 pb-3 flex items-center gap-3.5">
        <div
          className={`w-18 h-24 rounded-lg overflow-hidden border ${meta.borderClass} shrink-0 bg-slate-800`}
        >
          {companion.image && (
            <img
              src={companion.image}
              alt={companion.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1" style={{ color: meta.color }}>
              {Array.from({ length: companion.rarity }).map((_, idx) => (
                <Star key={idx} className="w-3 h-3 fill-current" />
              ))}
              {constellation > 0 && (
                <span className="ml-1 font-mono text-[11px] text-slate-300">С{constellation}</span>
              )}
            </div>
            <div className="font-display text-base font-semibold text-white truncate">
              {companion.name}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              Баннер: {activeFeaturedName} · <span className="font-mono tabular-nums">{countdownText}</span>
            </div>
          </div>

          {/* 50/50 Status Line */}
          <div className="text-[11px] text-slate-300">
            {gacha.guaranteed5050 ? (
              <span className="text-emerald-300 font-medium">
                100% гарант ({activeFeaturedName})
              </span>
            ) : (
              <span className="text-amber-300/90">Статус: активен 50/50</span>
            )}
          </div>
        </div>
      </div>

      {/* Pity Counter & Quick Wish */}
      <div className="px-4 pb-3.5 pt-2.5 border-t border-slate-800/80 space-y-2.5">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400">До гаранта 5★</span>
            <span className="font-mono tabular-nums text-slate-200">
              {gacha.pity5} / 90 · 4★: {gacha.pity4}/10
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${pityPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onWishSingle}
            disabled={!canPullOne}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Крутка ×1 ({WISH_COST})</span>
          </button>

          <button
            type="button"
            onClick={onOpenBanner}
            className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            ×10
          </button>
        </div>
      </div>
    </div>
  );
};
