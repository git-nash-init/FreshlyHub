import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LOYALTY_POINTS_PER_INR, MIN_LOYALTY_CONVERT_POINTS } from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { Icon } from '../components/Icon';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

export const WalletRewardsPage: React.FC = () => {
  const { state, store, formatPrice, t } = useFreshlyStore();
  const location = useLocation();
  const [txFilter, setTxFilter] = useState<'all' | 'credit' | 'debit'>('all');
  const [topupAmount, setTopupAmount] = useState(1000);
  const [convertPts, setConvertPts] = useState(100);
  const [copiedCode, setCopiedCode] = useState(false);

  const filteredTx = state.walletTransactions.filter((tx) =>
    txFilter === 'all' ? true : tx.type === txFilter
  );

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(state.referralStats.referralCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  };

  return (
    <AppShell>
      <div className="fh-container-narrow" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <h1 className="fh-section-title" style={{ fontSize: 26 }}>
          {location.pathname.startsWith('/referral')
            ? t.wallet.referralTitle
            : location.pathname.startsWith('/rewards')
              ? t.wallet.loyaltyTitle
              : t.wallet.title}
        </h1>

        {/* Forest Wallet Balance Card */}
        <div className="fh-wallet-hero">
          <div>
            <span style={{ fontSize: 12.5, opacity: 0.85 }}>{t.wallet.availableBalance}</span>
            <div className="fh-mono" style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.1, marginTop: 4 }}>
              {formatPrice(state.walletBalance)}
            </div>
            <p style={{ margin: '8px 0 0', fontSize: 12.5, opacity: 0.88 }}>{t.wallet.bonusNote}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 230 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {[500, 1000, 2000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setTopupAmount(amt)}
                  className="fh-btn fh-btn-sm"
                  style={{
                    flex: 1,
                    background: topupAmount === amt ? '#F7F6F0' : 'rgba(247,246,240,0.14)',
                    color: topupAmount === amt ? '#0B4631' : '#F7F6F0',
                  }}
                >
                  ₹{amt}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="fh-btn fh-btn-vermilion"
              onClick={() => store.addWalletFund(topupAmount)}
            >
              Add ₹{topupAmount} {topupAmount >= 1000 ? `(+₹${Math.round(topupAmount * 0.05)} bonus)` : ''}
            </button>
          </div>
        </div>

        {/* Loyalty Points + Referral Row */}
        <div className="fh-grid-2">
          <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="fh-display" style={{ margin: 0, fontSize: 18 }}>{t.wallet.loyaltyTitle}</h2>
              <span className="fh-chip fh-chip-forest fh-mono">{state.loyaltyPoints} pts</span>
            </div>
            <div className="fh-progress-track" style={{ background: 'var(--fh-surface-sunken)', height: 8 }}>
              <div className="fh-progress-fill" style={{ width: `${Math.min(100, (state.loyaltyPoints / 500) * 100)}%` }} />
            </div>
            <span style={{ fontSize: 12, color: 'var(--fh-ink-muted)' }}>{t.wallet.convertRate}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="number"
                min={MIN_LOYALTY_CONVERT_POINTS}
                step={50}
                className="fh-input fh-mono"
                value={convertPts}
                onChange={(e) => setConvertPts(Number(e.target.value))}
              />
              <button
                type="button"
                className="fh-btn fh-btn-primary"
                onClick={() => store.convertLoyaltyToWallet(convertPts)}
              >
                Convert (= ₹{Math.floor(convertPts / LOYALTY_POINTS_PER_INR)})
              </button>
            </div>
          </div>

          <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="fh-display" style={{ margin: 0, fontSize: 18 }}>{t.wallet.referralTitle}</h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--fh-ink-secondary)' }}>
              Share your code. Friends get ₹{state.referralStats.friendDiscountInr} off, and you earn ₹{state.referralStats.bonusPerInviteInr} when they complete their first basket.
            </p>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <code className="fh-input fh-mono" style={{ fontWeight: 700, textAlign: 'center' }}>
                {state.referralStats.referralCode}
              </code>
              <button type="button" className="fh-btn fh-btn-primary" onClick={handleCopyCode}>
                <Icon name={copiedCode ? 'check' : 'copy'} size={15} />
                {copiedCode ? t.wallet.codeCopied : t.wallet.copyCode}
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontFamily: 'var(--fh-font-mono)', color: 'var(--fh-ink-muted)' }}>
              <span>Invited: {state.referralStats.totalInvited}</span>
              <span>Earned: ₹{state.referralStats.totalEarnedInr}</span>
            </div>
          </div>
        </div>

        {/* Ledger */}
        <div className="fh-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <h2 className="fh-display" style={{ margin: 0, fontSize: 18 }}>{t.wallet.recentLedger}</h2>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['all', 'credit', 'debit'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`fh-chip-btn ${txFilter === f ? 'active' : ''}`}
                  style={{ height: 30, textTransform: 'capitalize' }}
                  onClick={() => setTxFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="fh-table-wrap">
            <table className="fh-table">
              <thead>
                <tr><th>Activity</th><th>Reference</th><th>Amount</th><th>Balance</th></tr>
              </thead>
              <tbody>
                {filteredTx.map((tx) => (
                  <tr key={tx.id}>
                    <td>
                      <strong>{tx.title}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--fh-ink-muted)' }}>{tx.description}</div>
                    </td>
                    <td className="fh-mono" style={{ fontSize: 12 }}>{tx.referenceId}</td>
                    <td className="fh-mono" style={{ fontWeight: 700, color: tx.type === 'credit' ? 'var(--fh-leaf)' : 'var(--fh-danger)' }}>
                      {tx.type === 'credit' ? '+' : '-'}{formatPrice(tx.amount)}
                    </td>
                    <td className="fh-mono">{formatPrice(tx.balanceAfter)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
