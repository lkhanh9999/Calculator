import Foundation

enum ConverterCategoryId: String, CaseIterable, Identifiable {
    case currency
    case length
    case mass
    case temperature
    case area
    case volume
    case data
    case speed

    var id: String { rawValue }

    var label: String {
        switch self {
        case .currency: return "Tiền tệ"
        case .length: return "Độ dài"
        case .mass: return "Khối lượng"
        case .temperature: return "Nhiệt độ"
        case .area: return "Diện tích"
        case .volume: return "Thể tích"
        case .data: return "Dữ liệu"
        case .speed: return "Tốc độ"
        }
    }
}

struct UnitOption: Identifiable, Hashable {
    let id: String
    let name: String
    let symbol: String
    let toBase: (Double) -> Double
    let fromBase: (Double) -> Double

    static func == (lhs: UnitOption, rhs: UnitOption) -> Bool {
        lhs.id == rhs.id
    }

    func hash(into hasher: inout Hasher) {
        hasher.combine(id)
    }

    static func linear(_ id: String, _ name: String, _ symbol: String, factor: Double) -> UnitOption {
        UnitOption(
            id: id,
            name: name,
            symbol: symbol,
            toBase: { $0 * factor },
            fromBase: { $0 / factor }
        )
    }
}

enum UnitConverter {
    static func units(for category: ConverterCategoryId) -> [UnitOption] {
        switch category {
        case .currency:
            return []
        case .length:
            return [
                .linear("m", "Mét", "m", factor: 1),
                .linear("km", "Kilômét", "km", factor: 1000),
                .linear("cm", "Centimét", "cm", factor: 0.01),
                .linear("mm", "Milimét", "mm", factor: 0.001),
                .linear("in", "Inch", "in", factor: 0.0254),
                .linear("ft", "Foot", "ft", factor: 0.3048),
                .linear("yd", "Yard", "yd", factor: 0.9144),
                .linear("mi", "Dặm (Mile)", "mi", factor: 1609.344)
            ]
        case .mass:
            return [
                .linear("kg", "Kilôgam", "kg", factor: 1),
                .linear("g", "Gam", "g", factor: 0.001),
                .linear("mg", "Miligam", "mg", factor: 1e-6),
                .linear("t", "Tấn", "t", factor: 1000),
                .linear("lb", "Pound", "lb", factor: 0.45359237),
                .linear("oz", "Ounce", "oz", factor: 0.028349523125)
            ]
        case .temperature:
            return [
                UnitOption(id: "c", name: "Độ C", symbol: "°C", toBase: { $0 }, fromBase: { $0 }),
                UnitOption(id: "f", name: "Độ F", symbol: "°F", toBase: { ($0 - 32) * 5 / 9 }, fromBase: { $0 * 9 / 5 + 32 }),
                UnitOption(id: "k", name: "Kelvin", symbol: "K", toBase: { $0 - 273.15 }, fromBase: { $0 + 273.15 })
            ]
        case .area:
            return [
                .linear("m2", "Mét vuông", "m²", factor: 1),
                .linear("km2", "Kilômét vuông", "km²", factor: 1e6),
                .linear("ha", "Hecta", "ha", factor: 10000),
                .linear("cm2", "Centimét vuông", "cm²", factor: 0.0001),
                .linear("ft2", "Foot vuông", "ft²", factor: 0.09290304),
                .linear("ac", "Mẫu Anh", "ac", factor: 4046.8564224)
            ]
        case .volume:
            return [
                .linear("l", "Lít", "L", factor: 1),
                .linear("ml", "Mililít", "mL", factor: 0.001),
                .linear("m3", "Mét khối", "m³", factor: 1000),
                .linear("gal", "Gallon (US)", "gal", factor: 3.785411784),
                .linear("cup", "Cốc (US Cup)", "cup", factor: 0.2365882365)
            ]
        case .data:
            return [
                .linear("gb", "Gigabyte", "GB", factor: 1024 * 1024 * 1024),
                .linear("mb", "Megabyte", "MB", factor: 1024 * 1024),
                .linear("kb", "Kilobyte", "KB", factor: 1024),
                .linear("tb", "Terabyte", "TB", factor: 1024 * 1024 * 1024 * 1024),
                .linear("b", "Byte", "B", factor: 1)
            ]
        case .speed:
            return [
                .linear("kmh", "Kilômét/giờ", "km/h", factor: 1 / 3.6),
                .linear("ms", "Mét/giây", "m/s", factor: 1),
                .linear("mph", "Dặm/giờ", "mph", factor: 0.44704),
                .linear("kn", "Hải lý/giờ", "kn", factor: 0.5144444444)
            ]
        }
    }

    static func convert(category: ConverterCategoryId, fromId: String, toId: String, value: Double) -> Double {
        let list = units(for: category)
        guard let from = list.first(where: { $0.id == fromId }),
              let to = list.first(where: { $0.id == toId }) else {
            return value
        }
        return to.fromBase(from.toBase(value))
    }
}
