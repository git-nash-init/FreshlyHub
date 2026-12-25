/** Form checks for the partner app. Each returns a message that says what to fix, or undefined when the value is fine. */

export function validateName(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Enter your full name as it appears on your Aadhaar card.';
  if (v.length < 3) return 'That name looks too short. Enter your full name.';
  if (/\d/.test(v)) return 'A name cannot contain numbers.';
  return undefined;
}

/** "AS 01 AB 1234" with or without the spaces. */
export function validateVehicleNumber(value: string): string | undefined {
  const v = value.replace(/[\s-]/g, '').toUpperCase();
  if (!v) return 'Enter the registration number on your number plate.';
  if (!/^[A-Z]{2}\d{1,2}[A-Z]{1,3}\d{4}$/.test(v)) return 'Use the format on your number plate, for example AS 01 AB 1234.';
  return undefined;
}

export function formatVehicleNumber(value: string): string {
  const v = value.replace(/[\s-]/g, '').toUpperCase();
  const m = /^([A-Z]{2})(\d{1,2})([A-Z]{1,3})(\d{4})$/.exec(v);
  return m ? `${m[1]} ${m[2]} ${m[3]} ${m[4]}` : value.trim().toUpperCase();
}

export function validateAccountNumber(value: string): string | undefined {
  const v = value.replace(/\s/g, '');
  if (!v) return 'Enter your bank account number.';
  if (!/^\d+$/.test(v)) return 'An account number has digits only.';
  if (v.length < 9 || v.length > 18) return 'Account numbers are 9 to 18 digits long. Check your passbook.';
  return undefined;
}

export function validateIfsc(value: string): string | undefined {
  const v = value.trim().toUpperCase();
  if (!v) return 'Enter the IFSC code of your branch.';
  if (v.length !== 11) return 'An IFSC code has 11 characters, for example SBIN0000221.';
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(v)) return 'IFSC starts with 4 letters, then a zero, then 6 letters or digits.';
  return undefined;
}

export function validateUpi(value: string): string | undefined {
  const v = value.trim();
  if (!v) return undefined;
  return /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(v) ? undefined : 'A UPI ID looks like name@bank. Check it or leave this empty.';
}

export const maskAccount = (account: string) => {
  const tail = account.replace(/\s/g, '').slice(-4);
  return tail ? `Account ending ${tail}` : 'No account added';
};
