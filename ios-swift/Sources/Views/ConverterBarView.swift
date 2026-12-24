import SwiftUI

struct ConverterBarView: View {
    @ObservedObject var vm: CalculatorViewModel
    var isCustomRateFocused: FocusState<Bool>.Binding

    private let accentOrange = Color(red: 234 / 255, green: 118 / 255, blue: 0 / 255)

    var body: some View {
        VStack(spacing: 8) {
            // Row 1: Balanced 3-Column Unit Selector Bar
            HStack(spacing: 8) {
                unitPicker(selection: $vm.fromUnitId)
                    .frame(maxWidth: .infinity)

                Button(action: vm.swapConverterUnits) {
                    Image(systemName: "arrow.left.arrow.right")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundColor(accentOrange)
                        .frame(width: 36, height: 36)
                        .background(Color(.tertiarySystemFill))
                        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                }
                .accessibilityLabel("Đảo chiều quy đổi")

                unitPicker(selection: $vm.toUnitId)
                    .frame(maxWidth: .infinity)
            }

            Divider()

            // Row 2: Live Conversion Readout + Category Expand Toggle
            HStack(spacing: 8) {
                Button(action: vm.applyConvertedToCalculator) {
                    HStack(spacing: 6) {
                        Text("\(vm.convertedInputDisplay) \(vm.fromUnitSymbol) =")
                            .font(.system(size: 12, weight: .regular, design: .monospaced))
                            .foregroundColor(.secondary)
                            .lineLimit(1)
                            .truncationMode(.tail)

                        Spacer(minLength: 4)

                        Text("\(vm.convertedOutputDisplay) \(vm.toUnitSymbol)")
                            .font(.system(size: 15, weight: .bold, design: .monospaced))
                            .foregroundColor(accentOrange)
                            .lineLimit(1)
                            .minimumScaleFactor(0.75)
                    }
                    .padding(.vertical, 4)
                }
                .buttonStyle(.plain)

                Button {
                    vm.playFeedback()
                    withAnimation(.easeOut(duration: 0.18)) {
                        vm.converterExpanded.toggle()
                    }
                } label: {
                    HStack(spacing: 4) {
                        Text(vm.converterCategory.label)
                            .font(.system(size: 11, weight: .semibold))
                        Image(systemName: vm.converterExpanded ? "chevron.up" : "chevron.down")
                            .font(.system(size: 10, weight: .semibold))
                    }
                    .foregroundColor(.primary)
                    .padding(.horizontal, 10)
                    .frame(height: 32)
                    .background(Color(.tertiarySystemFill))
                    .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                }
            }

            // Expandable Categories & Exchange Rate Controls
            if vm.converterExpanded {
                VStack(alignment: .leading, spacing: 8) {
                    Divider()

                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 6) {
                            ForEach(ConverterCategoryId.allCases) { category in
                                Button {
                                    vm.switchConverterCategory(category)
                                } label: {
                                    Text(category.label)
                                        .font(.system(size: 12, weight: .semibold))
                                        .foregroundColor(vm.converterCategory == category ? .white : .primary)
                                        .padding(.horizontal, 10)
                                        .frame(height: 32)
                                        .background(
                                            vm.converterCategory == category
                                            ? accentOrange
                                            : Color(.tertiarySystemFill)
                                        )
                                        .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                                }
                            }
                        }
                    }

                    if vm.converterCategory == .currency {
                        HStack(spacing: 8) {
                            Group {
                                if vm.fxLoading {
                                    Text("Đang cập nhật tỷ giá...")
                                } else if let summary = vm.rateSummaryText {
                                    Text(summary)
                                } else if let error = vm.fxError {
                                    Text(error)
                                        .foregroundColor(.red)
                                } else {
                                    Text("Chưa có dữ liệu tỷ giá")
                                }
                            }
                            .font(.system(size: 11, design: .monospaced))
                            .foregroundColor(.secondary)
                            .lineLimit(2)

                            Spacer()
                        }

                        HStack(spacing: 6) {
                            Button(action: vm.copyConvertedResult) {
                                Label(vm.copiedConverted ? "Đã chép" : "Chép", systemImage: vm.copiedConverted ? "checkmark" : "doc.on.doc")
                                    .font(.system(size: 11, weight: .medium))
                                    .padding(.horizontal, 9)
                                    .frame(height: 30)
                                    .background(Color(.tertiarySystemFill))
                                    .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                            }
                            .foregroundColor(.primary)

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
                                    .padding(.horizontal, 9)
                                    .frame(height: 30)
                                    .background(vm.useCustomRate ? accentOrange.opacity(0.18) : Color(.tertiarySystemFill))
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
                                    .padding(.horizontal, 9)
                                    .frame(height: 30)
                                    .background(Color(.tertiarySystemFill))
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
                            .background(Color(.tertiarySystemFill))
                            .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                        }
                    } else {
                        HStack {
                            Text("Đang quy đổi trực tiếp theo số trên máy tính")
                                .font(.system(size: 11))
                                .foregroundColor(.secondary)
                            Spacer()
                            Button(action: vm.copyConvertedResult) {
                                Label(vm.copiedConverted ? "Đã chép" : "Chép", systemImage: vm.copiedConverted ? "checkmark" : "doc.on.doc")
                                    .font(.system(size: 11, weight: .medium))
                                    .padding(.horizontal, 9)
                                    .frame(height: 30)
                                    .background(Color(.tertiarySystemFill))
                                    .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                            }
                            .foregroundColor(.primary)
                        }
                    }
                }
                .padding(.top, 2)
            }
        }
        .padding(10)
        .background(Color(.secondarySystemGroupedBackground))
        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .stroke(Color.primary.opacity(0.08), lineWidth: 1)
        )
    }

    @ViewBuilder
    private func unitPicker(selection: Binding<String>) -> some View {
        Menu {
            if vm.converterCategory == .currency {
                ForEach(CurrencyService.supportedCurrencies) { c in
                    Button("\(c.code) · \(c.name)") {
                        vm.playFeedback()
                        selection.wrappedValue = c.code
                    }
                }
            } else {
                ForEach(UnitConverter.units(for: vm.converterCategory)) { u in
                    Button("\(u.symbol) · \(u.name)") {
                        vm.playFeedback()
                        selection.wrappedValue = u.id
                    }
                }
            }
        } label: {
            HStack(spacing: 4) {
                Text(pickerDisplayTitle(for: selection.wrappedValue))
                    .font(.system(size: 12, weight: .semibold))
                    .lineLimit(1)
                    .truncationMode(.tail)
                Spacer(minLength: 2)
                Image(systemName: "chevron.up.chevron.down")
                    .font(.system(size: 9, weight: .semibold))
                    .foregroundColor(.secondary)
            }
            .foregroundColor(.primary)
            .padding(.horizontal, 10)
            .frame(height: 36)
            .background(Color(.tertiarySystemFill))
            .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        }
    }

    private func pickerDisplayTitle(for id: String) -> String {
        if vm.converterCategory == .currency {
            if let c = CurrencyService.supportedCurrencies.first(where: { $0.code == id }) {
                return "\(c.code) · \(c.name)"
            }
            return id
        }
        if let u = UnitConverter.units(for: vm.converterCategory).first(where: { $0.id == id }) {
            return "\(u.symbol) · \(u.name)"
        }
        return id
    }
}
