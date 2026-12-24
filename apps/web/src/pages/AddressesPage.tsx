import React, { useState } from 'react';
import { type AddressLabel, validatePhone, validatePincode } from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { Icon } from '../components/Icon';
import { FieldError } from '../components/StateViews';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

export const AddressesPage: React.FC = () => {
  const { state, store } = useFreshlyStore();
  const [label, setLabel] = useState<AddressLabel>('home');
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pincode, setPincode] = useState('781003');
  const [isShipping, setIsShipping] = useState(true);
  const [isBilling, setIsBilling] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const pCheck = validatePhone(phone);
    const pinCheck = validatePincode(pincode);
    const nextErr: Record<string, string | null> = {
      recipientName: recipientName.trim().length < 2 ? 'Enter the recipient name.' : null,
      phone: pCheck.error ?? null,
      line1: line1.trim().length < 6 ? 'Enter house number, flat, and street name.' : null,
      pincode: pinCheck.error ?? null,
    };
    setErrors(nextErr);
    if (Object.values(nextErr).some(Boolean)) return;

    store.addAddress({
      label,
      recipientName,
      phone,
      line1,
      landmark,
      city: 'Guwahati',
      state: 'Assam',
      pincode,
      lat: 26.1867,
      lng: 91.7568,
      isDefaultShipping: isShipping,
      isDefaultBilling: isBilling,
    });
    setRecipientName('');
    setPhone('');
    setLine1('');
    setLandmark('');
  };

  return (
    <AppShell>
      <div className="fh-container-narrow" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <h1 className="fh-section-title" style={{ fontSize: 26 }}>Saved Addresses</h1>

        <div className="fh-grid-2">
          {state.addresses.map((addr) => {
            const selected = addr.id === state.selectedAddressId;
            return (
              <div
                key={addr.id}
                className="fh-panel"
                style={{
                  borderColor: selected ? 'var(--fh-forest)' : 'var(--fh-border)',
                  background: selected ? 'var(--fh-forest-soft)' : 'var(--fh-surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="fh-chip fh-chip-forest" style={{ textTransform: 'uppercase', fontSize: 10.5 }}>
                    {addr.label}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {addr.isDefaultShipping && <span className="fh-chip" style={{ fontSize: 10 }}>Shipping</span>}
                    {addr.isDefaultBilling && <span className="fh-chip" style={{ fontSize: 10 }}>Billing</span>}
                  </div>
                </div>
                <strong>{addr.recipientName}</strong>
                <span style={{ fontSize: 13, color: 'var(--fh-ink-secondary)' }}>
                  {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}
                </span>
                <span className="fh-mono" style={{ fontSize: 12, color: 'var(--fh-ink-muted)' }}>
                  {addr.city}, {addr.state} {addr.pincode} : {addr.phone}
                </span>
                <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                  <button
                    type="button"
                    className={`fh-btn fh-btn-sm ${selected ? 'fh-btn-primary' : 'fh-btn-outline'}`}
                    onClick={() => store.selectAddress(addr.id)}
                  >
                    {selected ? 'Selected' : 'Deliver Here'}
                  </button>
                  <button
                    type="button"
                    className="fh-btn fh-btn-sm fh-btn-danger"
                    onClick={() => setConfirmDeleteId(addr.id)}
                  >
                    <Icon name="trash" size={13} />
                    Delete
                  </button>
                </div>
                {confirmDeleteId === addr.id && (
                  <div
                    role="alertdialog"
                    aria-label="Confirm delete address"
                    style={{
                      marginTop: 8,
                      padding: 10,
                      borderRadius: 'var(--fh-radius-sm)',
                      border: '1px solid var(--fh-danger)',
                      background: 'var(--fh-surface-sunken)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ fontSize: 12, color: 'var(--fh-ink)' }}>Delete this saved address?</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="fh-btn fh-btn-sm fh-btn-outline"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="fh-btn fh-btn-sm fh-btn-danger"
                        onClick={() => {
                          store.deleteAddress(addr.id);
                          setConfirmDeleteId(null);
                        }}
                      >
                        Confirm
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSave} className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 className="fh-display" style={{ margin: 0, fontSize: 18 }}>Add New Delivery Address</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['home', 'office', 'others'] as AddressLabel[]).map((lbl) => (
              <button
                key={lbl}
                type="button"
                className={`fh-chip-btn ${label === lbl ? 'active' : ''}`}
                style={{ textTransform: 'capitalize' }}
                onClick={() => setLabel(lbl)}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="fh-grid-2">
            <div className="fh-field">
              <label className="fh-label">Recipient Name</label>
              <input
                type="text"
                className={`fh-input ${errors.recipientName ? 'invalid' : ''}`}
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Full name"
              />
              <FieldError message={errors.recipientName} />
            </div>
            <div className="fh-field">
              <label className="fh-label">Mobile Number</label>
              <input
                type="tel"
                className={`fh-input fh-mono ${errors.phone ? 'invalid' : ''}`}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9864012345"
              />
              <FieldError message={errors.phone} />
            </div>
          </div>

          <div className="fh-field">
            <label className="fh-label">Flat / House No / Street</label>
            <input
              type="text"
              className={`fh-input ${errors.line1 ? 'invalid' : ''}`}
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="Flat 3B, Brahmaputra Residency, GNB Road"
            />
            <FieldError message={errors.line1} />
          </div>

          <div className="fh-grid-2">
            <div className="fh-field">
              <label className="fh-label">Landmark (optional)</label>
              <input
                type="text"
                className="fh-input"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Near Nehru Park"
              />
            </div>
            <div className="fh-field">
              <label className="fh-label">Pincode</label>
              <input
                type="text"
                maxLength={6}
                className={`fh-input fh-mono ${errors.pincode ? 'invalid' : ''}`}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
              />
              <FieldError message={errors.pincode} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 13 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={isShipping} onChange={(e) => setIsShipping(e.target.checked)} />
              Set as default Shipping
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={isBilling} onChange={(e) => setIsBilling(e.target.checked)} />
              Set as default Billing
            </label>
          </div>

          <button type="submit" className="fh-btn fh-btn-primary" style={{ alignSelf: 'flex-start' }}>
            Save Address
          </button>
        </form>
      </div>
    </AppShell>
  );
};
