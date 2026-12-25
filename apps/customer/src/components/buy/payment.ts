/** Formatting and checks for the demo payment forms. Nothing here talks to a payment service. */

export const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM'];

export const BANKS = [
  'State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Punjab National Bank', 'Bank of Baroda',
  'UCO Bank', 'Assam Gramin Vikash Bank',
];

/** A card number that passes the checks, offered as a hint so the demo can be completed. */
export const DEMO_CARD_NUMBER = '4111 1111 1111 1111';

export function validateUpiId(value: string): string | undefined {
  const id = value.trim();
  if (!id) return 'Enter your UPI ID, or choose a UPI app above.';
  if (!id.includes('@')) return 'A UPI ID has an @ in it, like name@bank.';
  if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z][a-zA-Z0-9]{1,}$/.test(id)) return 'That UPI ID does not look right. It should look like name@bank.';
  return undefined;
}

export const cardDigits = (value: string) => value.replace(/\D/g, '').slice(0, 19);

/** "4111111111111111" becomes "4111 1111 1111 1111". */
export const formatCardNumber = (value: string) => cardDigits(value).replace(/(.{4})/g, '$1 ').trim();

export function cardBrand(value: string): string | undefined {
  const d = cardDigits(value);
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(d)) return 'RuPay';
  if (/^3[47]/.test(d)) return 'Amex';
  return undefined;
}

function passesLuhn(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

export function validateCardNumber(value: string): string | undefined {
  const d = cardDigits(value);
  if (!d) return 'Enter the card number.';
  if (d.length < 13) return 'The card number is too short. Most cards have 16 digits.';
  if (!passesLuhn(d)) return 'That card number does not look right. Check the digits and try again.';
  return undefined;
}

/** Typing "1227" gives "12/27". */
export function formatExpiry(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function validateExpiry(value: string, now: Date = new Date()): string | undefined {
  const d = value.replace(/\D/g, '');
  if (!d) return 'Enter the expiry date.';
  if (d.length < 4) return 'Enter the expiry as month and year, like 08/29.';
  const month = Number(d.slice(0, 2));
  const year = 2000 + Number(d.slice(2));
  if (month < 1 || month > 12) return 'The month should be between 01 and 12.';
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return 'This card has expired. Use a different card.';
  return undefined;
}

export function validateCvv(value: string, cardNumber: string): string | undefined {
  const length = cardBrand(cardNumber) === 'Amex' ? 4 : 3;
  if (!value) return 'Enter the CVV.';
  if (value.length !== length) return `The CVV is the ${length}-digit code on the ${length === 4 ? 'front' : 'back'} of the card.`;
  return undefined;
}

export function validateCardName(value: string): string | undefined {
  const name = value.trim();
  if (!name) return 'Enter the name printed on the card.';
  if (name.length < 2 || /\d/.test(name)) return 'Enter the name as it is printed on the card.';
  return undefined;
}
