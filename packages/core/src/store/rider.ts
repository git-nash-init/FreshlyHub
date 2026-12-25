import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEMO_RIDER, KYC_DOCUMENTS, SEED_EARNINGS, SEED_JOB_HISTORY, SEED_JOB_QUEUE, SEED_PAYOUTS } from '../data/seed';
import type { AppNotification, EarningDay, KycDocument, KycStatus, Payout, Rider, RiderJob, RiderJobStage, VehicleType } from '../types';
import { makeId } from '../utils/format';
import { jsonStorage, registerStore } from './storage';

const nowIso = () => new Date().toISOString();
const today = () => new Date().toISOString().slice(0, 10);

export interface RiderBankDetails {
  holderName: string;
  accountNumber: string;
  ifsc: string;
  upiId?: string;
}

export interface RiderApplication {
  name: string;
  city: string;
  zone: string;
  vehicle: VehicleType;
  vehicleNumber: string;
  emergencyContact: string;
}

/** Order of stages in an active delivery. */
export const JOB_FLOW: RiderJobStage[] = ['accepted', 'at_store', 'picked_up', 'at_customer', 'delivered'];
export const OFFER_SECONDS = 30;
export const MIN_PAYOUT = 500;

interface RiderState {
  rider: Rider | null;
  pendingPhone?: string;
  kycStatus: KycStatus;
  application?: RiderApplication;
  documents: KycDocument[];
  bank?: RiderBankDetails;
  isOnline: boolean;
  onlineSince?: string;
  /** Request currently shown to the rider, waiting for accept or decline. */
  offer?: RiderJob;
  activeJob?: RiderJob;
  queueIndex: number;
  history: RiderJob[];
  earnings: EarningDay[];
  /** Earned and not yet paid out. */
  payoutBalance: number;
  cashInHand: number;
  payouts: Payout[];
  notifications: AppNotification[];

  startLogin: (phone: string) => void;
  verifyOtp: (code: string) => { ok: boolean; isNewRider: boolean; error?: string };
  saveApplication: (a: RiderApplication) => void;
  uploadDocument: (id: KycDocument['id'], uri: string) => void;
  saveBank: (b: RiderBankDetails) => void;
  submitKyc: () => void;
  /** Demo helper: the admin would normally approve this. */
  approveKyc: () => void;
  setOnline: (v: boolean) => void;
  offerNext: () => void;
  acceptOffer: () => void;
  declineOffer: (missed?: boolean) => void;
  advanceJob: () => RiderJobStage | undefined;
  /** Checks the customer's delivery code. Returns an error message when wrong. */
  verifyDeliveryOtp: (code: string) => string | undefined;
  completeJob: () => RiderJob | undefined;
  requestPayout: (amount: number) => string | undefined;
  depositCash: (amount: number) => string | undefined;
  markNotificationsRead: () => void;
  updateProfile: (patch: Partial<Pick<Rider, 'name' | 'vehicle' | 'vehicleNumber' | 'zone'>>) => void;
  logout: () => void;
}

const freshDocs = () => KYC_DOCUMENTS.map((d) => ({ ...d }));

const SEED_RIDER_NOTIFICATIONS: AppNotification[] = [
  { id: 'rn-1', kind: 'wallet', title: 'Payout on its way', body: '\u20b94,820 will reach your bank account by tomorrow evening.', at: new Date(Date.now() - 20 * 3600000).toISOString(), read: false },
  { id: 'rn-2', kind: 'offer', title: 'Weekend incentive', body: 'Complete 18 deliveries on Saturday or Sunday and earn \u20b9150 extra.', at: new Date(Date.now() - 44 * 3600000).toISOString(), read: true },
  { id: 'rn-3', kind: 'system', title: 'Carry your rain cover', body: 'Light rain is expected after 5 pm today. Ride carefully.', at: new Date(Date.now() - 70 * 3600000).toISOString(), read: true },
];

export const useRiderStore = registerStore(
  create<RiderState>()(
    persist(
      (set, get) => ({
        rider: null,
        kycStatus: 'not_started',
        documents: freshDocs(),
        isOnline: false,
        queueIndex: 0,
        history: [],
        earnings: [],
        payoutBalance: 0,
        cashInHand: 0,
        payouts: [],
        notifications: [],

        startLogin: (phone) => set({ pendingPhone: phone.replace(/\D/g, '').slice(-10) }),
        verifyOtp: (code) => {
          const phone = get().pendingPhone;
          if (!phone) return { ok: false, isNewRider: false, error: 'Enter your mobile number first.' };
          if (!/^\d{4}$/.test(code)) return { ok: false, isNewRider: false, error: 'Enter the 4-digit code.' };
          if (code === '0000') return { ok: false, isNewRider: false, error: 'That code is not right. Check the SMS and try again.' };
          if (phone === DEMO_RIDER.phone) {
            set({
              rider: { ...DEMO_RIDER, isOnline: false },
              pendingPhone: undefined,
              kycStatus: 'approved',
              documents: freshDocs().map((d) => ({ ...d, status: 'verified' })),
              bank: { holderName: DEMO_RIDER.name, accountNumber: 'XXXXXX4471', ifsc: 'SBIN0000221', upiId: 'dipankar@upi' },
              history: SEED_JOB_HISTORY,
              earnings: SEED_EARNINGS,
              payoutBalance: 3260,
              cashInHand: DEMO_RIDER.cashInHand,
              payouts: SEED_PAYOUTS.filter((p) => p.riderId === DEMO_RIDER.id),
              notifications: SEED_RIDER_NOTIFICATIONS,
              queueIndex: 0,
              isOnline: false,
              offer: undefined,
              activeJob: undefined,
            });
            return { ok: true, isNewRider: false };
          }
          set({
            rider: { id: makeId('rider'), name: '', phone, avatarColor: '#1C5A8E', vehicle: 'scooter', vehicleNumber: '', rating: 0, deliveries: 0, joinedAt: nowIso(), kycStatus: 'not_started', isOnline: false, zone: '', storeId: 'hub-zoo-road', cashInHand: 0, position: { x: 0.5, y: 0.5 } },
            pendingPhone: undefined,
            kycStatus: 'not_started',
            documents: freshDocs(),
            bank: undefined,
            application: undefined,
            history: [],
            earnings: [],
            payoutBalance: 0,
            cashInHand: 0,
            payouts: [],
            notifications: [],
            queueIndex: 0,
            isOnline: false,
            offer: undefined,
            activeJob: undefined,
          });
          return { ok: true, isNewRider: true };
        },
        saveApplication: (application) =>
          set((s) => ({
            application,
            rider: s.rider ? { ...s.rider, name: application.name, vehicle: application.vehicle, vehicleNumber: application.vehicleNumber, zone: application.zone } : s.rider,
          })),
        uploadDocument: (id, uri) => set((s) => ({ documents: s.documents.map((d) => (d.id === id ? { ...d, status: 'uploaded', uri } : d)) })),
        saveBank: (bank) => set({ bank }),
        submitKyc: () => set({ kycStatus: 'in_review' }),
        approveKyc: () => set((s) => ({ kycStatus: 'approved', documents: s.documents.map((d) => (d.status === 'uploaded' ? { ...d, status: 'verified' } : d)) })),
        setOnline: (isOnline) => set({ isOnline, onlineSince: isOnline ? nowIso() : undefined, offer: isOnline ? get().offer : undefined }),
        offerNext: () => {
          const s = get();
          if (!s.isOnline || s.offer || s.activeJob) return;
          const template = SEED_JOB_QUEUE[s.queueIndex % SEED_JOB_QUEUE.length];
          set({ offer: { ...template, id: makeId('job'), stage: 'offered', offeredAt: nowIso() }, queueIndex: s.queueIndex + 1 });
        },
        acceptOffer: () => {
          const offer = get().offer;
          if (!offer) return;
          set({ activeJob: { ...offer, stage: 'accepted' }, offer: undefined });
        },
        declineOffer: (missed = false) => {
          const offer = get().offer;
          if (!offer) return;
          set((s) => ({ offer: undefined, history: [{ ...offer, stage: missed ? 'missed' : 'declined', completedAt: nowIso() }, ...s.history] }));
        },
        advanceJob: () => {
          const job = get().activeJob;
          if (!job) return undefined;
          const next = JOB_FLOW[JOB_FLOW.indexOf(job.stage) + 1];
          if (!next || next === 'delivered') return job.stage;
          set({ activeJob: { ...job, stage: next } });
          return next;
        },
        verifyDeliveryOtp: (code) => {
          const job = get().activeJob;
          if (!job) return 'There is no active delivery.';
          if (!/^\d{4}$/.test(code)) return 'Enter the 4-digit code the customer gives you.';
          // Demo rule mirrors the customer app: 0000 is the "wrong code" example.
          if (code === '0000') return 'That code does not match this order. Ask the customer to check it in their app.';
          return undefined;
        },
        completeJob: () => {
          const s = get();
          const job = s.activeJob;
          if (!job) return undefined;
          const done: RiderJob = { ...job, stage: 'delivered', completedAt: nowIso() };
          const date = today();
          const existing = s.earnings.find((e) => e.date === date);
          const day: EarningDay = existing
            ? { ...existing, deliveries: existing.deliveries + 1, baseFare: existing.baseFare + job.payout, tips: existing.tips + job.tip }
            : { date, deliveries: 1, baseFare: job.payout, incentives: 0, tips: job.tip, onlineMinutes: 30 };
          set({
            activeJob: undefined,
            history: [done, ...s.history],
            earnings: existing ? s.earnings.map((e) => (e.date === date ? day : e)) : [...s.earnings, day],
            payoutBalance: s.payoutBalance + job.payout + job.tip,
            cashInHand: s.cashInHand + job.cashToCollect,
            rider: s.rider ? { ...s.rider, deliveries: s.rider.deliveries + 1 } : s.rider,
          });
          return done;
        },
        requestPayout: (amount) => {
          const s = get();
          if (!s.bank) return 'Add your bank details before requesting a payout.';
          if (!Number.isFinite(amount) || amount <= 0) return 'Enter an amount.';
          if (amount < MIN_PAYOUT) return `The minimum payout is \u20b9${MIN_PAYOUT}.`;
          if (amount > s.payoutBalance) return `You can withdraw up to \u20b9${s.payoutBalance}.`;
          if (s.cashInHand > 2000) return 'Deposit the cash you are holding before requesting a payout.';
          set({
            payoutBalance: s.payoutBalance - amount,
            payouts: [{ id: makeId('pay'), amount, status: 'processing', requestedAt: nowIso(), riderId: s.rider?.id, riderName: s.rider?.name }, ...s.payouts],
          });
          return undefined;
        },
        depositCash: (amount) => {
          const s = get();
          if (!Number.isFinite(amount) || amount <= 0) return 'Enter the amount you are depositing.';
          if (amount > s.cashInHand) return `You are holding \u20b9${s.cashInHand}.`;
          set({ cashInHand: s.cashInHand - amount });
          return undefined;
        },
        markNotificationsRead: () => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
        updateProfile: (patch) => set((s) => (s.rider ? { rider: { ...s.rider, ...patch } } : {})),
        logout: () => set({ rider: null, isOnline: false, offer: undefined, activeJob: undefined, pendingPhone: undefined }),
      }),
      {
        name: 'fh-rider',
        storage: jsonStorage(),
        skipHydration: true,
        partialize: ({ offer: _offer, pendingPhone: _p, ...rest }) => rest as RiderState,
      },
    ),
  ),
);

export function summariseEarnings(days: EarningDay[]) {
  return days.reduce(
    (t, d) => ({
      deliveries: t.deliveries + d.deliveries,
      baseFare: t.baseFare + d.baseFare,
      incentives: t.incentives + d.incentives,
      tips: t.tips + d.tips,
      total: t.total + d.baseFare + d.incentives + d.tips,
      onlineMinutes: t.onlineMinutes + d.onlineMinutes,
    }),
    { deliveries: 0, baseFare: 0, incentives: 0, tips: 0, total: 0, onlineMinutes: 0 },
  );
}
