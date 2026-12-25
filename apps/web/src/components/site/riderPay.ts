/**
 * Example rider pay used on the "Deliver with us" page and its estimator.
 * The figures match the seed data in the rider app; they are illustrative.
 */
export const RIDER_PAY = {
  basePerDelivery: 34,
  deliveriesPerHour: 2,
  tipPerDelivery: 6,
  fuelPerDelivery: 7,
  minPayout: 500,
  bonusTiers: [
    { deliveries: 18, bonus: 150 },
    { deliveries: 15, bonus: 80 },
  ],
} as const;
