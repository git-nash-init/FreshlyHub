import type { Address, AddressLabel } from '@freshlyhub/core';
import type { IconName } from '@freshlyhub/ui-native';

export const ADDRESS_LABELS: { value: AddressLabel; title: string; icon: IconName }[] = [
  { value: 'home', title: 'Home', icon: 'House' },
  { value: 'work', title: 'Work', icon: 'Briefcase' },
  { value: 'other', title: 'Other', icon: 'MapPin' },
];

/** "Home", "Work", or the area name for other addresses. */
export const addressTitle = (a: Pick<Address, 'label' | 'area'>) => (a.label === 'home' ? 'Home' : a.label === 'work' ? 'Work' : a.area);

export const addressIcon = (a: Pick<Address, 'label'>): IconName => (a.label === 'home' ? 'House' : a.label === 'work' ? 'Briefcase' : 'MapPin');

/** The address on one line, most specific part first. */
export function addressText(a: Address): string {
  return [a.line1, a.line2, a.area, `${a.city} ${a.pincode}`].filter(Boolean).join(', ');
}
