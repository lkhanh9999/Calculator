import SwiftUI

struct HistorySheetView: View {
    @ObservedObject var vm: CalculatorViewModel
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            Group {
                if vm.history.isEmpty {
                    VStack(spacing: 12) {
                        Image(systemName: "clock")
                            .font(.system(size: 36))
                            .foregroundColor(.secondary)
                        Text("Chưa có phép tính nào")
                            .font(.headline)
                        Text("Nhấn dấu = để lưu phép tính. Chạm vào một dòng để tái sử dụng kết quả.")
                            .font(.subheadline)
                            .foregroundColor(.secondary)
                            .multilineTextAlignment(.center)
                            .padding(.horizontal, 32)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                } else {
                    List {
                        ForEach(vm.history) { item in
                            Button {
                                vm.selectHistoryItem(item)
                                dismiss()
                            } label: {
                                HStack(alignment: .top, spacing: 12) {
                                    Text(formattedTime(item.timestamp))
                                        .font(.system(size: 11, design: .monospaced))
                                        .foregroundColor(.secondary)
                                        .padding(.top, 2)
                                    Spacer(minLength: 8)
                                    VStack(alignment: .trailing, spacing: 2) {
                                        Text("\(MathEngine.formatExpressionGrouping(item.expression)) =")
                                            .font(.system(size: 13, design: .monospaced))
                                            .foregroundColor(.secondary)
                                            .multilineTextAlignment(.trailing)
                                            .fixedSize(horizontal: false, vertical: true)
                                        Text(MathEngine.formatStoredResult(item.result))
                                            .font(.system(size: 20, weight: .semibold, design: .monospaced))
                                            .foregroundColor(.primary)
                                    }
                                }
                                .padding(.vertical, 4)
                            }
                        }
                        .onDelete { offsets in
                            for index in offsets {
                                vm.deleteHistoryItem(vm.history[index])
                            }
                        }
                    }
                    .listStyle(.insetGrouped)
                }
            }
            .navigationTitle("Lịch sử phép tính")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarLeading) {
                    if !vm.history.isEmpty {
                        Button("Xóa hết", role: .destructive) {
                            vm.clearHistory()
                        }
                    }
                }
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Đóng") {
                        dismiss()
                    }
                }
            }
        }
    }

    private func formattedTime(_ ts: TimeInterval) -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "HH:mm"
        return formatter.string(from: Date(timeIntervalSince1970: ts))
    }
}
