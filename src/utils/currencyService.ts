export interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
}

export const SUPPORTED_CURRENCIES: CurrencyInfo[] = [
  {code: 'VND', name: 'Việt Nam Đồng', symbol: '₫'},
  {code: 'USD', name: 'Đô la Mỹ', symbol: '$'},
  {code: 'EUR', name: 'Euro', symbol: '€'},
  {code: 'JPY', name: 'Yên Nhật', symbol: '¥'},
  {code: 'KRW', name: 'Won Hàn Quốc', symbol: '₩'},
  {code: 'GBP', name: 'Bảng Anh', symbol: '£'},
  {code: 'CNY', name: 'Nhân dân tệ', symbol: '¥'},
  {code: 'SGD', name: 'Đô la Singapore', symbol: 'S$'},
  {code: 'THB', name: 'Baht Thái', symbol: '฿'},
  {code: 'AUD', name: 'Đô la Úc', symbol: 'A$'},
];

export interface ExchangeRatesData {
  base: 'USD';
  rates: Record<string, number>;
  updatedAtUnix: number;
  fetchedAt: number;
}

const FX_STORAGE_KEY = 'ios_calc_fx_rates_v1';
const FX_API_URL = 'https://open.er-api.com/v6/latest/USD';

export function getCachedExchangeRates(): ExchangeRatesData | null {
  try {
    const raw = localStorage.getItem(FX_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExchangeRatesData;
    if (parsed && parsed.rates && typeof parsed.rates.VND === 'number') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchLiveExchangeRates(): Promise<ExchangeRatesData> {
  const response = await fetch(FX_API_URL, {cache: 'no-store'});
  if (!response.ok) {
    throw new Error(`Không thể tải tỷ giá (HTTP ${response.status})`);
  }
  const data = (await response.json()) as {
    result?: string;
    time_last_update_unix?: number;
    rates?: Record<string, number>;
  };

  if (data.result !== 'success' || !data.rates || typeof data.rates.VND !== 'number') {
    throw new Error('Dữ liệu tỷ giá không hợp lệ');
  }

  const payload: ExchangeRatesData = {
    base: 'USD',
    rates: data.rates,
    updatedAtUnix: data.time_last_update_unix ?? Math.floor(Date.now() / 1000),
    fetchedAt: Date.now(),
  };

  try {
    localStorage.setItem(FX_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }

  return payload;
}

export function convertCurrencyAmount(
  amount: number,
  fromCode: string,
  toCode: string,
  rates: Record<string, number>,
): number | null {
  const fromRate = rates[fromCode];
  const toRate = rates[toCode];
  if (typeof fromRate !== 'number' || typeof toRate !== 'number' || fromRate === 0) {
    return null;
  }
  const inUsd = amount / fromRate;
  return inUsd * toRate;
}

export function formatCurrencyResult(value: number, currencyCode: string): string {
  if (!Number.isFinite(value)) return '0';
  const decimals = currencyCode === 'VND' || currencyCode === 'JPY' || currencyCode === 'KRW' ? 0 : 4;
  const rounded = Number(value.toFixed(decimals));
  if (rounded === 0 && value > 0) {
    // Show significant precision for small VND -> USD amounts like 1,000 VND
    return value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    });
  }
  return rounded.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}
