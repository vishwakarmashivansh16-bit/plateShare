import { formatDistanceToNowStrict } from 'date-fns';

export function formatCurrency(amount: number, currency: string = 'INR') {
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(amount);
  } catch {
    return `₹${amount.toFixed(2)}`;
  }
}

export function formatTimeFromNow(iso: string) {
  return formatDistanceToNowStrict(new Date(iso), { addSuffix: true });
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

