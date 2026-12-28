import React, { useState } from 'react';
import { Download, MonitorDown, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      {isInstallable ? (
        <button
          type="button"
          onClick={install}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-teal-700 text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Установить на рабочий стол</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          <MonitorDown className="w-3.5 h-3.5 shrink-0 text-teal-700 dark:text-teal-400" />
          <span>На рабочий стол</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div
            className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="pwa-guide-title"
                  className="font-display text-base font-semibold text-slate-900 dark:text-slate-50"
                >
                  {isIOS ? 'Установить на iPhone / iPad' : 'Закрепить «Импульс» на рабочем столе'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Приложение откроется в отдельном окне без рамок браузера и будет работать даже
                  офлайн.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Закрыть инструкцию"
                className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
                <li>Нажмите кнопку «Поделиться» на нижней панели Safari.</li>
                <li>Выберите пункт «На экран “Домой”».</li>
                <li>Подтвердите — на экране появится иконка «Импульс».</li>
              </ol>
            ) : (
              <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <div className="space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    Chrome и Edge (Windows / macOS / Linux)
                  </div>
                  <p>
                    Откройте приложение в отдельной вкладке браузера (не внутри окна предпросмотра).
                    В правой части адресной строки появится иконка установки — нажмите «Установить».
                    Либо через меню браузера: «Сохранить и поделиться» → «Установить Импульс».
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    Safari на macOS
                  </div>
                  <p>
                    В верхнем меню выберите «Файл» → «Добавить в Dock», и приложение закрепится как
                    обычная программа.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full px-4 py-2.5 rounded-lg text-xs font-medium bg-teal-700 text-white hover:bg-teal-800 transition-colors"
            >
              Понятно
            </button>
          </div>
        </div>
      )}
    </>
  );
};
