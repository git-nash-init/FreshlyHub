import React, { useState } from 'react';
import { HUB_STORES, validatePincode } from '@freshlyhub/shared';
import { useFreshlyStore } from '../hooks/useFreshlyStore';
import { Icon } from './Icon';
import { FieldError } from './StateViews';

interface HubLocationModalProps {
  open: boolean;
  onClose: () => void;
}

export const HubLocationModal: React.FC<HubLocationModalProps> = ({ open, onClose }) => {
  const { state, store } = useFreshlyStore();
  const [pincode, setPincode] = useState(state.activePincode);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ serviceable: boolean; note: string; etaMins: number } | null>(null);

  if (!open) return null;

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = validatePincode(pincode);
    if (!valid.valid) {
      setError(valid.error ?? 'Enter a valid 6-digit pincode.');
      setResult(null);
      return;
    }
    setError(null);
    const res = store.setActivePincode(pincode);
    setResult(res);
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      store.setUiStateOverride('permission-denied');
      onClose();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => {
        const res = store.setActivePincode('781003');
        setPincode('781003');
        setResult(res);
      },
      () => {
        store.setUiStateOverride('permission-denied');
        onClose();
      },
      { timeout: 3500 }
    );
  };

  return (
    <div className="fh-modal-backdrop" role="dialog" aria-modal="true" aria-label="Select delivery hub">
      <div className="fh-modal">
        <div className="fh-modal-head">
          <div>
            <h3 className="fh-modal-title">Choose your delivery hub</h3>
            <p style={{ margin: '3px 0 0', fontSize: 12.5, color: 'var(--fh-ink-muted)' }}>
              Test serviceable pincode <strong className="fh-mono">781001</strong> or <strong className="fh-mono">781003</strong>, or unserviceable <strong className="fh-mono">999999</strong>.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close modal">
            <Icon name="close" size={18} />
          </button>
        </div>

        <form onSubmit={handleCheck} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pincode}
              onChange={(e) => {
                setPincode(e.target.value.replace(/\D/g, ''));
                if (error) setError(null);
              }}
              placeholder="Enter 6-digit pincode"
              className={`fh-input fh-mono ${error ? 'invalid' : ''}`}
            />
            <button type="submit" className="fh-btn fh-btn-primary">
              Check ETA
            </button>
          </div>
          <FieldError message={error} />
          {result && (
            <div
              className="fh-chip"
              style={{
                alignSelf: 'flex-start',
                background: result.serviceable ? 'var(--fh-success-bg)' : 'var(--fh-warning-bg)',
                color: result.serviceable ? 'var(--fh-success)' : 'var(--fh-warning)',
                borderColor: result.serviceable ? 'var(--fh-success-border)' : 'var(--fh-warning-border)',
                whiteSpace: 'normal',
              }}
            >
              <Icon name={result.serviceable ? 'check' : 'warning'} size={13} />
              <span>{result.note}</span>
            </div>
          )}
        </form>

        <button
          type="button"
          className="fh-btn fh-btn-soft fh-btn-block"
          style={{ marginBottom: 16 }}
          onClick={handleDetectGps}
        >
          <Icon name="gps" size={16} />
          Detect my location with GPS
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 10 }}>
          {HUB_STORES.map((hub) => {
            const active = hub.id === state.activeHubId;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => {
                  store.setActiveHub(hub.id);
                  onClose();
                }}
                className="fh-panel"
                style={{
                  padding: 12,
                  textAlign: 'left',
                  borderColor: active ? 'var(--fh-forest)' : 'var(--fh-border)',
                  background: active ? 'var(--fh-forest-soft)' : 'var(--fh-surface-raised)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontFamily: 'var(--fh-font-display)', fontWeight: 700, fontSize: 13.5 }}>
                    {hub.name}
                  </span>
                  <span className={`fh-chip ${hub.isOpen ? 'fh-chip-forest' : 'fh-chip-danger'}`} style={{ fontSize: 10, padding: '2px 6px' }}>
                    {hub.isOpen ? 'OPEN' : 'CLOSED'}
                  </span>
                </div>
                <span style={{ fontSize: 11.5, color: 'var(--fh-ink-muted)' }}>
                  {hub.area}, {hub.pincode}
                </span>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontFamily: 'var(--fh-font-mono)' }}>
                  <span style={{ color: 'var(--fh-forest)', fontWeight: 700 }}>{hub.etaMins} min ETA</span>
                  <span>{hub.distanceKm.toFixed(1)} km</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
