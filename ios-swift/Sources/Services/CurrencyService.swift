import Foundation

struct CurrencyInfo: Identifiable, Hashable {
    let code: String
    let name: String
    let symbol: String

    var id: String { code }
}

struct ExchangeRatesPayload: Codable {
    let base: String
    let rates: [String: Double]
    let updatedAtUnix: TimeInterval
    let fetchedAt: TimeInterval
}

private struct ExchangeAPIResponse: Decodable {
    let result: String?
    let time_last_update_unix: TimeInterval?
    let rates: [String: Double]?
}

enum CurrencyService {
    static let worldCurrencies: [CurrencyInfo] = [
        // Phổ biến & Đông Nam Á
        CurrencyInfo(code: "VND", name: "Việt Nam Đồng", symbol: "₫"),
        CurrencyInfo(code: "USD", name: "Đô la Mỹ", symbol: "$"),
        CurrencyInfo(code: "EUR", name: "Euro (Pháp & Châu Âu)", symbol: "€"),
        CurrencyInfo(code: "JPY", name: "Yên Nhật", symbol: "¥"),
        CurrencyInfo(code: "KRW", name: "Won Hàn Quốc", symbol: "₩"),
        CurrencyInfo(code: "CNY", name: "Nhân dân tệ Trung Quốc", symbol: "¥"),
        CurrencyInfo(code: "GBP", name: "Bảng Anh", symbol: "£"),
        CurrencyInfo(code: "SGD", name: "Đô la Singapore", symbol: "S$"),
        CurrencyInfo(code: "THB", name: "Baht Thái Lan", symbol: "฿"),
        CurrencyInfo(code: "AUD", name: "Đô la Úc", symbol: "A$"),
        CurrencyInfo(code: "CAD", name: "Đô la Canada", symbol: "C$"),
        CurrencyInfo(code: "CHF", name: "Franc Thụy Sĩ", symbol: "Fr"),
        CurrencyInfo(code: "FRF", name: "Franc Pháp", symbol: "₣"),
        CurrencyInfo(code: "TWD", name: "Đài tệ mới (Đài Loan)", symbol: "NT$"),
        CurrencyInfo(code: "HKD", name: "Đô la Hồng Kông", symbol: "HK$"),
        CurrencyInfo(code: "MYR", name: "Ringgit Malaysia", symbol: "RM"),
        CurrencyInfo(code: "IDR", name: "Rupiah Indonesia", symbol: "Rp"),
        CurrencyInfo(code: "PHP", name: "Peso Philippines", symbol: "₱"),
        CurrencyInfo(code: "LAK", name: "Kíp Lào", symbol: "₭"),
        CurrencyInfo(code: "KHR", name: "Riel Campuchia", symbol: "៛"),
        CurrencyInfo(code: "MMK", name: "Kyat Myanmar", symbol: "Ks"),
        CurrencyInfo(code: "BND", name: "Đô la Brunei", symbol: "B$"),
        CurrencyInfo(code: "INR", name: "Rupee Ấn Độ", symbol: "₹"),
        CurrencyInfo(code: "RUB", name: "Rúp Nga", symbol: "₽"),
        CurrencyInfo(code: "NZD", name: "Đô la New Zealand", symbol: "NZ$"),
        CurrencyInfo(code: "AED", name: "Dirham UAE", symbol: "د.إ"),
        CurrencyInfo(code: "SAR", name: "Riyal Ả Rập Xê Út", symbol: "﷼"),

        // Toàn bộ tiền tệ các quốc gia & vùng lãnh thổ trên thế giới (A–Z)
        CurrencyInfo(code: "AFN", name: "Afghani Afghanistan", symbol: "؋"),
        CurrencyInfo(code: "ALL", name: "Lek Albania", symbol: "L"),
        CurrencyInfo(code: "AMD", name: "Dram Armenia", symbol: "֏"),
        CurrencyInfo(code: "ANG", name: "Guilder Antille thuộc Hà Lan", symbol: "ƒ"),
        CurrencyInfo(code: "AOA", name: "Kwanza Angola", symbol: "Kz"),
        CurrencyInfo(code: "ARS", name: "Peso Argentina", symbol: "$"),
        CurrencyInfo(code: "AWG", name: "Florin Aruba", symbol: "ƒ"),
        CurrencyInfo(code: "AZN", name: "Manat Azerbaijan", symbol: "₼"),
        CurrencyInfo(code: "BAM", name: "Mark Bosnia & Herzegovina", symbol: "KM"),
        CurrencyInfo(code: "BBD", name: "Đô la Barbados", symbol: "Bds$"),
        CurrencyInfo(code: "BDT", name: "Taka Bangladesh", symbol: "৳"),
        CurrencyInfo(code: "BGN", name: "Lev Bulgaria", symbol: "лв"),
        CurrencyInfo(code: "BHD", name: "Dinar Bahrain", symbol: ".د.ب"),
        CurrencyInfo(code: "BIF", name: "Franc Burundi", symbol: "FBu"),
        CurrencyInfo(code: "BMD", name: "Đô la Bermuda", symbol: "$"),
        CurrencyInfo(code: "BOB", name: "Boliviano Bolivia", symbol: "Bs."),
        CurrencyInfo(code: "BRL", name: "Real Brazil", symbol: "R$"),
        CurrencyInfo(code: "BSD", name: "Đô la Bahamas", symbol: "$"),
        CurrencyInfo(code: "BTN", name: "Ngultrum Bhutan", symbol: "Nu."),
        CurrencyInfo(code: "BWP", name: "Pula Botswana", symbol: "P"),
        CurrencyInfo(code: "BYN", name: "Rúp Belarus", symbol: "Br"),
        CurrencyInfo(code: "BZD", name: "Đô la Belize", symbol: "BZ$"),
        CurrencyInfo(code: "CDF", name: "Franc Congo", symbol: "FC"),
        CurrencyInfo(code: "CLP", name: "Peso Chile", symbol: "$"),
        CurrencyInfo(code: "COP", name: "Peso Colombia", symbol: "$"),
        CurrencyInfo(code: "CRC", name: "Colón Costa Rica", symbol: "₡"),
        CurrencyInfo(code: "CUP", name: "Peso Cuba", symbol: "$"),
        CurrencyInfo(code: "CVE", name: "Escudo Cabo Verde", symbol: "$"),
        CurrencyInfo(code: "CZK", name: "Koruna Cộng hòa Séc", symbol: "Kč"),
        CurrencyInfo(code: "DJF", name: "Franc Djibouti", symbol: "Fdj"),
        CurrencyInfo(code: "DKK", name: "Krone Đan Mạch", symbol: "kr"),
        CurrencyInfo(code: "DOP", name: "Peso Cộng hòa Dominica", symbol: "RD$"),
        CurrencyInfo(code: "DZD", name: "Dinar Algeria", symbol: "د.ج"),
        CurrencyInfo(code: "EGP", name: "Bảng Ai Cập", symbol: "E£"),
        CurrencyInfo(code: "ERN", name: "Nakfa Eritrea", symbol: "Nfk"),
        CurrencyInfo(code: "ETB", name: "Birr Ethiopia", symbol: "Br"),
        CurrencyInfo(code: "FJD", name: "Đô la Fiji", symbol: "FJ$"),
        CurrencyInfo(code: "FKP", name: "Bảng Quần đảo Falkland", symbol: "£"),
        CurrencyInfo(code: "FOK", name: "Króna Quần đảo Faroe", symbol: "kr"),
        CurrencyInfo(code: "GEL", name: "Lari Georgia", symbol: "₾"),
        CurrencyInfo(code: "GGP", name: "Bảng Guernsey", symbol: "£"),
        CurrencyInfo(code: "GHS", name: "Cedi Ghana", symbol: "₵"),
        CurrencyInfo(code: "GIP", name: "Bảng Gibraltar", symbol: "£"),
        CurrencyInfo(code: "GMD", name: "Dalasi Gambia", symbol: "D"),
        CurrencyInfo(code: "GNF", name: "Franc Guinea", symbol: "FG"),
        CurrencyInfo(code: "GTQ", name: "Quetzal Guatemala", symbol: "Q"),
        CurrencyInfo(code: "GYD", name: "Đô la Guyana", symbol: "$"),
        CurrencyInfo(code: "HNL", name: "Lempira Honduras", symbol: "L"),
        CurrencyInfo(code: "HRK", name: "Kuna Croatia", symbol: "kn"),
        CurrencyInfo(code: "HTG", name: "Gourde Haiti", symbol: "G"),
        CurrencyInfo(code: "HUF", name: "Forint Hungary", symbol: "Ft"),
        CurrencyInfo(code: "ILS", name: "Shekel Mới Israel", symbol: "₪"),
        CurrencyInfo(code: "IMP", name: "Bảng Đảo Man", symbol: "£"),
        CurrencyInfo(code: "IQD", name: "Dinar Iraq", symbol: "ع.د"),
        CurrencyInfo(code: "IRR", name: "Rial Iran", symbol: "﷼"),
        CurrencyInfo(code: "ISK", name: "Króna Iceland", symbol: "kr"),
        CurrencyInfo(code: "JEP", name: "Bảng Jersey", symbol: "£"),
        CurrencyInfo(code: "JMD", name: "Đô la Jamaica", symbol: "J$"),
        CurrencyInfo(code: "JOD", name: "Dinar Jordan", symbol: "د.ا"),
        CurrencyInfo(code: "KES", name: "Shilling Kenya", symbol: "KSh"),
        CurrencyInfo(code: "KGS", name: "Som Kyrgyzstan", symbol: "с"),
        CurrencyInfo(code: "KID", name: "Đô la Kiribati", symbol: "$"),
        CurrencyInfo(code: "KMF", name: "Franc Comoros", symbol: "CF"),
        CurrencyInfo(code: "KWD", name: "Dinar Kuwait", symbol: "د.ك"),
        CurrencyInfo(code: "KYD", name: "Đô la Quần đảo Cayman", symbol: "$"),
        CurrencyInfo(code: "KZT", name: "Tenge Kazakhstan", symbol: "₸"),
        CurrencyInfo(code: "LBP", name: "Bảng Li-băng", symbol: "ل.ل"),
        CurrencyInfo(code: "LKR", name: "Rupee Sri Lanka", symbol: "Rs"),
        CurrencyInfo(code: "LRD", name: "Đô la Liberia", symbol: "$"),
        CurrencyInfo(code: "LSL", name: "Loti Lesotho", symbol: "L"),
        CurrencyInfo(code: "LYD", name: "Dinar Libya", symbol: "ل.د"),
        CurrencyInfo(code: "MAD", name: "Dirham Maroc", symbol: "د.م."),
        CurrencyInfo(code: "MDL", name: "Leu Moldova", symbol: "L"),
        CurrencyInfo(code: "MGA", name: "Ariary Madagascar", symbol: "Ar"),
        CurrencyInfo(code: "MKD", name: "Denar Bắc Macedonia", symbol: "ден"),
        CurrencyInfo(code: "MNT", name: "Tugrik Mông Cổ", symbol: "₮"),
        CurrencyInfo(code: "MOP", name: "Pataca Ma Cao", symbol: "MOP$"),
        CurrencyInfo(code: "MRU", name: "Ouguiya Mauritania", symbol: "UM"),
        CurrencyInfo(code: "MUR", name: "Rupee Mauritius", symbol: "₨"),
        CurrencyInfo(code: "MVR", name: "Rufiyaa Maldives", symbol: "Rf"),
        CurrencyInfo(code: "MWK", name: "Kwacha Malawi", symbol: "MK"),
        CurrencyInfo(code: "MXN", name: "Peso Mexico", symbol: "Mex$"),
        CurrencyInfo(code: "MZN", name: "Metical Mozambique", symbol: "MT"),
        CurrencyInfo(code: "NAD", name: "Đô la Namibia", symbol: "$"),
        CurrencyInfo(code: "NGN", name: "Naira Nigeria", symbol: "₦"),
        CurrencyInfo(code: "NIO", name: "Córdoba Nicaragua", symbol: "C$"),
        CurrencyInfo(code: "NOK", name: "Krone Na Uy", symbol: "kr"),
        CurrencyInfo(code: "NPR", name: "Rupee Nepal", symbol: "₨"),
        CurrencyInfo(code: "OMR", name: "Rial Oman", symbol: "﷼"),
        CurrencyInfo(code: "PAB", name: "Balboa Panama", symbol: "B/."),
        CurrencyInfo(code: "PEN", name: "Sol Peru", symbol: "S/"),
        CurrencyInfo(code: "PGK", name: "Kina Papua New Guinea", symbol: "K"),
        CurrencyInfo(code: "PKR", name: "Rupee Pakistan", symbol: "₨"),
        CurrencyInfo(code: "PLN", name: "Złoty Ba Lan", symbol: "zł"),
        CurrencyInfo(code: "PYG", name: "Guaraní Paraguay", symbol: "₲"),
        CurrencyInfo(code: "QAR", name: "Riyal Qatar", symbol: "﷼"),
        CurrencyInfo(code: "RON", name: "Leu Romania", symbol: "lei"),
        CurrencyInfo(code: "RSD", name: "Dinar Serbia", symbol: "дин."),
        CurrencyInfo(code: "RWF", name: "Franc Rwanda", symbol: "FRw"),
        CurrencyInfo(code: "SBD", name: "Đô la Quần đảo Solomon", symbol: "$"),
        CurrencyInfo(code: "SCR", name: "Rupee Seychelles", symbol: "₨"),
        CurrencyInfo(code: "SDG", name: "Bảng Sudan", symbol: "ج.س."),
        CurrencyInfo(code: "SEK", name: "Krona Thụy Điển", symbol: "kr"),
        CurrencyInfo(code: "SHP", name: "Bảng Saint Helena", symbol: "£"),
        CurrencyInfo(code: "SLE", name: "Leone Sierra Leone", symbol: "Le"),
        CurrencyInfo(code: "SLL", name: "Leone Sierra Leone (cũ)", symbol: "Le"),
        CurrencyInfo(code: "SOS", name: "Shilling Somalia", symbol: "Sh"),
        CurrencyInfo(code: "SRD", name: "Đô la Suriname", symbol: "$"),
        CurrencyInfo(code: "SSP", name: "Bảng Nam Sudan", symbol: "£"),
        CurrencyInfo(code: "STN", name: "Dobra São Tomé & Príncipe", symbol: "Db"),
        CurrencyInfo(code: "SYP", name: "Bảng Syria", symbol: "£"),
        CurrencyInfo(code: "SZL", name: "Lilangeni Eswatini", symbol: "L"),
        CurrencyInfo(code: "TJS", name: "Somoni Tajikistan", symbol: "SM"),
        CurrencyInfo(code: "TMT", name: "Manat Turkmenistan", symbol: "m"),
        CurrencyInfo(code: "TND", name: "Dinar Tunisia", symbol: "د.ت"),
        CurrencyInfo(code: "TOP", name: "Paʻanga Tonga", symbol: "T$"),
        CurrencyInfo(code: "TRY", name: "Lira Thổ Nhĩ Kỳ", symbol: "₺"),
        CurrencyInfo(code: "TTD", name: "Đô la Trinidad & Tobago", symbol: "TT$"),
        CurrencyInfo(code: "TVD", name: "Đô la Tuvalu", symbol: "$"),
        CurrencyInfo(code: "TZS", name: "Shilling Tanzania", symbol: "TSh"),
        CurrencyInfo(code: "UAH", name: "Hryvnia Ukraina", symbol: "₴"),
        CurrencyInfo(code: "UGX", name: "Shilling Uganda", symbol: "USh"),
        CurrencyInfo(code: "UYU", name: "Peso Uruguay", symbol: "$U"),
        CurrencyInfo(code: "UZS", name: "Som Uzbekistan", symbol: "so'm"),
        CurrencyInfo(code: "VES", name: "Bolívar Venezuela", symbol: "Bs."),
        CurrencyInfo(code: "VUV", name: "Vatu Vanuatu", symbol: "VT"),
        CurrencyInfo(code: "WST", name: "Tala Samoa", symbol: "WS$"),
        CurrencyInfo(code: "XAF", name: "Franc CFA Trung Phi", symbol: "FCFA"),
        CurrencyInfo(code: "XCD", name: "Đô la Đông Caribe", symbol: "EC$"),
        CurrencyInfo(code: "XCG", name: "Guilder Caribe", symbol: "Cg"),
        CurrencyInfo(code: "XDR", name: "Quyền rút vốn đặc biệt (IMF)", symbol: "SDR"),
        CurrencyInfo(code: "XOF", name: "Franc CFA Tây Phi", symbol: "CFA"),
        CurrencyInfo(code: "XPF", name: "Franc CFP (Lãnh thổ Pháp)", symbol: "₣"),
        CurrencyInfo(code: "YER", name: "Rial Yemen", symbol: "﷼"),
        CurrencyInfo(code: "ZAR", name: "Rand Nam Phi", symbol: "R"),
        CurrencyInfo(code: "ZMW", name: "Kwacha Zambia", symbol: "ZK"),
        CurrencyInfo(code: "ZWL", name: "Đô la Zimbabwe", symbol: "Z$")
    ]

    static let supportedCurrencies: [CurrencyInfo] = worldCurrencies

    private static let zeroDecimalCodes: Set<String> = [
        "VND", "JPY", "KRW", "LAK", "KHR", "IDR", "CLP", "PYG", "ISK",
        "HUF", "RWF", "UGX", "BIF", "DJF", "GNF", "KMF", "MGA", "VUV",
        "XAF", "XOF", "XPF", "IRR", "IQD", "LBP", "UZS"
    ]

    private static let storageKey = "ios_swift_fx_rates_v1"
    private static let apiURL = URL(string: "https://open.er-api.com/v6/latest/USD")!

    static func currencyInfo(for code: String) -> CurrencyInfo {
        if let found = worldCurrencies.first(where: { $0.code == code }) {
            return found
        }
        let localized = Locale(identifier: "vi_VN").localizedString(forCurrencyCode: code) ?? code
        return CurrencyInfo(code: code, name: localized, symbol: code)
    }

    static func allCurrencies(from rates: [String: Double]?) -> [CurrencyInfo] {
        guard let rates = rates else { return worldCurrencies }
        var list = worldCurrencies
        var existing = Set(list.map { $0.code })
        var extras: [CurrencyInfo] = []

        for code in rates.keys where !existing.contains(code) {
            extras.append(currencyInfo(for: code))
            existing.insert(code)
        }
        extras.sort { $0.code < $1.code }
        list.append(contentsOf: extras)
        return list
    }

    static func loadCachedRates() -> ExchangeRatesPayload? {
        guard let data = UserDefaults.standard.data(forKey: storageKey),
              let payload = try? JSONDecoder().decode(ExchangeRatesPayload.self, from: data),
              payload.rates["VND"] != nil else {
            return nil
        }
        return payload
    }

    static func fetchLiveRates() async throws -> ExchangeRatesPayload {
        var request = URLRequest(url: apiURL)
        request.cachePolicy = .reloadIgnoringLocalCacheData
        request.timeoutInterval = 12

        let (data, response) = try await URLSession.shared.data(for: request)
        if let http = response as? HTTPURLResponse, !(200...299).contains(http.statusCode) {
            throw NSError(domain: "CurrencyService", code: http.statusCode, userInfo: [
                NSLocalizedDescriptionKey: "Không thể tải tỷ giá (HTTP \(http.statusCode))"
            ])
        }

        let decoded = try JSONDecoder().decode(ExchangeAPIResponse.self, from: data)
        guard decoded.result == "success", let rates = decoded.rates, rates["VND"] != nil else {
            throw NSError(domain: "CurrencyService", code: -1, userInfo: [
                NSLocalizedDescriptionKey: "Dữ liệu tỷ giá không hợp lệ"
            ])
        }

        let payload = ExchangeRatesPayload(
            base: "USD",
            rates: rates,
            updatedAtUnix: decoded.time_last_update_unix ?? Date().timeIntervalSince1970,
            fetchedAt: Date().timeIntervalSince1970
        )

        if let encoded = try? JSONEncoder().encode(payload) {
            UserDefaults.standard.set(encoded, forKey: storageKey)
        }

        return payload
    }

    private static let eurToFrfRate = 6.55957

    private static func effectiveRate(for code: String, rates: [String: Double]) -> Double? {
        if let direct = rates[code], direct > 0 {
            return direct
        }
        if code == "FRF", let eur = rates["EUR"], eur > 0 {
            return eur * eurToFrfRate
        }
        return nil
    }

    static func convert(amount: Double, from: String, to: String, rates: [String: Double]) -> Double? {
        guard let fromRate = effectiveRate(for: from, rates: rates),
              let toRate = effectiveRate(for: to, rates: rates),
              fromRate != 0 else {
            return nil
        }
        return (amount / fromRate) * toRate
    }

    static func formatAmount(_ value: Double, currencyCode: String) -> String {
        guard value.isFinite else { return "0" }
        let decimals = zeroDecimalCodes.contains(currencyCode) ? 0 : 4
        let formatter = NumberFormatter()
        formatter.numberStyle = .decimal
        formatter.locale = Locale(identifier: "vi_VN")
        formatter.groupingSeparator = "."
        formatter.decimalSeparator = ","
        formatter.minimumFractionDigits = 0
        formatter.maximumFractionDigits = decimals

        let factor = pow(10.0, Double(decimals))
        let rounded = (value * factor).rounded() / factor
        if rounded == 0 && value > 0 {
            formatter.minimumFractionDigits = 2
            formatter.maximumFractionDigits = 6
            return formatter.string(from: NSNumber(value: value)) ?? "0"
        }
        return formatter.string(from: NSNumber(value: rounded)) ?? "0"
    }
}
