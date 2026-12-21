import React, { useState } from 'react';
import { AdminCatalogPage } from './pages/AdminCatalogPage';
import { AvatarStudioEditorPage } from './pages/AvatarStudioEditorPage';
import { BattlePassPage } from './pages/BattlePassPage';

/**
 * ==========================================================================================
 * CHROME GLOBAL DE LA PLATAFORMA · estética gamesUDONE
 * ==========================================================================================
 * Barra superior fija + conmutador de vistas. Los tokens táctiles viven en
 * `src/styles/platform.css`; las vistas (editor, admin) conservan su propio
 * fondo y llenan el `h-full` del contenedor, así que el chrome puede ser
 * oscuro sin dejar huecos.
 */
export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'admin' | 'editor' | 'battlepass'>('editor');

  const viewBtnCls = (active: boolean) =>
    `px-5 py-1.5 rounded-full text-xs font-bold transition-all ${
      active
        ? 'bg-gradient-to-b from-[var(--primary-top)] to-[var(--primary-bot)] text-white shadow-[var(--bevel-btn-primary)]'
        : 'text-[var(--text-soft)] hover:text-[var(--text-main)] font-semibold'
    }`;

  return (
    <div className="platform-skin h-screen max-h-screen overflow-hidden bg-[var(--bg-grad-bot)] text-[var(--text-main)] flex flex-col select-none">
      {/* Barra de Navegación Global de la Plataforma */}
      <nav className="bg-[var(--panel-base)] text-[var(--text-main)] px-6 py-3 flex justify-between items-center border-b-[3px] border-[var(--panel-border-outer)] shrink-0 z-30">
        {/* Logo de Avatar Studio 2D */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-[14px_3px_14px_3px] bg-[var(--accent-gold)] border-[3px] border-[var(--primary-shadow)] flex flex-col items-center justify-center relative shadow-[var(--bevel-btn-primary)]">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="w-1 h-1 rounded-full bg-[var(--bg-grad-bot)]" />
              <span className="w-1 h-1 rounded-full bg-[var(--bg-grad-bot)]" />
            </div>
            <div className="w-2.5 h-0.5 bg-[var(--bg-grad-bot)] rounded-full" />
          </div>
          <span className="text-lg tracking-tight text-[var(--text-main)]">
            Avatar Studio 2D
          </span>
        </div>

        {/* Switch de Vistas Principales (Cápsula Central) */}
        <div className="flex bg-[var(--panel-inset-bg)] p-1 rounded-full border border-[var(--panel-border-soft)]">
          <button onClick={() => setCurrentView('editor')} className={viewBtnCls(currentView === 'editor')}>
            Mi avatar
          </button>
          <button onClick={() => setCurrentView('battlepass')} className={viewBtnCls(currentView === 'battlepass')}>
            Pase de batalla
          </button>
          <button onClick={() => setCurrentView('admin')} className={viewBtnCls(currentView === 'admin')}>
            Administración
          </button>
        </div>
      </nav>

      {/* Vista Activa */}
      <main className="flex-1 min-h-0 overflow-hidden bg-[var(--bg-grad-bot)]">
        {currentView === 'editor' ? (
          <AvatarStudioEditorPage onNavigateToAdmin={() => setCurrentView('admin')} />
        ) : currentView === 'battlepass' ? (
          <BattlePassPage />
        ) : (
          <AdminCatalogPage
            onNavigateToEditor={() => setCurrentView('editor')}
            onNavigateToBattlePass={() => setCurrentView('battlepass')}
          />
        )}
      </main>
    </div>
  );
};
