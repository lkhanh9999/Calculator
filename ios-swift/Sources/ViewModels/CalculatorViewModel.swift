import Foundation
import UIKit

enum AppTab: String, CaseIterable, Identifiable {
    case basic
    case scientific
    case currency

    var id: String { rawValue }

    var label: String {
        switch self {
        case .basic: return "Cơ bản"
        case .scientific: return "Khoa học"
        case .currency: return "Tiền tệ"
        }
    }
}

@MainActor
final class CalculatorViewModel: ObservableObject {
    @Published var expression: String = "0"
    @Published var evaluatedExpression: String = ""
    @Published var justEvaluated: Bool = false
    @Published var errorMessage: String? = nil

    @Published var activeTab: AppTab = {
        if let raw = UserDefaults.standard.string(forKey: "ios_swift_tab_v1"),
           let tab = AppTab(rawValue: raw) {
            return tab
        }
        return .basic
    }() {
        didSet { UserDefaults.standard.set(activeTab.rawValue, forKey: "ios_swift_tab_v1") }
    }

    var showScientific: Bool {
        activeTab == .scientific
    }

    @Published var angleMode: AngleMode = .deg
    @Published var secondFunc: Bool = false

    @Published var memory: Double = 0
    @Published var hasMemory: Bool = false

    @Published var history: [HistoryItem] = []

    @Published var soundEnabled: Bool = {
        if UserDefaults.standard.object(forKey: "ios_swift_sound_v1") == nil { return true }
        return UserDefaults.standard.bool(forKey: "ios_swift_sound_v1")
    }() {
        didSet {
            UserDefaults.standard.set(soundEnabled, forKey: "ios_swift_sound_v1")
            if soundEnabled {
                KeySoundPlayer.shared.prepare()
            }
        }
    }

    @Published var isDarkMode: Bool = {
        if UserDefaults.standard.object(forKey: "ios_swift_dark_v1") == nil { return true }
        return UserDefaults.standard.bool(forKey: "ios_swift_dark_v1")
    }() {
        didSet { UserDefaults.standard.set(isDarkMode, forKey: "ios_swift_dark_v1") }
    }

    // Standalone Currency & Unit Converter Tab State
    @Published var converterCategory: ConverterCategoryId = .currency
    @Published var fromUnitId: String = "VND"
    @Published var toUnitId: String = "USD"
    @Published var converterInput: String = "0"
    @Published var fxPayload: ExchangeRatesPayload? = CurrencyService.loadCachedRates()
    @Published var fxLoading: Bool = false
    @Published var fxError: String? = nil
    @Published var useCustomRate: Bool = false
    @Published var customRateText: String = ""

    @Published var copiedDisplay: Bool = false
    @Published var copiedConverted: Bool = false

    private let historyKey = "ios_swift_history_v1"
    private let operators: Set<Character> = ["+", "−", "×", "÷", "^"]
    private let lightImpact = UIImpactFeedbackGenerator(style: .light)
    private let mediumImpact = UIImpactFeedbackGenerator(style: .medium)
    private var activeHistoryId: UUID? = nil
    private var activeChainExpression: String = ""
    private var activeChainResult: String = ""

    init() {
        if let data = UserDefaults.standard.data(forKey: historyKey),
           let decoded = try? JSONDecoder().decode([HistoryItem].self, from: data) {
            self.history = decoded
        }
        lightImpact.prepare()
        mediumImpact.prepare()
        if soundEnabled {
            KeySoundPlayer.shared.prepare()
        }
        if fxPayload == nil {
            Task { await refreshRates() }
        }
    }

    private func saveHistory() {
        let trimmed = Array(history.prefix(60))
        if let encoded = try? JSONEncoder().encode(trimmed) {
            UserDefaults.standard.set(encoded, forKey: historyKey)
        }
    }

    func playFeedback(heavy: Bool = false) {
        if heavy {
            mediumImpact.impactOccurred()
            mediumImpact.prepare()
        } else {
            lightImpact.impactOccurred()
            lightImpact.prepare()
        }
        if soundEnabled {
            KeySoundPlayer.shared.play(heavy: heavy)
        }
    }

    // MARK: - Display Formatting & Live Preview

    var displayText: String {
        if justEvaluated, let num = Double(expression) {
            return MathEngine.formatNumber(num)
        }
        if expression.range(of: "^-?[0-9]+(\\.[0-9]*)?$", options: .regularExpression) != nil {
            let parts = expression.split(separator: ".", maxSplits: 1, omittingEmptySubsequences: false)
            let grouped = MathEngine.formatIntegerGrouping(String(parts[0]))
            if parts.count == 2 {
                return "\(grouped),\(parts[1])"
            }
            return grouped
        }
        return formatLiveExpression(expression)
    }

    private func formatSymbolsOnly(_ raw: String) -> String {
        raw.replacingOccurrences(of: ",", with: "")
            .replacingOccurrences(of: "sqrt(", with: "√(")
            .replacingOccurrences(of: "cbrt(", with: "∛(")
            .replacingOccurrences(of: "asin(", with: "sin⁻¹(")
            .replacingOccurrences(of: "acos(", with: "cos⁻¹(")
            .replacingOccurrences(of: "atan(", with: "tan⁻¹(")
    }

    private func formatLiveExpression(_ raw: String) -> String {
        MathEngine.formatExpressionGrouping(raw)
            .replacingOccurrences(of: "sqrt(", with: "√(")
            .replacingOccurrences(of: "cbrt(", with: "∛(")
            .replacingOccurrences(of: "asin(", with: "sin⁻¹(")
            .replacingOccurrences(of: "acos(", with: "cos⁻¹(")
            .replacingOccurrences(of: "atan(", with: "tan⁻¹(")
    }

    var livePreviewText: String? {
        if errorMessage != nil || justEvaluated { return nil }
        let checkStr = expression.hasPrefix("-") ? String(expression.dropFirst()) : expression
        let hasComplexOp = checkStr.range(
            of: "[+−×÷^()]|sin|cos|tan|ln|log|sqrt|cbrt|!|%",
            options: .regularExpression
        ) != nil
        guard hasComplexOp else { return nil }

        let balanced = balanceParens(expression)
        guard let value = try? MathEngine.evaluate(balanced, angleMode: angleMode) else {
            return nil
        }
        return MathEngine.formatNumber(value)
    }

    var activeOperator: String? {
        guard let last = expression.last, operators.contains(last) else { return nil }
        return String(last)
    }

    private func balanceParens(_ input: String) -> String {
        let opens = input.filter { $0 == "(" }.count
        let closes = input.filter { $0 == ")" }.count
        if opens > closes {
            return input + String(repeating: ")", count: opens - closes)
        }
        return input
    }

    // MARK: - Calculator Actions

    func inputDigit(_ digit: String) {
        playFeedback()
        errorMessage = nil
        if justEvaluated {
            expression = digit
            evaluatedExpression = ""
            justEvaluated = false
            return
        }
        if expression == "0" {
            expression = digit
        } else if expression.range(of: "(?:[+−×÷^(]|^)0$", options: .regularExpression) != nil {
            expression = String(expression.dropLast()) + digit
        } else {
            expression += digit
        }
    }

    func appendTripleZero() {
        playFeedback()
        errorMessage = nil
        if justEvaluated {
            justEvaluated = false
            evaluatedExpression = ""
        }
        guard expression != "0" else { return }
        if let last = expression.last, last.isNumber {
            expression += "000"
        }
    }

    func inputDecimal() {
        playFeedback()
        errorMessage = nil
        if justEvaluated {
            expression = "0."
            evaluatedExpression = ""
            justEvaluated = false
            return
        }
        let segments = expression.components(separatedBy: CharacterSet(charactersIn: "+−×÷^()"))
        if let lastSegment = segments.last, lastSegment.contains(".") {
            return
        }
        if expression.isEmpty || expression.range(of: "[+−×÷^(]$", options: .regularExpression) != nil {
            expression += "0."
        } else {
            expression += "."
        }
    }

    func inputOperator(_ op: String) {
        playFeedback()
        errorMessage = nil
        justEvaluated = false
        let clean = expression.replacingOccurrences(of: ",", with: "")
        if let last = clean.last, operators.contains(last) {
            expression = String(clean.dropLast()) + op
        } else if clean.isEmpty || clean == "(" {
            expression = op == "−" ? "-" : clean
        } else {
            expression = clean + op
        }
    }

    func clearAll() {
        playFeedback(heavy: true)
        expression = "0"
        evaluatedExpression = ""
        justEvaluated = false
        errorMessage = nil
        activeHistoryId = nil
        activeChainExpression = ""
        activeChainResult = ""
    }

    func backspace() {
        playFeedback()
        errorMessage = nil
        if justEvaluated {
            justEvaluated = false
            evaluatedExpression = ""
        }
        if expression.count <= 1 {
            expression = "0"
            return
        }
        let fnSuffixes = ["asin(", "acos(", "atan(", "sqrt(", "cbrt(", "sin(", "cos(", "tan(", "log(", "ln("]
        for fn in fnSuffixes where expression.hasSuffix(fn) {
            let trimmed = String(expression.dropLast(fn.count))
            expression = trimmed.isEmpty ? "0" : trimmed
            return
        }
        expression = String(expression.dropLast())
    }

    func inputPercent() {
        playFeedback()
        errorMessage = nil
        justEvaluated = false
        if expression.range(of: "[0-9)πe]$", options: .regularExpression) != nil {
            expression += "%"
        }
    }

    func toggleSign() {
        playFeedback()
        errorMessage = nil
        if justEvaluated {
            justEvaluated = false
            evaluatedExpression = ""
        }
        let clean = expression.replacingOccurrences(of: ",", with: "")
        if clean == "0" { return }
        if clean.range(of: "^-?[0-9.]+$", options: .regularExpression) != nil {
            expression = clean.hasPrefix("-") ? String(clean.dropFirst()) : "-\(clean)"
            return
        }
        expression = "-(\(clean))"
    }

    func inputParen(_ paren: String) {
        playFeedback()
        errorMessage = nil
        if justEvaluated && paren == "(" {
            expression = "("
            evaluatedExpression = ""
            justEvaluated = false
            return
        }
        justEvaluated = false
        if paren == "(" && expression == "0" {
            expression = "("
        } else {
            expression += paren
        }
    }

    func inputConstant(_ constant: String) {
        playFeedback()
        errorMessage = nil
        if justEvaluated {
            expression = constant
            evaluatedExpression = ""
            justEvaluated = false
            return
        }
        expression = expression == "0" ? constant : expression + constant
    }

    func inputFunction(_ fn: String) {
        playFeedback()
        errorMessage = nil
        switch fn {
        case "x2":
            applyPostfixPower("^2")
        case "x3":
            applyPostfixPower("^3")
        case "ex":
            if justEvaluated || expression == "0" {
                expression = "e^"
                justEvaluated = false
            } else {
                expression += "e^"
            }
        case "10x":
            if justEvaluated || expression == "0" {
                expression = "10^"
                justEvaluated = false
            } else {
                expression += "10^"
            }
        case "inv":
            justEvaluated = false
            expression = expression == "0" ? "1÷" : "1÷(\(expression))"
        case "fact":
            justEvaluated = false
            expression += "!"
        default:
            if justEvaluated {
                justEvaluated = false
                evaluatedExpression = ""
                expression = "\(fn)(\(expression.replacingOccurrences(of: ",", with: "")))"
            } else {
                expression = expression == "0" ? "\(fn)(" : "\(expression)\(fn)("
            }
        }
    }

    private func applyPostfixPower(_ suffix: String) {
        if justEvaluated {
            justEvaluated = false
            evaluatedExpression = ""
            expression = expression.replacingOccurrences(of: ",", with: "") + suffix
        } else {
            expression += suffix
        }
    }

    func inputRandom() {
        playFeedback()
        errorMessage = nil
        let randVal = String(format: "%.6f", Double.random(in: 0..<1))
        if justEvaluated || expression == "0" {
            expression = randVal
            justEvaluated = false
            evaluatedExpression = ""
        } else {
            expression += randVal
        }
    }

    func inputScientificExp() {
        playFeedback()
        errorMessage = nil
        justEvaluated = false
        if expression.range(of: "[0-9)]$", options: .regularExpression) != nil {
            expression += "×10^"
        }
    }

    func evaluate() {
        playFeedback(heavy: true)
        let clean = expression.replacingOccurrences(of: ",", with: "")
        let balanced = balanceParens(clean)
        do {
            let result = try MathEngine.evaluate(balanced, angleMode: angleMode)
            let rawResult: String
            if result == 0 {
                rawResult = "0"
            } else if result.isFinite && result.rounded() == result && abs(result) < 1e14 {
                rawResult = String(format: "%.0f", result)
            } else {
                rawResult = String(result)
            }

            let symbolExpr = formatSymbolsOnly(balanced)
            evaluatedExpression = formatLiveExpression(balanced)
            expression = rawResult
            justEvaluated = true
            errorMessage = nil

            if balanced != rawResult {
                if let activeId = activeHistoryId,
                   let first = history.first,
                   first.id == activeId {
                    let mergedExpr = mergeChainedExpression(
                        prevExpr: activeChainExpression,
                        prevResult: activeChainResult,
                        currentExpr: symbolExpr
                    )
                    let updated = HistoryItem(
                        id: activeId,
                        expression: mergedExpr,
                        result: rawResult
                    )
                    history[0] = updated
                    activeChainExpression = mergedExpr
                    activeChainResult = rawResult
                } else {
                    let item = HistoryItem(
                        expression: symbolExpr,
                        result: rawResult
                    )
                    history.insert(item, at: 0)
                    if history.count > 60 {
                        history = Array(history.prefix(60))
                    }
                    activeHistoryId = item.id
                    activeChainExpression = symbolExpr
                    activeChainResult = rawResult
                }
                saveHistory()
            }
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    private func hasTopLevelAddSub(_ expr: String) -> Bool {
        var depth = 0
        for (idx, ch) in expr.enumerated() {
            if ch == "(" {
                depth += 1
            } else if ch == ")" {
                depth = max(0, depth - 1)
            } else if depth == 0 && idx > 0 && (ch == "+" || ch == "−" || ch == "-") {
                return true
            }
        }
        return false
    }

    private func mergeChainedExpression(prevExpr: String, prevResult: String, currentExpr: String) -> String {
        guard !prevExpr.isEmpty,
              !prevResult.isEmpty,
              currentExpr.hasPrefix(prevResult),
              currentExpr.count > prevResult.count else {
            return currentExpr
        }
        let suffix = String(currentExpr.dropFirst(prevResult.count))
        guard let firstChar = suffix.first else {
            return currentExpr
        }
        let continuationChars: Set<Character> = ["+", "−", "-", "×", "÷", "^", "!", "%"]
        guard continuationChars.contains(firstChar) else {
            return currentExpr
        }
        let highPrecedence: Set<Character> = ["×", "÷", "^", "!", "%"]
        if highPrecedence.contains(firstChar) && hasTopLevelAddSub(prevExpr) {
            return "(\(prevExpr))\(suffix)"
        }
        return "\(prevExpr)\(suffix)"
    }

    func memoryAction(_ action: String) {
        playFeedback()
        switch action {
        case "MC":
            memory = 0
            hasMemory = false
        case "MR":
            guard hasMemory else { return }
            let memStr = String(memory)
            errorMessage = nil
            if justEvaluated || expression == "0" {
                expression = memStr
                justEvaluated = false
            } else {
                expression += memStr
            }
        case "M+", "M-":
            do {
                let current = try MathEngine.evaluate(expression, angleMode: angleMode)
                memory = action == "M+" ? memory + current : memory - current
                hasMemory = true
            } catch {
                errorMessage = "Không thể lưu giá trị lỗi"
            }
        default:
            break
        }
    }

    func copyDisplay() {
        UIPasteboard.general.string = MathEngine.unformatDisplayNumber(displayText)
        copiedDisplay = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { [weak self] in
            self?.copiedDisplay = false
        }
    }

    func selectHistoryItem(_ item: HistoryItem) {
        playFeedback()
        expression = MathEngine.parseStoredResult(item.result)
        evaluatedExpression = formatLiveExpression(item.expression)
        justEvaluated = true
        errorMessage = nil
        activeHistoryId = nil
        activeChainExpression = ""
        activeChainResult = ""
        if activeTab == .currency {
            activeTab = .basic
        }
    }

    func deleteHistoryItem(_ item: HistoryItem) {
        if item.id == activeHistoryId {
            activeHistoryId = nil
            activeChainExpression = ""
            activeChainResult = ""
        }
        history.removeAll { $0.id == item.id }
        saveHistory()
    }

    func clearHistory() {
        activeHistoryId = nil
        activeChainExpression = ""
        activeChainResult = ""
        history.removeAll()
        saveHistory()
    }

    // MARK: - Standalone Currency & Unit Converter Tab

    var converterNumericValue: Double {
        if converterInput.isEmpty || converterInput == "-" {
            return 0
        }
        return Double(converterInput) ?? 0
    }

    var formattedConverterInput: String {
        if converterInput.isEmpty { return "0" }
        let isNeg = converterInput.hasPrefix("-")
        let unsigned = isNeg ? String(converterInput.dropFirst()) : converterInput
        let parts = unsigned.split(separator: ".", maxSplits: 1, omittingEmptySubsequences: false)
        let intPart = parts.first.map(String.init) ?? "0"
        let grouped = MathEngine.formatIntegerGrouping(intPart.isEmpty ? "0" : intPart)
        let prefix = isNeg ? "-" : ""
        if parts.count == 2 {
            return "\(prefix)\(grouped),\(parts[1])"
        }
        return "\(prefix)\(grouped)"
    }

    var customRateValue: Double? {
        let cleaned = MathEngine.parseStoredResult(customRateText)
        guard let v = Double(cleaned), v > 0, v.isFinite else { return nil }
        return v
    }

    var convertedNumericValue: Double? {
        let input = converterNumericValue
        if converterCategory == .currency {
            if input == 0 {
                return 0
            }
            if useCustomRate, let custom = customRateValue {
                return input * custom
            }
            guard let rates = fxPayload?.rates else { return nil }
            return CurrencyService.convert(amount: input, from: fromUnitId, to: toUnitId, rates: rates)
        }
        return UnitConverter.convert(category: converterCategory, fromId: fromUnitId, toId: toUnitId, value: input)
    }

    var convertedOutputDisplay: String {
        guard let value = convertedNumericValue else { return "—" }
        if converterCategory == .currency {
            return CurrencyService.formatAmount(value, currencyCode: toUnitId)
        }
        return MathEngine.formatNumber(value)
    }

    var fromUnitSymbol: String {
        if converterCategory == .currency {
            return CurrencyService.currencyInfo(for: fromUnitId).symbol
        }
        return UnitConverter.units(for: converterCategory).first(where: { $0.id == fromUnitId })?.symbol ?? fromUnitId
    }

    var toUnitSymbol: String {
        if converterCategory == .currency {
            return CurrencyService.currencyInfo(for: toUnitId).symbol
        }
        return UnitConverter.units(for: converterCategory).first(where: { $0.id == toUnitId })?.symbol ?? toUnitId
    }

    var rateSummaryText: String? {
        guard converterCategory == .currency else { return nil }
        if useCustomRate, let custom = customRateValue {
            return "1 \(fromUnitId) = \(CurrencyService.formatAmount(custom, currencyCode: toUnitId)) \(toUnitId) (Tùy chỉnh)"
        }
        guard let rates = fxPayload?.rates else { return nil }
        if fromUnitId == "VND" && toUnitId != "VND",
           let oneInVnd = CurrencyService.convert(amount: 1, from: toUnitId, to: "VND", rates: rates) {
            return "1 \(toUnitId) = \(CurrencyService.formatAmount(oneInVnd, currencyCode: "VND")) VND"
        }
        if let direct = CurrencyService.convert(amount: 1, from: fromUnitId, to: toUnitId, rates: rates) {
            return "1 \(fromUnitId) = \(CurrencyService.formatAmount(direct, currencyCode: toUnitId)) \(toUnitId)"
        }
        return nil
    }

    func converterKeyPress(_ key: String) {
        playFeedback()
        switch key {
        case "AC":
            converterInput = "0"
        case "⌫":
            if converterInput.count <= 1 || (converterInput.count == 2 && converterInput.hasPrefix("-")) {
                converterInput = "0"
            } else {
                converterInput = String(converterInput.dropLast())
            }
        case "000":
            if converterInput == "0" { return }
            if converterInput.count + 3 <= 15 {
                converterInput += "000"
            }
        case "±":
            guard converterCategory == .temperature else { return }
            if converterInput.hasPrefix("-") {
                converterInput = String(converterInput.dropFirst())
            } else if converterInput != "0" {
                converterInput = "-\(converterInput)"
            }
        case ".":
            if !converterInput.contains(".") {
                converterInput += "."
            }
        default:
            if converterInput == "0" {
                converterInput = key
            } else if converterInput.count < 15 {
                converterInput += key
            }
        }
    }

    func switchConverterCategory(_ next: ConverterCategoryId) {
        playFeedback()
        converterCategory = next
        if next == .currency {
            fromUnitId = "VND"
            toUnitId = "USD"
            converterInput = "0"
        } else {
            let list = UnitConverter.units(for: next)
            if list.count >= 2 {
                fromUnitId = list[0].id
                toUnitId = list[1].id
            }
            converterInput = "0"
        }
    }

    func swapConverterUnits() {
        playFeedback()
        let temp = fromUnitId
        fromUnitId = toUnitId
        toUnitId = temp
    }

    func copyConvertedResult() {
        guard convertedOutputDisplay != "—" else { return }
        UIPasteboard.general.string = MathEngine.unformatDisplayNumber(convertedOutputDisplay)
        copiedConverted = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { [weak self] in
            self?.copiedConverted = false
        }
    }

    func refreshRates() async {
        fxLoading = true
        fxError = nil
        do {
            fxPayload = try await CurrencyService.fetchLiveRates()
        } catch {
            fxError = error.localizedDescription
        }
        fxLoading = false
    }
}
