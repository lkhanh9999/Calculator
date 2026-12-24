import SwiftUI

struct CurrencyPickerSheetView: View {
    let title: String
    let currencies: [CurrencyInfo]
    @Binding var selectedCode: String
    var onSelect: () -> Void

    @Environment(\.dismiss) private var dismiss
    @State private var searchText: String = ""

    private let accentOrange = Color(red: 234 / 255, green: 118 / 255, blue: 0 / 255)

    private func normalize(_ input: String) -> String {
        input
            .lowercased()
            .replacingOccurrences(of: "đ", with: "d")
            .folding(options: [.diacriticInsensitive, .caseInsensitive], locale: Locale(identifier: "vi_VN"))
    }

    private var filteredCurrencies: [CurrencyInfo] {
        let q = normalize(searchText.trimmingCharacters(in: .whitespacesAndNewlines))
        if q.isEmpty { return currencies }
        return currencies.filter { currency in
            normalize(currency.code).contains(q)
            || normalize(currency.name).contains(q)
            || normalize(currency.symbol).contains(q)
        }
    }

    var body: some View {
        NavigationStack {
            List {
                if filteredCurrencies.isEmpty {
                    VStack(spacing: 8) {
                        Image(systemName: "magnifyingglass")
                            .font(.system(size: 28))
                            .foregroundColor(.secondary)
                        Text("Không tìm thấy tiền tệ phù hợp")
                            .font(.subheadline)
                            .foregroundColor(.secondary)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 36)
                    .listRowBackground(Color.clear)
                } else {
                    ForEach(filteredCurrencies) { currency in
                        let isSelected = currency.code == selectedCode
                        Button {
                            selectedCode = currency.code
                            onSelect()
                            dismiss()
                        } label: {
                            HStack(spacing: 12) {
                                Text(currency.code)
                                    .font(.system(size: 15, weight: .bold, design: .monospaced))
                                    .foregroundColor(isSelected ? accentOrange : .primary)
                                    .frame(width: 46, alignment: .leading)

                                Text(currency.name)
                                    .font(.system(size: 15))
                                    .foregroundColor(.primary)
                                    .lineLimit(1)

                                Spacer(minLength: 8)

                                Text(currency.symbol)
                                    .font(.system(size: 13, design: .monospaced))
                                    .foregroundColor(.secondary)

                                if isSelected {
                                    Image(systemName: "checkmark")
                                        .font(.system(size: 13, weight: .bold))
                                        .foregroundColor(accentOrange)
                                }
                            }
                            .padding(.vertical, 4)
                        }
                    }
                }
            }
            .listStyle(.insetGrouped)
            .navigationTitle(title)
            .navigationBarTitleDisplayMode(.inline)
            .searchable(
                text: $searchText,
                placement: .navigationBarDrawer(displayMode: .always),
                prompt: "Tìm mã hoặc tên (VD: USD, Yên, Lào...)"
            )
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Đóng") {
                        dismiss()
                    }
                }
            }
        }
        .presentationDetents([.medium, .large])
    }
}
