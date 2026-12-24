export type UnitCategoryId =
  | 'length'
  | 'mass'
  | 'temperature'
  | 'area'
  | 'volume'
  | 'data'
  | 'speed';

export interface UnitDefinition {
  id: string;
  name: string;
  symbol: string;
  toBase: (value: number) => number;
  fromBase: (baseValue: number) => number;
}

export interface UnitCategory {
  id: UnitCategoryId;
  label: string;
  units: UnitDefinition[];
}

const linear = (id: string, name: string, symbol: string, factor: number): UnitDefinition => ({
  id,
  name,
  symbol,
  toBase: (v) => v * factor,
  fromBase: (b) => b / factor,
});

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: 'length',
    label: 'Độ dài',
    units: [
      linear('m', 'Mét', 'm', 1),
      linear('km', 'Kilômét', 'km', 1000),
      linear('cm', 'Centimét', 'cm', 0.01),
      linear('mm', 'Milimét', 'mm', 0.001),
      linear('in', 'Inch', 'in', 0.0254),
      linear('ft', 'Foot', 'ft', 0.3048),
      linear('yd', 'Yard', 'yd', 0.9144),
      linear('mi', 'Dặm (Mile)', 'mi', 1609.344),
    ],
  },
  {
    id: 'mass',
    label: 'Khối lượng',
    units: [
      linear('kg', 'Kilôgam', 'kg', 1),
      linear('g', 'Gam', 'g', 0.001),
      linear('mg', 'Miligam', 'mg', 1e-6),
      linear('t', 'Tấn', 't', 1000),
      linear('lb', 'Pound', 'lb', 0.45359237),
      linear('oz', 'Ounce', 'oz', 0.028349523125),
    ],
  },
  {
    id: 'temperature',
    label: 'Nhiệt độ',
    units: [
      {
        id: 'c',
        name: 'Độ C (Celsius)',
        symbol: '°C',
        toBase: (v) => v,
        fromBase: (b) => b,
      },
      {
        id: 'f',
        name: 'Độ F (Fahrenheit)',
        symbol: '°F',
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (b) => (b * 9) / 5 + 32,
      },
      {
        id: 'k',
        name: 'Kelvin',
        symbol: 'K',
        toBase: (v) => v - 273.15,
        fromBase: (b) => b + 273.15,
      },
    ],
  },
  {
    id: 'area',
    label: 'Diện tích',
    units: [
      linear('m2', 'Mét vuông', 'm²', 1),
      linear('km2', 'Kilômét vuông', 'km²', 1e6),
      linear('ha', 'Hecta', 'ha', 10000),
      linear('cm2', 'Centimét vuông', 'cm²', 0.0001),
      linear('ft2', 'Foot vuông', 'ft²', 0.09290304),
      linear('ac', 'Mẫu Anh (Acre)', 'ac', 4046.8564224),
    ],
  },
  {
    id: 'volume',
    label: 'Thể tích',
    units: [
      linear('l', 'Lít', 'L', 1),
      linear('ml', 'Mililít', 'mL', 0.001),
      linear('m3', 'Mét khối', 'm³', 1000),
      linear('gal', 'Gallon (US)', 'gal', 3.785411784),
      linear('cup', 'Cốc (US Cup)', 'cup', 0.2365882365),
    ],
  },
  {
    id: 'data',
    label: 'Dữ liệu',
    units: [
      linear('gb', 'Gigabyte', 'GB', 1024 * 1024 * 1024),
      linear('mb', 'Megabyte', 'MB', 1024 * 1024),
      linear('kb', 'Kilobyte', 'KB', 1024),
      linear('tb', 'Terabyte', 'TB', 1024 * 1024 * 1024 * 1024),
      linear('b', 'Byte', 'B', 1),
    ],
  },
  {
    id: 'speed',
    label: 'Tốc độ',
    units: [
      linear('kmh', 'Kilômét/giờ', 'km/h', 1 / 3.6),
      linear('ms', 'Mét/giây', 'm/s', 1),
      linear('mph', 'Dặm/giờ', 'mph', 0.44704),
      linear('kn', 'Hải lý/giờ (Knot)', 'kn', 0.5144444444),
    ],
  },
];

export function convertUnitValue(
  categoryId: UnitCategoryId,
  fromId: string,
  toId: string,
  value: number,
): number {
  const category = UNIT_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) return value;
  const fromUnit = category.units.find((u) => u.id === fromId);
  const toUnit = category.units.find((u) => u.id === toId);
  if (!fromUnit || !toUnit) return value;
  const base = fromUnit.toBase(value);
  return toUnit.fromBase(base);
}
