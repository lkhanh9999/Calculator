import Foundation

enum AngleMode: String, Codable {
    case deg
    case rad
}

enum MathError: LocalizedError {
    case invalidNumber
    case divisionByZero
    case domainError(String)
    case syntaxError(String)

    var errorDescription: String? {
        switch self {
        case .invalidNumber:
            return "Số không hợp lệ"
        case .divisionByZero:
            return "Không thể chia cho 0"
        case .domainError(let msg):
            return msg
        case .syntaxError(let msg):
            return msg
        }
    }
}

private enum Token {
    case number(Double)
    case op(Character)
    case function(String)
    case leftParen
    case rightParen
    case postfix(Character)

    var producesValue: Bool {
        switch self {
        case .number, .rightParen, .postfix:
            return true
        default:
            return false
        }
    }

    var startsValue: Bool {
        switch self {
        case .number, .leftParen, .function:
            return true
        default:
            return false
        }
    }
}

enum MathEngine {
    private static let supportedFunctions: Set<String> = [
        "sin", "cos", "tan",
        "asin", "acos", "atan",
        "sinh", "cosh", "tanh",
        "ln", "log", "sqrt", "cbrt", "abs"
    ]

    static func cleanPrecision(_ value: Double) -> Double {
        guard value.isFinite else { return value }
        if abs(value) < 1e-14 { return 0 }
        let formatted = String(format: "%.14g", value)
        return Double(formatted) ?? value
    }

    static func formatNumber(_ value: Double) -> String {
        if value.isNaN { return "Lỗi" }
        if !value.isFinite { return value > 0 ? "∞" : "-∞" }

        let cleaned = cleanPrecision(value)
        if cleaned == 0 { return "0" }

        let absVal = abs(cleaned)
        if absVal >= 1e14 || (absVal > 0 && absVal < 1e-7) {
            let expStr = String(format: "%.6e", cleaned)
            return expStr.replacingOccurrences(of: "\\.?0+e", with: "e", options: .regularExpression)
        }

        let str = String(format: "%.14g", cleaned)
        if str.contains("e") || str.contains("E") {
            return str
        }
        let parts = str.split(separator: ".", maxSplits: 1, omittingEmptySubsequences: false)
        let intPart = String(parts[0])
        let groupedInt = formatIntegerGrouping(intPart)
        if parts.count == 2 {
            return "\(groupedInt),\(parts[1])"
        }
        return groupedInt
    }

    static func formatIntegerGrouping(_ intString: String) -> String {
        let isNegative = intString.hasPrefix("-")
        let digits = isNegative ? String(intString.dropFirst()) : intString
        var result = ""
        for (index, ch) in digits.reversed().enumerated() {
            if index > 0 && index % 3 == 0 {
                result.append(".")
            }
            result.append(ch)
        }
        let grouped = String(result.reversed())
        return isNegative ? "-\(grouped)" : grouped
    }

    static func unformatDisplayNumber(_ display: String) -> String {
        display
            .replacingOccurrences(of: ".", with: "")
            .replacingOccurrences(of: ",", with: ".")
    }

    static func parseStoredResult(_ raw: String) -> String {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.contains(".") && trimmed.contains(",") {
            if let lastComma = trimmed.lastIndex(of: ","),
               let lastDot = trimmed.lastIndex(of: "."),
               lastComma > lastDot {
                return trimmed
                    .replacingOccurrences(of: ".", with: "")
                    .replacingOccurrences(of: ",", with: ".")
            }
            return trimmed.replacingOccurrences(of: ",", with: "")
        }
        if trimmed.contains(",") {
            if trimmed.range(of: "^-?[0-9]{1,3}(,[0-9]{3})+$", options: .regularExpression) != nil {
                return trimmed.replacingOccurrences(of: ",", with: "")
            }
            return trimmed.replacingOccurrences(of: ",", with: ".")
        }
        return trimmed
    }

    static func formatStoredResult(_ raw: String) -> String {
        let canonical = parseStoredResult(raw)
        if let num = Double(canonical) {
            return formatNumber(num)
        }
        return raw
    }

    static func formatExpressionGrouping(_ raw: String) -> String {
        let clean = raw.replacingOccurrences(of: ",", with: "")
        let chars = Array(clean)
        var result = ""
        var i = 0

        while i < chars.count {
            let ch = chars[i]
            if ch.isNumber && ch.isASCII {
                var intDigits = ""
                while i < chars.count && chars[i].isNumber && chars[i].isASCII {
                    intDigits.append(chars[i])
                    i += 1
                }
                result.append(formatIntegerGrouping(intDigits))

                if i < chars.count && chars[i] == "." {
                    result.append(",")
                    i += 1
                    while i < chars.count && chars[i].isNumber && chars[i].isASCII {
                        result.append(chars[i])
                        i += 1
                    }
                }

                if i < chars.count && (chars[i] == "e" || chars[i] == "E") {
                    let nextIdx = i + 1
                    let isSciExp: Bool
                    if nextIdx < chars.count && chars[nextIdx].isNumber && chars[nextIdx].isASCII {
                        isSciExp = true
                    } else if nextIdx + 1 < chars.count &&
                              (chars[nextIdx] == "+" || chars[nextIdx] == "-") &&
                              chars[nextIdx + 1].isNumber && chars[nextIdx + 1].isASCII {
                        isSciExp = true
                    } else {
                        isSciExp = false
                    }

                    if isSciExp {
                        result.append(chars[i])
                        i += 1
                        if i < chars.count && (chars[i] == "+" || chars[i] == "-") {
                            result.append(chars[i])
                            i += 1
                        }
                        while i < chars.count && chars[i].isNumber && chars[i].isASCII {
                            result.append(chars[i])
                            i += 1
                        }
                    }
                }
            } else {
                result.append(ch)
                i += 1
            }
        }
        return result
    }

    private static func factorial(_ n: Double) -> Double {
        guard n.isFinite, n >= 0, n.rounded() == n else { return .nan }
        if n > 170 { return .infinity }
        let count = Int(n)
        if count <= 1 { return 1 }
        var acc = 1.0
        for i in 2...count {
            acc *= Double(i)
        }
        return acc
    }

    private static func tokenize(_ raw: String) throws -> [Token] {
        let normalized = raw
            .replacingOccurrences(of: "×", with: "*")
            .replacingOccurrences(of: "÷", with: "/")
            .replacingOccurrences(of: "−", with: "-")
            .replacingOccurrences(of: ",", with: "")
            .replacingOccurrences(of: " ", with: "")

        let chars = Array(normalized)
        var tokens: [Token] = []
        var i = 0

        while i < chars.count {
            let ch = chars[i]

            if ch.isNumber || ch == "." {
                var numStr = ""
                var hasDot = false
                while i < chars.count && (chars[i].isNumber || chars[i] == ".") {
                    if chars[i] == "." {
                        if hasDot { throw MathError.invalidNumber }
                        hasDot = true
                    }
                    numStr.append(chars[i])
                    i += 1
                }

                if i < chars.count && (chars[i] == "E" || chars[i] == "e") && i + 1 < chars.count {
                    let next = chars[i + 1]
                    let hasSignWithDigit = (next == "+" || next == "-") && (i + 2 < chars.count) && chars[i + 2].isNumber
                    if next.isNumber || hasSignWithDigit {
                        numStr.append("e")
                        i += 1
                        if chars[i] == "+" || chars[i] == "-" {
                            numStr.append(chars[i])
                            i += 1
                        }
                        while i < chars.count && chars[i].isNumber {
                            numStr.append(chars[i])
                            i += 1
                        }
                    }
                }

                guard let val = Double(numStr) else {
                    throw MathError.invalidNumber
                }
                tokens.append(.number(val))
                continue
            }

            if ch == "π" {
                tokens.append(.number(.pi))
                i += 1
                continue
            }

            if ch == "(" {
                tokens.append(.leftParen)
                i += 1
                continue
            }

            if ch == ")" {
                tokens.append(.rightParen)
                i += 1
                continue
            }

            if ch == "!" || ch == "%" {
                tokens.append(.postfix(ch))
                i += 1
                continue
            }

            if ch == "+" || ch == "-" || ch == "*" || ch == "/" || ch == "^" {
                tokens.append(.op(ch))
                i += 1
                continue
            }

            if ch.isLetter {
                var ident = ""
                while i < chars.count && chars[i].isLetter {
                    ident.append(chars[i])
                    i += 1
                }
                if ident == "e" {
                    tokens.append(.number(M_E))
                } else if ident == "pi" {
                    tokens.append(.number(.pi))
                } else if supportedFunctions.contains(ident) {
                    tokens.append(.function(ident))
                } else {
                    throw MathError.syntaxError("Hàm không xác định: \(ident)")
                }
                continue
            }

            throw MathError.syntaxError("Ký tự không hợp lệ: \(ch)")
        }

        // Insert implicit multiplication
        var expanded: [Token] = []
        for token in tokens {
            if let prev = expanded.last, prev.producesValue && token.startsValue {
                expanded.append(.op("*"))
            }
            expanded.append(token)
        }
        return expanded
    }

    static func evaluate(_ raw: String, angleMode: AngleMode = .deg) throws -> Double {
        let tokens = try tokenize(raw)
        if tokens.isEmpty { return 0 }

        var pos = 0

        func peek() -> Token? {
            pos < tokens.count ? tokens[pos] : nil
        }

        @discardableResult
        func consume() -> Token {
            let tok = tokens[pos]
            pos += 1
            return tok
        }

        func toRad(_ v: Double) -> Double {
            angleMode == .deg ? v * .pi / 180.0 : v
        }

        func fromRad(_ v: Double) -> Double {
            angleMode == .deg ? v * 180.0 / .pi : v
        }

        func parseExpression() throws -> Double {
            var left = try parseTerm()
            while case .op(let ch) = peek(), ch == "+" || ch == "-" {
                consume()
                let right = try parseTerm()
                left = ch == "+" ? left + right : left - right
            }
            return left
        }

        func parseTerm() throws -> Double {
            var left = try parsePower()
            while case .op(let ch) = peek(), ch == "*" || ch == "/" {
                consume()
                let right = try parsePower()
                if ch == "*" {
                    left *= right
                } else {
                    if right == 0 {
                        throw MathError.divisionByZero
                    }
                    left /= right
                }
            }
            return left
        }

        func parsePower() throws -> Double {
            let left = try parseUnary()
            if case .op(let ch) = peek(), ch == "^" {
                consume()
                let right = try parsePower()
                return pow(left, right)
            }
            return left
        }

        func parseUnary() throws -> Double {
            if case .op(let ch) = peek(), ch == "-" {
                consume()
                return -(try parseUnary())
            }
            if case .op(let ch) = peek(), ch == "+" {
                consume()
                return try parseUnary()
            }
            return try parsePostfix()
        }

        func parsePostfix() throws -> Double {
            var val = try parsePrimary()
            while case .postfix(let ch) = peek() {
                consume()
                if ch == "!" {
                    val = factorial(val)
                } else if ch == "%" {
                    val /= 100.0
                }
            }
            return val
        }

        func applyFunction(_ name: String, arg: Double) throws -> Double {
            switch name {
            case "sin":
                return sin(toRad(arg))
            case "cos":
                return cos(toRad(arg))
            case "tan":
                let rad = toRad(arg)
                if abs(cos(rad)) < 1e-15 {
                    throw MathError.domainError("Không xác định")
                }
                return tan(rad)
            case "asin":
                if arg < -1 || arg > 1 { throw MathError.domainError("Ngoài miền [-1, 1]") }
                return fromRad(asin(arg))
            case "acos":
                if arg < -1 || arg > 1 { throw MathError.domainError("Ngoài miền [-1, 1]") }
                return fromRad(acos(arg))
            case "atan":
                return fromRad(atan(arg))
            case "sinh":
                return sinh(arg)
            case "cosh":
                return cosh(arg)
            case "tanh":
                return tanh(arg)
            case "ln":
                if arg <= 0 { throw MathError.domainError("Ngoài miền xác định") }
                return log(arg)
            case "log":
                if arg <= 0 { throw MathError.domainError("Ngoài miền xác định") }
                return log10(arg)
            case "sqrt":
                if arg < 0 { throw MathError.domainError("Số âm không có căn bậc 2") }
                return sqrt(arg)
            case "cbrt":
                return cbrt(arg)
            case "abs":
                return abs(arg)
            default:
                throw MathError.syntaxError("Hàm không hỗ trợ: \(name)")
            }
        }

        func parsePrimary() throws -> Double {
            guard let tok = peek() else {
                throw MathError.syntaxError("Biểu thức chưa hoàn chỉnh")
            }

            switch tok {
            case .number(let val):
                consume()
                return val

            case .function(let name):
                consume()
                if case .leftParen = peek() {
                    consume()
                    let inner = try parseExpression()
                    guard case .rightParen = peek() else {
                        throw MathError.syntaxError("Thiếu dấu ngoặc đóng")
                    }
                    consume()
                    return try applyFunction(name, arg: inner)
                }
                let arg = try parseUnary()
                return try applyFunction(name, arg: arg)

            case .leftParen:
                consume()
                let inner = try parseExpression()
                guard case .rightParen = peek() else {
                    throw MathError.syntaxError("Thiếu dấu ngoặc đóng")
                }
                consume()
                return inner

            default:
                throw MathError.syntaxError("Cú pháp biểu thức không hợp lệ")
            }
        }

        let result = try parseExpression()
        if pos < tokens.count {
            throw MathError.syntaxError("Cú pháp biểu thức không hợp lệ")
        }
        if result.isNaN {
            throw MathError.domainError("Lỗi phép tính")
        }
        return cleanPrecision(result)
    }
}
