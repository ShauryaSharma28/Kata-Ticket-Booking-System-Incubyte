const wholeRupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const withPaise = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 });

/** "₹2,499", "₹24.50" or "Free". The API stores prices with 2 decimals and no currency; EVENTRA shows rupees. */
export function formatPrice(amount: number): string {
  if (amount === 0) return 'Free';
  return (Number.isInteger(amount) ? wholeRupees : withPaise).format(amount);
}

/** Price × quantity computed in whole paise, matching how the backend calculates totals. */
export function calculateTotal(unitPrice: number, quantity: number): number {
  return (Math.round(unitPrice * 100) * quantity) / 100;
}
