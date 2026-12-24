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
    static let supportedCurrencies: [CurrencyInfo] = [
        CurrencyInfo(code: "VND", name: "Việt Nam Đồng", symbol: "₫"),
        CurrencyInfo(code: "USD", name: "Đô la Mỹ", symbol: "$"),
        CurrencyInfo(code: "EUR", name: "Euro", symbol: "€"),
        CurrencyInfo(code: "JPY", name: "Yên Nhật", symbol: "¥"),
        CurrencyInfo(code: "KRW", name: "Won Hàn Quốc", symbol: "₩"),
        CurrencyInfo(code: "GBP", name: "Bảng Anh", symbol: "£"),
        CurrencyInfo(code: "CNY", name: "Nhân dân tệ", symbol: "¥"),
        CurrencyInfo(code: "SGD", name: "Đô la Singapore", symbol: "S$"),
        CurrencyInfo(code: "THB", name: "Baht Thái", symbol: "฿"),
        CurrencyInfo(code: "AUD", name: "Đô la Úc", symbol: "A$")
    ]

    private static let storageKey = "ios_swift_fx_rates_v1"
    private static let apiURL = URL(string: "https://open.er-api.com/v6/latest/USD")!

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

    static func convert(amount: Double, from: String, to: String, rates: [String: Double]) -> Double? {
        guard let fromRate = rates[from], let toRate = rates[to], fromRate != 0 else {
            return nil
        }
        return (amount / fromRate) * toRate
    }

    static func formatAmount(_ value: Double, currencyCode: String) -> String {
        guard value.isFinite else { return "0" }
        let decimals = (currencyCode == "VND" || currencyCode == "JPY" || currencyCode == "KRW") ? 0 : 4
        let formatter = NumberFormatter()
        formatter.numberStyle = .decimal
        formatter.locale = Locale(identifier: "en_US")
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
