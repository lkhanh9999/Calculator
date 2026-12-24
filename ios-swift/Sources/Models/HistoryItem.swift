import Foundation

struct HistoryItem: Identifiable, Codable, Equatable {
    let id: UUID
    let expression: String
    let result: String
    let timestamp: TimeInterval

    init(id: UUID = UUID(), expression: String, result: String, timestamp: TimeInterval = Date().timeIntervalSince1970) {
        self.id = id
        self.expression = expression
        self.result = result
        self.timestamp = timestamp
    }
}
