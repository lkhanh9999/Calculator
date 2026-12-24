export interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
}

export const WORLD_CURRENCIES: CurrencyInfo[] = [
  // Phổ biến & Đông Nam Á
  {code: 'VND', name: 'Việt Nam Đồng', symbol: '₫'},
  {code: 'USD', name: 'Đô la Mỹ', symbol: '$'},
  {code: 'EUR', name: 'Euro (Pháp & Châu Âu)', symbol: '€'},
  {code: 'JPY', name: 'Yên Nhật', symbol: '¥'},
  {code: 'KRW', name: 'Won Hàn Quốc', symbol: '₩'},
  {code: 'CNY', name: 'Nhân dân tệ Trung Quốc', symbol: '¥'},
  {code: 'GBP', name: 'Bảng Anh', symbol: '£'},
  {code: 'SGD', name: 'Đô la Singapore', symbol: 'S$'},
  {code: 'THB', name: 'Baht Thái Lan', symbol: '฿'},
  {code: 'AUD', name: 'Đô la Úc', symbol: 'A$'},
  {code: 'CAD', name: 'Đô la Canada', symbol: 'C$'},
  {code: 'CHF', name: 'Franc Thụy Sĩ', symbol: 'Fr'},
  {code: 'FRF', name: 'Franc Pháp', symbol: '₣'},
  {code: 'TWD', name: 'Đài tệ mới (Đài Loan)', symbol: 'NT$'},
  {code: 'HKD', name: 'Đô la Hồng Kông', symbol: 'HK$'},
  {code: 'MYR', name: 'Ringgit Malaysia', symbol: 'RM'},
  {code: 'IDR', name: 'Rupiah Indonesia', symbol: 'Rp'},
  {code: 'PHP', name: 'Peso Philippines', symbol: '₱'},
  {code: 'LAK', name: 'Kíp Lào', symbol: '₭'},
  {code: 'KHR', name: 'Riel Campuchia', symbol: '៛'},
  {code: 'MMK', name: 'Kyat Myanmar', symbol: 'Ks'},
  {code: 'BND', name: 'Đô la Brunei', symbol: 'B$'},
  {code: 'INR', name: 'Rupee Ấn Độ', symbol: '₹'},
  {code: 'RUB', name: 'Rúp Nga', symbol: '₽'},
  {code: 'NZD', name: 'Đô la New Zealand', symbol: 'NZ$'},
  {code: 'AED', name: 'Dirham UAE', symbol: 'د.إ'},
  {code: 'SAR', name: 'Riyal Ả Rập Xê Út', symbol: '﷼'},

  // Toàn bộ tiền tệ các quốc gia & vùng lãnh thổ trên thế giới (A–Z)
  {code: 'AFN', name: 'Afghani Afghanistan', symbol: '؋'},
  {code: 'ALL', name: 'Lek Albania', symbol: 'L'},
  {code: 'AMD', name: 'Dram Armenia', symbol: '֏'},
  {code: 'ANG', name: 'Guilder Antille thuộc Hà Lan', symbol: 'ƒ'},
  {code: 'AOA', name: 'Kwanza Angola', symbol: 'Kz'},
  {code: 'ARS', name: 'Peso Argentina', symbol: '$'},
  {code: 'AWG', name: 'Florin Aruba', symbol: 'ƒ'},
  {code: 'AZN', name: 'Manat Azerbaijan', symbol: '₼'},
  {code: 'BAM', name: 'Mark Bosnia & Herzegovina', symbol: 'KM'},
  {code: 'BBD', name: 'Đô la Barbados', symbol: 'Bds$'},
  {code: 'BDT', name: 'Taka Bangladesh', symbol: '৳'},
  {code: 'BGN', name: 'Lev Bulgaria', symbol: 'лв'},
  {code: 'BHD', name: 'Dinar Bahrain', symbol: '.د.ب'},
  {code: 'BIF', name: 'Franc Burundi', symbol: 'FBu'},
  {code: 'BMD', name: 'Đô la Bermuda', symbol: '$'},
  {code: 'BOB', name: 'Boliviano Bolivia', symbol: 'Bs.'},
  {code: 'BRL', name: 'Real Brazil', symbol: 'R$'},
  {code: 'BSD', name: 'Đô la Bahamas', symbol: '$'},
  {code: 'BTN', name: 'Ngultrum Bhutan', symbol: 'Nu.'},
  {code: 'BWP', name: 'Pula Botswana', symbol: 'P'},
  {code: 'BYN', name: 'Rúp Belarus', symbol: 'Br'},
  {code: 'BZD', name: 'Đô la Belize', symbol: 'BZ$'},
  {code: 'CDF', name: 'Franc Congo', symbol: 'FC'},
  {code: 'CLP', name: 'Peso Chile', symbol: '$'},
  {code: 'COP', name: 'Peso Colombia', symbol: '$'},
  {code: 'CRC', name: 'Colón Costa Rica', symbol: '₡'},
  {code: 'CUP', name: 'Peso Cuba', symbol: '$'},
  {code: 'CVE', name: 'Escudo Cabo Verde', symbol: '$'},
  {code: 'CZK', name: 'Koruna Cộng hòa Séc', symbol: 'Kč'},
  {code: 'DJF', name: 'Franc Djibouti', symbol: 'Fdj'},
  {code: 'DKK', name: 'Krone Đan Mạch', symbol: 'kr'},
  {code: 'DOP', name: 'Peso Cộng hòa Dominica', symbol: 'RD$'},
  {code: 'DZD', name: 'Dinar Algeria', symbol: 'د.ج'},
  {code: 'EGP', name: 'Bảng Ai Cập', symbol: 'E£'},
  {code: 'ERN', name: 'Nakfa Eritrea', symbol: 'Nfk'},
  {code: 'ETB', name: 'Birr Ethiopia', symbol: 'Br'},
  {code: 'FJD', name: 'Đô la Fiji', symbol: 'FJ$'},
  {code: 'FKP', name: 'Bảng Quần đảo Falkland', symbol: '£'},
  {code: 'FOK', name: 'Króna Quần đảo Faroe', symbol: 'kr'},
  {code: 'GEL', name: 'Lari Georgia', symbol: '₾'},
  {code: 'GGP', name: 'Bảng Guernsey', symbol: '£'},
  {code: 'GHS', name: 'Cedi Ghana', symbol: '₵'},
  {code: 'GIP', name: 'Bảng Gibraltar', symbol: '£'},
  {code: 'GMD', name: 'Dalasi Gambia', symbol: 'D'},
  {code: 'GNF', name: 'Franc Guinea', symbol: 'FG'},
  {code: 'GTQ', name: 'Quetzal Guatemala', symbol: 'Q'},
  {code: 'GYD', name: 'Đô la Guyana', symbol: '$'},
  {code: 'HNL', name: 'Lempira Honduras', symbol: 'L'},
  {code: 'HRK', name: 'Kuna Croatia', symbol: 'kn'},
  {code: 'HTG', name: 'Gourde Haiti', symbol: 'G'},
  {code: 'HUF', name: 'Forint Hungary', symbol: 'Ft'},
  {code: 'ILS', name: 'Shekel Mới Israel', symbol: '₪'},
  {code: 'IMP', name: 'Bảng Đảo Man', symbol: '£'},
  {code: 'IQD', name: 'Dinar Iraq', symbol: 'ع.د'},
  {code: 'IRR', name: 'Rial Iran', symbol: '﷼'},
  {code: 'ISK', name: 'Króna Iceland', symbol: 'kr'},
  {code: 'JEP', name: 'Bảng Jersey', symbol: '£'},
  {code: 'JMD', name: 'Đô la Jamaica', symbol: 'J$'},
  {code: 'JOD', name: 'Dinar Jordan', symbol: 'د.ا'},
  {code: 'KES', name: 'Shilling Kenya', symbol: 'KSh'},
  {code: 'KGS', name: 'Som Kyrgyzstan', symbol: 'с'},
  {code: 'KID', name: 'Đô la Kiribati', symbol: '$'},
  {code: 'KMF', name: 'Franc Comoros', symbol: 'CF'},
  {code: 'KWD', name: 'Dinar Kuwait', symbol: 'د.ك'},
  {code: 'KYD', name: 'Đô la Quần đảo Cayman', symbol: '$'},
  {code: 'KZT', name: 'Tenge Kazakhstan', symbol: '₸'},
  {code: 'LBP', name: 'Bảng Li-băng', symbol: 'ل.ل'},
  {code: 'LKR', name: 'Rupee Sri Lanka', symbol: 'Rs'},
  {code: 'LRD', name: 'Đô la Liberia', symbol: '$'},
  {code: 'LSL', name: 'Loti Lesotho', symbol: 'L'},
  {code: 'LYD', name: 'Dinar Libya', symbol: 'ل.د'},
  {code: 'MAD', name: 'Dirham Maroc', symbol: 'د.م.'},
  {code: 'MDL', name: 'Leu Moldova', symbol: 'L'},
  {code: 'MGA', name: 'Ariary Madagascar', symbol: 'Ar'},
  {code: 'MKD', name: 'Denar Bắc Macedonia', symbol: 'ден'},
  {code: 'MNT', name: 'Tugrik Mông Cổ', symbol: '₮'},
  {code: 'MOP', name: 'Pataca Ma Cao', symbol: 'MOP$'},
  {code: 'MRU', name: 'Ouguiya Mauritania', symbol: 'UM'},
  {code: 'MUR', name: 'Rupee Mauritius', symbol: '₨'},
  {code: 'MVR', name: 'Rufiyaa Maldives', symbol: 'Rf'},
  {code: 'MWK', name: 'Kwacha Malawi', symbol: 'MK'},
  {code: 'MXN', name: 'Peso Mexico', symbol: 'Mex$'},
  {code: 'MZN', name: 'Metical Mozambique', symbol: 'MT'},
  {code: 'NAD', name: 'Đô la Namibia', symbol: '$'},
  {code: 'NGN', name: 'Naira Nigeria', symbol: '₦'},
  {code: 'NIO', name: 'Córdoba Nicaragua', symbol: 'C$'},
  {code: 'NOK', name: 'Krone Na Uy', symbol: 'kr'},
  {code: 'NPR', name: 'Rupee Nepal', symbol: '₨'},
  {code: 'OMR', name: 'Rial Oman', symbol: '﷼'},
  {code: 'PAB', name: 'Balboa Panama', symbol: 'B/.'},
  {code: 'PEN', name: 'Sol Peru', symbol: 'S/'},
  {code: 'PGK', name: 'Kina Papua New Guinea', symbol: 'K'},
  {code: 'PKR', name: 'Rupee Pakistan', symbol: '₨'},
  {code: 'PLN', name: 'Złoty Ba Lan', symbol: 'zł'},
  {code: 'PYG', name: 'Guaraní Paraguay', symbol: '₲'},
  {code: 'QAR', name: 'Riyal Qatar', symbol: '﷼'},
  {code: 'RON', name: 'Leu Romania', symbol: 'lei'},
  {code: 'RSD', name: 'Dinar Serbia', symbol: 'дин.'},
  {code: 'RWF', name: 'Franc Rwanda', symbol: 'FRw'},
  {code: 'SBD', name: 'Đô la Quần đảo Solomon', symbol: '$'},
  {code: 'SCR', name: 'Rupee Seychelles', symbol: '₨'},
  {code: 'SDG', name: 'Bảng Sudan', symbol: 'ج.س.'},
  {code: 'SEK', name: 'Krona Thụy Điển', symbol: 'kr'},
  {code: 'SHP', name: 'Bảng Saint Helena', symbol: '£'},
  {code: 'SLE', name: 'Leone Sierra Leone', symbol: 'Le'},
  {code: 'SLL', name: 'Leone Sierra Leone (cũ)', symbol: 'Le'},
  {code: 'SOS', name: 'Shilling Somalia', symbol: 'Sh'},
  {code: 'SRD', name: 'Đô la Suriname', symbol: '$'},
  {code: 'SSP', name: 'Bảng Nam Sudan', symbol: '£'},
  {code: 'STN', name: 'Dobra São Tomé & Príncipe', symbol: 'Db'},
  {code: 'SYP', name: 'Bảng Syria', symbol: '£'},
  {code: 'SZL', name: 'Lilangeni Eswatini', symbol: 'L'},
  {code: 'TJS', name: 'Somoni Tajikistan', symbol: 'SM'},
  {code: 'TMT', name: 'Manat Turkmenistan', symbol: 'm'},
  {code: 'TND', name: 'Dinar Tunisia', symbol: 'د.ت'},
  {code: 'TOP', name: 'Paʻanga Tonga', symbol: 'T$'},
  {code: 'TRY', name: 'Lira Thổ Nhĩ Kỳ', symbol: '₺'},
  {code: 'TTD', name: 'Đô la Trinidad & Tobago', symbol: 'TT$'},
  {code: 'TVD', name: 'Đô la Tuvalu', symbol: '$'},
  {code: 'TZS', name: 'Shilling Tanzania', symbol: 'TSh'},
  {code: 'UAH', name: 'Hryvnia Ukraina', symbol: '₴'},
  {code: 'UGX', name: 'Shilling Uganda', symbol: 'USh'},
  {code: 'UYU', name: 'Peso Uruguay', symbol: '$U'},
  {code: 'UZS', name: 'Som Uzbekistan', symbol: "so'm"},
  {code: 'VES', name: 'Bolívar Venezuela', symbol: 'Bs.'},
  {code: 'VUV', name: 'Vatu Vanuatu', symbol: 'VT'},
  {code: 'WST', name: 'Tala Samoa', symbol: 'WS$'},
  {code: 'XAF', name: 'Franc CFA Trung Phi', symbol: 'FCFA'},
  {code: 'XCD', name: 'Đô la Đông Caribe', symbol: 'EC$'},
  {code: 'XCG', name: 'Guilder Caribe', symbol: 'Cg'},
  {code: 'XDR', name: 'Quyền rút vốn đặc biệt (IMF)', symbol: 'SDR'},
  {code: 'XOF', name: 'Franc CFA Tây Phi', symbol: 'CFA'},
  {code: 'XPF', name: 'Franc CFP (Lãnh thổ Pháp)', symbol: '₣'},
  {code: 'YER', name: 'Rial Yemen', symbol: '﷼'},
  {code: 'ZAR', name: 'Rand Nam Phi', symbol: 'R'},
  {code: 'ZMW', name: 'Kwacha Zambia', symbol: 'ZK'},
  {code: 'ZWL', name: 'Đô la Zimbabwe', symbol: 'Z$'},
];

// Keep backward-compatible alias
export const SUPPORTED_CURRENCIES: CurrencyInfo[] = WORLD_CURRENCIES;

const CURRENCY_MAP = new Map<string, CurrencyInfo>(
  WORLD_CURRENCIES.map((c) => [c.code, c]),
);

const ZERO_DECIMAL_CURRENCIES = new Set([
  'VND',
  'JPY',
  'KRW',
  'LAK',
  'KHR',
  'IDR',
  'CLP',
  'PYG',
  'ISK',
  'HUF',
  'RWF',
  'UGX',
  'BIF',
  'DJF',
  'GNF',
  'KMF',
  'MGA',
  'VUV',
  'XAF',
  'XOF',
  'XPF',
  'IRR',
  'IQD',
  'LBP',
  'UZS',
]);

let viCurrencyDisplayNames: Intl.DisplayNames | null = null;
try {
  if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
    viCurrencyDisplayNames = new Intl.DisplayNames(['vi'], {type: 'currency'});
  }
} catch {
  viCurrencyDisplayNames = null;
}

export function getCurrencyInfo(code: string): CurrencyInfo {
  const known = CURRENCY_MAP.get(code);
  if (known) return known;
  let localizedName = code;
  if (viCurrencyDisplayNames) {
    try {
      localizedName = viCurrencyDisplayNames.of(code) ?? code;
    } catch {
      localizedName = code;
    }
  }
  return {code, name: localizedName, symbol: code};
}

export function getAllWorldCurrencies(rates?: Record<string, number> | null): CurrencyInfo[] {
  if (!rates) return WORLD_CURRENCIES;
  const list = [...WORLD_CURRENCIES];
  const existing = new Set(list.map((c) => c.code));
  const extras: CurrencyInfo[] = [];

  for (const code of Object.keys(rates)) {
    if (!existing.has(code)) {
      extras.push(getCurrencyInfo(code));
      existing.add(code);
    }
  }

  extras.sort((a, b) => a.code.localeCompare(b.code));
  return [...list, ...extras];
}

export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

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

const EUR_TO_FRF_RATE = 6.55957;

function getEffectiveRate(code: string, rates: Record<string, number>): number | null {
  const direct = rates[code];
  if (typeof direct === 'number' && direct > 0) return direct;
  if (code === 'FRF' && typeof rates.EUR === 'number' && rates.EUR > 0) {
    return rates.EUR * EUR_TO_FRF_RATE;
  }
  return null;
}

export function convertCurrencyAmount(
  amount: number,
  fromCode: string,
  toCode: string,
  rates: Record<string, number>,
): number | null {
  const fromRate = getEffectiveRate(fromCode, rates);
  const toRate = getEffectiveRate(toCode, rates);
  if (fromRate === null || toRate === null || fromRate === 0) {
    return null;
  }
  const inUsd = amount / fromRate;
  return inUsd * toRate;
}

export function formatCurrencyResult(value: number, currencyCode: string): string {
  if (!Number.isFinite(value)) return '0';
  const decimals = ZERO_DECIMAL_CURRENCIES.has(currencyCode) ? 0 : 4;
  const rounded = Number(value.toFixed(decimals));
  if (rounded === 0 && value > 0) {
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
