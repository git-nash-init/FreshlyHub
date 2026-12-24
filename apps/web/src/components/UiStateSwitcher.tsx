import React, { useState } from 'react';
import { UI_STATE_LIST, type UiStateMode } from '@freshlyhub/shared';
import { useFreshlyStore } from '../hooks/useFreshlyStore';
import { Icon } from './Icon';

export const UiStateSwitcher: React.FC = () => {
  const { state, store } = useFreshlyStore();
  const [open, setOpen] = useState(false);

  const select = (mode: UiStateMode) => {
    if (mode === 'session-expired') {
      store.simulateSessionExpire({ route: window.location.pathname });
    } else {
      store.setUiStateOverride(mode);
    }
  };

  return (
    <div className="fh-state-switcher">
      {open && (
        <div className="fh-state-drawer" role="region" aria-label="10 UI States Inspector">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <strong className="fh-display" style={{ fontSize: 13.5 }}>10 Mandatory UI States</strong>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close drawer">
              <Icon name="close" size={16} />
            </button>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 11.5, color: 'var(--fh-ink-muted)' }}>
            Preview every state live across the active page.
          </p>
          <div className="fh-state-grid">
            <button
              type="button"
              className={`fh-state-option ${state.uiStateOverride === 'default' ? 'active' : ''}`}
              onClick={() => select('default')}
            >
              0. Default Live
            </button>
            {UI_STATE_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`fh-state-option ${state.uiStateOverride === item.id ? 'active' : ''}`}
                onClick={() => select(item.id)}
              >
                {item.order}. {item.label}
              </button>
            ))}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, fontSize: 11.5, fontWeight: 600, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={state.liteMode}
              onChange={(e) => store.setLiteMode(e.target.checked)}
            />
            Lite Mode (pause photos)
          </label>
        </div>
      )}

      <button
        type="button"
        className="fh-state-fab"
        onClick={() => setOpen((prev) => !prev)}
      >
        <Icon name="filter" size={14} color="var(--fh-forest)" />
        UI States
        {state.uiStateOverride !== 'default' && (
          <span className="fh-chip fh-chip-vermilion" style={{ padding: '1px 6px', fontSize: 10 }}>
            {state.uiStateOverride}
          </span>
        )}
      </button>
    </div>
  );
};
