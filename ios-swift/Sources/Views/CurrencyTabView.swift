import SwiftUI

private enum ActiveCurrencyPickerSide: String, Identifiable {
    case from
    case to
    var id: String { rawValue }
}

struct CurrencyTabView: View {
    @ObservedObject var vm: CalculatorViewModel
    var isLandscape: Bool
    var isCustomRateFocused: FocusState<Bool>.Binding

    @State private var pickerSide: ActiveCurrencyPickerSide? = nil

    private let accentOrange = Color(red: 234 / 255, green: 118 / 255, blue: 0 / 255)

    private var keypadColumns: [GridItem] {
        Array(repeating: GridItem(.flexible(), spacing: 8), count: 3)
    }

    private var allCurrencies: [CurrencyInfo] {
        CurrencyService.allCurrencies(from: vm.fxPayload?.rates)
    }

    var body: some View {
        Group {
            if isLandscape {
                HStack(alignment: .center, spacing: 14) {
                    ScrollView(showsIndicators: false) {
                        converterCards
                    }
                    .frame(maxWidth: .infinity)

                    numericKeypad(keyHeight: 40)
                        .frame(maxWidth: .infinity)
                }
            } else {
                VStack(spacing: 10) {
                    ScrollView(showsIndicators: false) {
                        converterCards
                    }

                    numericKeypad(keyHeight: 50)
                }
            }
        }
        .sheet(item: $pickerSide) { side in
            CurrencyPickerSheetView(
                title: side == .from ? "Chọn tiền tệ nguồn" : "Chọn tiền tệ đích",
                currencies: allCurrencies,
                selectedCode: side == .from ? $vm.fromUnitId : $vm.toUnitId,
                onSelect: { vm.playFeedback() }
            )
        }
    }

    private var converterCards: some View {
        VStack(alignment: .leading, spacing: 8) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 6) {
                    ForEach(ConverterCategoryId.allCases) { category in
                        Button {
                            vm.switchConverterCategory(category)
                        } label: {
                            Text(category == .currency ? "Tiền tệ (\(allCurrencies.count))" : category.label)
                                .font(.system(size: 12, weight: .semibold))
                                .foregroundColor(vm.converterCategory == category ? .white : .primary)
                                .padding(.horizontal, 11)
                                .frame(height: 34)
                                .background(
                                    vm.converterCategory == category
                                        ? accentOrange
                                        : Color(.secondarySystemGroupedBackground)
                                )
                                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                        }
                    }
                }
            }

            if vm.converterCategory == .currency {
                HStack(spacing: 6) {
                    Group {
                        if vm.fxLoading {
                            Text("Đang cập nhật tỷ giá...")
                        } else if let summary = vm.rateSummaryText {
                            Text(summary)
                        } else if let error = vm.fxError {
                            Text(error)
                                .foregroundColor(.red)
                        } else {
                            Text("Chưa có tỷ giá")
                        }
                    }
                    .font(.system(size: 11, design: .monospaced))
                    .foregroundColor(.secondary)
                    .lineLimit(1)
                    .minimumScaleFactor(0.75)

                    Spacer(minLength: 4)

                    Button {
                        vm.playFeedback()
                        vm.useCustomRate.toggle()
                        if vm.useCustomRate && vm.customRateText.isEmpty,
                           let rates = vm.fxPayload?.rates,
                           let direct = CurrencyService.convert(amount: 1, from: vm.fromUnitId, to: vm.toUnitId, rates: rates) {
                            vm.customRateText = String(format: "%.6g", direct)
                        }
                    } label: {
                        Label("Tùy chỉnh", systemImage: "slider.horizontal.3")
                            .font(.system(size: 11, weight: .medium))
                            .padding(.horizontal, 8)
                            .frame(height: 28)
                            .background(vm.useCustomRate ? accentOrange.opacity(0.18) : Color(.secondarySystemGroupedBackground))
                            .foregroundColor(vm.useCustomRate ? accentOrange : .primary)
                            .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                    }

                    Button {
                        vm.playFeedback()
                        vm.useCustomRate = false
                        Task { await vm.refreshRates() }
                    } label: {
                        Label("Mới nhất", systemImage: "arrow.clockwise")
                            .font(.system(size: 11, weight: .medium))
                            .padding(.horizontal, 8)
                            .frame(height: 28)
                            .background(Color(.secondarySystemGroupedBackground))
                            .foregroundColor(.primary)
                            .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                    }
                    .disabled(vm.fxLoading)
                }

                if vm.useCustomRate {
                    HStack(spacing: 8) {
                        Text("1 \(vm.fromUnitId) =")
                            .font(.system(size: 12))
                            .foregroundColor(.secondary)
                        TextField("Nhập tỷ giá...", text: $vm.customRateText)
                            .keyboardType(.decimalPad)
                            .focused(isCustomRateFocused)
                            .font(.system(size: 14, weight: .semibold, design: .monospaced))
                        Text(vm.toUnitId)
                            .font(.system(size: 12, weight: .semibold))
                        if isCustomRateFocused.wrappedValue {
                            Button("Xong") {
                                isCustomRateFocused.wrappedValue = false
                            }
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundColor(accentOrange)
                        }
                    }
                    .padding(.horizontal, 10)
                    .padding(.vertical, 6)
                    .background(Color(.secondarySystemGroupedBackground))
                    .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                }
            }

            VStack(spacing: -8) {
                VStack(alignment: .trailing, spacing: 6) {
                    HStack {
                        unitSelector(side: .from, selection: $vm.fromUnitId)
                        Spacer()
                        Text(vm.fromUnitSymbol)
                            .font(.system(size: 13, weight: .semibold))
                            .foregroundColor(.secondary)
                    }

                    Text(vm.formattedConverterInput)
                        .font(.system(size: isLandscape ? 22 : 28, weight: .semibold, design: .rounded))
                        .foregroundColor(.primary)
                        .lineLimit(1)
                        .minimumScaleFactor(0.55)
                        .frame(maxWidth: .infinity, alignment: .trailing)
                }
                .padding(12)
                .background(Color(.secondarySystemGroupedBackground))
                .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))

                Button(action: vm.swapConverterUnits) {
                    Image(systemName: "arrow.up.arrow.down")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundColor(accentOrange)
                        .frame(width: 34, height: 34)
                        .background(Color(.systemBackground))
                        .clipShape(Circle())
                        .overlay(Circle().stroke(Color.primary.opacity(0.12), lineWidth: 1))
                        .shadow(color: .black.opacity(0.08), radius: 3, y: 1)
                }
                .zIndex(2)
                .accessibilityLabel("Đảo chiều quy đổi")

                VStack(alignment: .trailing, spacing: 6) {
                    HStack {
                        unitSelector(side: .to, selection: $vm.toUnitId)
                        Spacer()
                        Button(action: vm.copyConvertedResult) {
                            HStack(spacing: 4) {
                                Image(systemName: vm.copiedConverted ? "checkmark" : "doc.on.doc")
                                    .font(.system(size: 12))
                                    .foregroundColor(vm.copiedConverted ? .green : .secondary)
                                Text(vm.toUnitSymbol)
                                    .font(.system(size: 13, weight: .semibold))
                                    .foregroundColor(.secondary)
                            }
                        }
                    }

                    Text(vm.convertedOutputDisplay)
                        .font(.system(size: isLandscape ? 22 : 28, weight: .bold, design: .rounded))
                        .foregroundColor(accentOrange)
                        .lineLimit(1)
                        .minimumScaleFactor(0.55)
                        .frame(maxWidth: .infinity, alignment: .trailing)
                }
                .padding(12)
                .background(Color(.secondarySystemGroupedBackground))
                .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
            }
        }
    }

    private func numericKeypad(keyHeight: CGFloat) -> some View {
        VStack(spacing: 8) {
            LazyVGrid(columns: keypadColumns, spacing: 8) {
                ForEach(["7", "8", "9", "4", "5", "6", "1", "2", "3"], id: \.self) { digit in
                    converterButton(digit, height: keyHeight) {
                        vm.converterKeyPress(digit)
                    }
                }

                if vm.converterCategory == .currency {
                    converterButton("000", height: keyHeight, fontSize: 17) {
                        vm.converterKeyPress("000")
                    }
                } else {
                    Button {
                        vm.converterKeyPress("±")
                    } label: {
                        Text("±")
                            .font(.system(size: 20, weight: .medium, design: .rounded))
                            .foregroundColor(vm.converterCategory == .temperature ? (vm.isDarkMode ? .white : .black) : .secondary)
                            .frame(maxWidth: .infinity)
                            .frame(height: keyHeight)
                            .background(vm.converterCategory == .temperature ? (vm.isDarkMode ? Color(white: 0.19) : Color.white) : Color(.tertiarySystemFill))
                            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                    }
                    .disabled(vm.converterCategory != .temperature)
                    .buttonStyle(CalcPressStyle())
                }

                converterButton("0", height: keyHeight) { vm.converterKeyPress("0") }
                converterButton(".", height: keyHeight) { vm.converterKeyPress(".") }
            }

            // Balanced 50/50 Bottom Action Row: AC | Xóa lùi
            HStack(spacing: 8) {
                Button {
                    vm.converterKeyPress("AC")
                } label: {
                    Text("AC")
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundColor(vm.isDarkMode ? .white : .black)
                        .frame(maxWidth: .infinity)
                        .frame(height: keyHeight)
                        .background(vm.isDarkMode ? Color(white: 0.34) : Color(white: 0.82))
                        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                }
                .buttonStyle(CalcPressStyle())

                Button {
                    vm.converterKeyPress("⌫")
                } label: {
                    HStack(spacing: 6) {
                        Image(systemName: "delete.left")
                            .font(.system(size: 16, weight: .semibold))
                        Text("Xóa lùi")
                            .font(.system(size: 15, weight: .semibold))
                    }
                    .foregroundColor(vm.isDarkMode ? .white : .black)
                    .frame(maxWidth: .infinity)
                    .frame(height: keyHeight)
                    .background(vm.isDarkMode ? Color(white: 0.34) : Color(white: 0.82))
                    .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                }
                .buttonStyle(CalcPressStyle())
            }
        }
    }

    private func converterButton(
        _ title: String,
        height: CGFloat,
        fontSize: CGFloat = 21,
        action: @escaping () -> Void
    ) -> some View {
        Button(action: action) {
            Text(title)
                .font(.system(size: fontSize, weight: .medium, design: .rounded))
                .foregroundColor(vm.isDarkMode ? .white : .black)
                .frame(maxWidth: .infinity)
                .frame(height: height)
                .background(vm.isDarkMode ? Color(white: 0.19) : Color.white)
                .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
        .buttonStyle(CalcPressStyle())
    }

    @ViewBuilder
    private func unitSelector(side: ActiveCurrencyPickerSide, selection: Binding<String>) -> some View {
        if vm.converterCategory == .currency {
            Button {
                vm.playFeedback()
                isCustomRateFocused.wrappedValue = false
                pickerSide = side
            } label: {
                selectorLabel(title: pickerDisplayTitle(for: selection.wrappedValue))
            }
        } else {
            Menu {
                ForEach(UnitConverter.units(for: vm.converterCategory)) { u in
                    Button("\(u.symbol) · \(u.name)") {
                        vm.playFeedback()
                        selection.wrappedValue = u.id
                    }
                }
            } label: {
                selectorLabel(title: pickerDisplayTitle(for: selection.wrappedValue))
            }
        }
    }

    private func selectorLabel(title: String) -> some View {
        HStack(spacing: 4) {
            Text(title)
                .font(.system(size: 12, weight: .semibold))
                .lineLimit(1)
                .truncationMode(.tail)
            Image(systemName: "chevron.up.chevron.down")
                .font(.system(size: 9, weight: .semibold))
                .foregroundColor(.secondary)
        }
        .foregroundColor(.primary)
        .padding(.horizontal, 10)
        .frame(height: 32)
        .background(Color(.tertiarySystemFill))
        .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
    }

    private func pickerDisplayTitle(for id: String) -> String {
        if vm.converterCategory == .currency {
            let c = CurrencyService.currencyInfo(for: id)
            return "\(c.code) · \(c.name)"
        }
        if let u = UnitConverter.units(for: vm.converterCategory).first(where: { $0.id == id }) {
            return "\(u.symbol) · \(u.name)"
        }
        return id
    }
}
