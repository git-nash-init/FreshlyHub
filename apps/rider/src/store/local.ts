import { jsonStorage, registerStore, useRiderStore } from '@freshlyhub/core';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

export interface NotifySettings {
  requests: boolean;
  payouts: boolean;
  incentives: boolean;
  safety: boolean;
  sound: boolean;
}

interface PickupProgress {
  jobId: string;
  /** Indexes into the job's item list. */
  checked: number[];
  missing: number[];
}

/**
 * State that belongs to this app only and is not part of the shared rider store:
 * registration progress, emergency contacts, notification choices and notes about deliveries.
 */
interface LocalState {
  introSeen: boolean;
  kycSteps: { personal: boolean; vehicle: boolean };
  emergencyContacts: EmergencyContact[];
  notify: NotifySettings;
  pickup?: PickupProgress;
  /** Photo taken at handover when the customer had no code, by job id. */
  proof: Record<string, string>;
  /** Deliveries the partner could not complete, by job id. */
  undelivered: Record<string, { reason: string; at: string }>;
  /** Start Google Maps directions without being asked when the partner heads to the store or the customer. */
  autoDirections: boolean;
  /** Legs that already opened directions by themselves ("job id:leg"), so coming back to the screen does not open them again. */
  directionsOpened: Record<string, true>;

  setIntroSeen: () => void;
  setKycStep: (step: 'personal' | 'vehicle', done: boolean) => void;
  saveContact: (contact: EmergencyContact) => void;
  removeContact: (id: string) => void;
  setNotify: (patch: Partial<NotifySettings>) => void;
  setPickup: (progress: PickupProgress) => void;
  setProof: (jobId: string, uri: string) => void;
  setAutoDirections: (on: boolean) => void;
  markDirectionsOpened: (key: string) => void;
  reset: () => void;
}

const DEFAULT_NOTIFY: NotifySettings = { requests: true, payouts: true, incentives: true, safety: true, sound: true };

export const useLocalStore = registerStore(
  create<LocalState>()(
    persist(
      (set) => ({
        introSeen: false,
        kycSteps: { personal: false, vehicle: false },
        emergencyContacts: [],
        notify: DEFAULT_NOTIFY,
        proof: {},
        undelivered: {},
        autoDirections: true,
        directionsOpened: {},

        setIntroSeen: () => set({ introSeen: true }),
        setKycStep: (step, done) => set((s) => ({ kycSteps: { ...s.kycSteps, [step]: done } })),
        saveContact: (contact) =>
          set((s) => ({
            emergencyContacts: s.emergencyContacts.some((c) => c.id === contact.id)
              ? s.emergencyContacts.map((c) => (c.id === contact.id ? contact : c))
              : [...s.emergencyContacts, contact],
          })),
        removeContact: (id) => set((s) => ({ emergencyContacts: s.emergencyContacts.filter((c) => c.id !== id) })),
        setNotify: (patch) => set((s) => ({ notify: { ...s.notify, ...patch } })),
        setPickup: (pickup) => set({ pickup }),
        setProof: (jobId, uri) => set((s) => ({ proof: { ...s.proof, [jobId]: uri } })),
        setAutoDirections: (autoDirections) => set({ autoDirections }),
        markDirectionsOpened: (key) => set((s) => ({ directionsOpened: { ...s.directionsOpened, [key]: true } })),
        reset: () => set({ kycSteps: { personal: false, vehicle: false }, emergencyContacts: [], notify: DEFAULT_NOTIFY, pickup: undefined, proof: {}, undelivered: {}, autoDirections: true, directionsOpened: {} }),
      }),
      { name: 'fh-rider-local', storage: jsonStorage(), skipHydration: true },
    ),
  ),
);

/**
 * Ends the active delivery without completing it. The shared rider store has no action or stage for this,
 * so the job is filed in history as declined and the real reason is kept here.
 */
export function markCannotDeliver(reason: string) {
  const { activeJob, history } = useRiderStore.getState();
  if (!activeJob) return;
  const at = new Date().toISOString();
  useRiderStore.setState({ activeJob: undefined, history: [{ ...activeJob, stage: 'declined', completedAt: at }, ...history] });
  useLocalStore.setState((s) => ({ undelivered: { ...s.undelivered, [activeJob.id]: { reason, at } }, pickup: undefined }));
}

/** Signs out and clears what this app kept for the signed-in partner. */
export function signOut() {
  useRiderStore.getState().logout();
  useLocalStore.getState().reset();
}
