import type { KycDocument, VehicleType } from '@freshlyhub/core';
import type { IconName } from '@freshlyhub/ui-native';

export const APP_VERSION = '2.0.0';

/** Cash a partner may hold before payouts pause. Matches the payout rule in the rider store. */
export const CASH_LIMIT = 2000;

/** Daily incentive: complete this many deliveries in a day to earn the bonus. */
export const DAILY_TARGET = 18;
export const DAILY_BONUS = 150;
export const WEEKLY_TARGET = 90;
export const WEEKLY_BONUS = 500;

/** Demo numbers. The support line is a placeholder until a real one is connected. */
export const SUPPORT_PHONE = '18000000000';
export const EMERGENCY_NUMBER = '112';
export const COMPANY_UPI = 'freshlyhub.cash@upi';
export const HUB_NAME = 'FreshlyHub hub, Zoo Road';

export const CITY = 'Guwahati';

export const VEHICLES: { key: VehicleType; label: string; detail: string; icon: IconName; needsNumber: boolean }[] = [
  { key: 'bicycle', label: 'Bicycle', detail: 'No licence or registration needed', icon: 'Bicycle', needsNumber: false },
  { key: 'scooter', label: 'Scooter', detail: 'Licence and registration needed', icon: 'Moped', needsNumber: true },
  { key: 'motorbike', label: 'Motorcycle', detail: 'Licence and registration needed', icon: 'Motorcycle', needsNumber: true },
  { key: 'e_bike', label: 'E-bike', detail: 'Licence and registration needed', icon: 'BatteryCharging', needsNumber: true },
];

export const vehicleInfo = (key: VehicleType) => VEHICLES.find((v) => v.key === key) ?? VEHICLES[1];

/** Documents every partner must add. Licence and RC are skipped for bicycles. */
export function isDocRequired(id: KycDocument['id'], vehicle: VehicleType): boolean {
  if (id === 'licence' || id === 'rc') return vehicle !== 'bicycle';
  return true;
}

export const DOC_ICON: Record<KycDocument['id'], IconName> = {
  photo: 'UserCircle',
  aadhaar: 'IdentificationCard',
  pan: 'CreditCard',
  licence: 'IdentificationCard',
  rc: 'FileText',
};

export const CANNOT_DELIVER_REASONS = [
  'Customer is not answering',
  'Address is wrong or cannot be found',
  'Customer refused the order',
  'Vehicle problem or accident',
  'Store could not hand over the order',
  'It is not safe to continue',
];
