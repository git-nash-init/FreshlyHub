import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { BLOG_POSTS, FAQ_ITEMS, sanitizeText, validateEmail } from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { FieldError } from '../components/StateViews';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

export const InboxSupportPage: React.FC = () => {
  const { state, store, t } = useFreshlyStore();
  const location = useLocation();
  const path = location.pathname;

  const [activeThreadId, setActiveThreadId] = useState(state.chatThreads[0]?.id ?? '');
  const [msgText, setMsgText] = useState('');

  const [tSubject, setTSubject] = useState('');
  const [tCategory, setTCategory] = useState<'delivery' | 'quality' | 'payment' | 'refund' | 'account' | 'other'>('delivery');
  const [tPriority, setTPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [tDesc, setTDesc] = useState('');
  const [tError, setTError] = useState<string | null>(null);

  const [openFaq, setOpenFaq] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSent, setContactSent] = useState(false);

  if (path.startsWith('/notifications')) {
    return (
      <AppShell>
        <div className="fh-container-narrow" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h1 className="fh-section-title" style={{ fontSize: 26 }}>Notifications</h1>
            <button type="button" className="fh-btn fh-btn-sm fh-btn-outline" onClick={() => store.markAllNotificationsRead()}>
              Mark All Read
            </button>
          </div>
          {state.notifications.map((ntf) => (
            <button
              key={ntf.id}
              type="button"
              onClick={() => store.markNotificationRead(ntf.id)}
              className="fh-panel"
              style={{
                textAlign: 'left',
                display: 'flex',
                justifyContent: 'space-between',
                gap: 12,
                background: ntf.read ? 'var(--fh-surface)' : 'var(--fh-forest-soft)',
                borderColor: ntf.read ? 'var(--fh-border)' : 'var(--fh-forest-border)',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="fh-chip" style={{ fontSize: 10, textTransform: 'uppercase' }}>{ntf.kind}</span>
                  <strong>{ntf.title}</strong>
                </div>
                <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--fh-ink-secondary)' }}>{ntf.body}</p>
              </div>
              <span className="fh-mono" style={{ fontSize: 11, color: 'var(--fh-ink-muted)', whiteSpace: 'nowrap' }}>{ntf.createdAt}</span>
            </button>
          ))}
        </div>
      </AppShell>
    );
  }

  if (path.startsWith('/blog')) {
    return (
      <AppShell>
        <div>
          <h1 className="fh-section-title" style={{ fontSize: 26 }}>Fresh Harvest Journal</h1>
          <p className="fh-section-sub">Kitchen notes, seasonal guides, and sourcing stories from Assam hubs.</p>
        </div>
        <div className="fh-grid-2">
          {BLOG_POSTS.map((post) => (
            <article key={post.id} className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ aspectRatio: '16 / 9', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--fh-border)' }}>
                <SafeImage
                  src={post.imageUrl}
                  alt={post.title}
                  fallbackColor={post.fallbackColor}
                  fallbackLabel={post.category}
                  liteMode={state.liteMode}
                />
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="fh-chip fh-chip-forest" style={{ fontSize: 10.5 }}>{post.category}</span>
                <span className="fh-mono" style={{ fontSize: 11, color: 'var(--fh-ink-muted)' }}>{post.readMinutes} min read</span>
              </div>
              <h2 className="fh-display" style={{ margin: 0, fontSize: 20 }}>{post.title}</h2>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--fh-ink-secondary)' }}>{post.excerpt}</p>
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--fh-ink-muted)' }}>{post.bodyParagraphs[0]}</p>
            </article>
          ))}
        </div>
      </AppShell>
    );
  }

  const activeThread = state.chatThreads.find((th) => th.id === activeThreadId) ?? state.chatThreads[0];

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !msgText.trim()) return;
    store.sendChatMessage(activeThread.id, sanitizeText(msgText, 400));
    setMsgText('');
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (tSubject.trim().length < 5 || tDesc.trim().length < 10) {
      setTError('Provide a short subject (5+ chars) and clear description (10+ chars).');
      return;
    }
    setTError(null);
    store.createSupportTicket({
      subject: tSubject,
      category: tCategory,
      priority: tPriority,
      description: tDesc,
    });
    setTSubject('');
    setTDesc('');
  };

  return (
    <AppShell>
      <h1 className="fh-section-title" style={{ fontSize: 26 }}>
        {path.startsWith('/inbox') ? 'Vendor & Rider Inbox' : t.support.title}
      </h1>

      {/* Live Chat Threads */}
      <div className="fh-grid-2">
        <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="fh-display" style={{ margin: 0, fontSize: 17 }}>Active Conversations</h2>
          {state.chatThreads.map((th) => (
            <button
              key={th.id}
              type="button"
              onClick={() => {
                setActiveThreadId(th.id);
                store.markThreadRead(th.id);
              }}
              className="fh-panel"
              style={{
                padding: 12,
                textAlign: 'left',
                borderColor: th.id === activeThread?.id ? 'var(--fh-forest)' : 'var(--fh-border)',
                background: th.id === activeThread?.id ? 'var(--fh-forest-soft)' : 'var(--fh-surface-raised)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{th.peerName}</strong>
                {th.unreadCount > 0 && <span className="fh-chip fh-chip-vermilion">{th.unreadCount} new</span>}
              </div>
              <div style={{ fontSize: 12, color: 'var(--fh-ink-muted)' }}>{th.peerSubtitle}</div>
            </button>
          ))}
        </div>

        {activeThread && (
          <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ borderBottom: '1px solid var(--fh-border)', paddingBottom: 8 }}>
              <strong>{activeThread.peerName}</strong>
              <span style={{ marginLeft: 8, fontSize: 11.5, color: activeThread.online ? 'var(--fh-leaf)' : 'var(--fh-ink-muted)' }}>
                {activeThread.online ? 'Online now' : 'Away'}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 240, overflowY: 'auto' }}>
              {activeThread.messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '82%',
                    padding: '8px 12px',
                    borderRadius: 10,
                    background: m.sender === 'user' ? 'var(--fh-forest)' : 'var(--fh-surface-sunken)',
                    color: m.sender === 'user' ? 'var(--fh-ink-on-dark)' : 'var(--fh-ink)',
                    fontSize: 13,
                  }}
                >
                  <div>{m.text}</div>
                  <div style={{ fontSize: 10, opacity: 0.72, marginTop: 2 }}>{m.sentAt}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['Please ring once', 'Share live ETA', 'Pack extra ice'].map((q) => (
                <button key={q} type="button" className="fh-chip" onClick={() => setMsgText(q)}>
                  {q}
                </button>
              ))}
            </div>
            <form onSubmit={handleSendChat} style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="fh-input"
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder={t.support.typeMessage}
              />
              <button type="submit" className="fh-btn fh-btn-primary">{t.support.send}</button>
            </form>
          </div>
        )}
      </div>

      {/* Tickets & FAQ */}
      <div className="fh-grid-2">
        <form onSubmit={handleCreateTicket} className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="fh-display" style={{ margin: 0, fontSize: 18 }}>{t.support.newTicket}</h2>
          <input type="text" className="fh-input" placeholder="Subject" value={tSubject} onChange={(e) => setTSubject(e.target.value)} />
          <div className="fh-grid-2">
            <select className="fh-select" value={tCategory} onChange={(e) => setTCategory(e.target.value as typeof tCategory)}>
              <option value="delivery">Delivery</option>
              <option value="quality">Freshness / Quality</option>
              <option value="payment">Payment</option>
              <option value="refund">Refund</option>
              <option value="account">Account</option>
            </select>
            <select className="fh-select" value={tPriority} onChange={(e) => setTPriority(e.target.value as typeof tPriority)}>
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>
          <textarea className="fh-textarea" rows={3} placeholder="Explain the issue..." value={tDesc} onChange={(e) => setTDesc(e.target.value)} />
          <FieldError message={tError} />
          <button type="submit" className="fh-btn fh-btn-primary">{t.support.submitTicket}</button>

          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {state.supportTickets.map((tk) => (
              <div key={tk.id} className="fh-panel-sunken" style={{ fontSize: 12.5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                  <span>{tk.subject}</span>
                  <span className="fh-mono">{tk.ticketNumber}</span>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--fh-ink-muted)', marginTop: 2 }}>
                  Status: {tk.status} : Priority: {tk.priority}
                </div>
              </div>
            ))}
          </div>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="fh-panel">
            <h2 className="fh-display" style={{ margin: '0 0 10px', fontSize: 18 }}>Frequently Asked Questions</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {FAQ_ITEMS.map((faq) => (
                <div key={faq.id} style={{ border: '1px solid var(--fh-border)', borderRadius: 10 }}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                    style={{ width: '100%', padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 600, fontSize: 13, textAlign: 'left' }}
                  >
                    <span>{faq.question}</span>
                    <Icon name={openFaq === faq.id ? 'chevron-up' : 'chevron-down'} size={14} />
                  </button>
                  {openFaq === faq.id && (
                    <div style={{ padding: '0 12px 10px', fontSize: 12.5, color: 'var(--fh-ink-secondary)' }}>
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <form
            className="fh-panel"
            onSubmit={(e) => {
              e.preventDefault();
              if (!validateEmail(contactEmail).valid || contactMsg.trim().length < 5) return;
              setContactSent(true);
              setContactEmail('');
              setContactMsg('');
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
          >
            <h2 className="fh-display" style={{ margin: 0, fontSize: 17 }}>Contact FreshlyHub Desk</h2>
            <input type="email" className="fh-input" placeholder="Your email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
            <input type="text" className="fh-input" placeholder="Quick note" value={contactMsg} onChange={(e) => setContactMsg(e.target.value)} />
            <button type="submit" className="fh-btn fh-btn-soft">Send Note</button>
            {contactSent && <span style={{ fontSize: 12, color: 'var(--fh-leaf)' }}>Received. Our Guwahati team replies within 2 hours.</span>}
          </form>
        </div>
      </div>
    </AppShell>
  );
};
