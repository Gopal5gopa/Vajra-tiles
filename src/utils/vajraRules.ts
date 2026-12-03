import type { Product, ProductCategory } from '../types/vajra';

export function buildWhatsAppUrl(
  rawNumber: string,
  message: string
): string | null {
  let digits = (rawNumber || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (digits.length < 10) {
    return null;
  }
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function sanitizeCsvCell(value: unknown): string {
  let str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function formatPhoneDisplay(raw: string): string {
  const trimmed = (raw || '').trim();
  return trimmed.length > 0 ? trimmed : 'To be updated by Administrator';
}

export function validatePinCode(pin: string): boolean {
  return /^\d{6}$/.test((pin || '').trim());
}

export function validatePhone(phone: string): boolean {
  const digits = (phone || '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function filterActiveProducts(
  products: Product[],
  selectedCategory: string
): Product[] {
  const active = products.filter((p) => p.status === 'active');
  if (!selectedCategory || selectedCategory === 'All') {
    return active;
  }
  return active.filter((p) => p.categoryName === selectedCategory);
}

export function getDraftCategoriesWithoutActiveProducts(
  categories: ProductCategory[],
  products: Product[]
): ProductCategory[] {
  const activeCategoryNames = new Set(
    products.filter((p) => p.status === 'active').map((p) => p.categoryName)
  );
  return categories.filter((c) => !activeCategoryNames.has(c.name));
}

export function isValidHttpOrLocalUrl(url: string): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
