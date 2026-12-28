import SwiftUI

struct ContentView: View {
    @ObservedObject var vm: CalculatorViewModel
    @State private var showHistory = false
    @FocusState private var isCustomRateFocused: Bool

    private let accentOrange = Color(red: 234 / 255, green: 118 / 255, blue: 0 / 255)

    var body: some View {
        ZStack {
            (vm.isDarkMode ? Color.black : Color(red: 245 / 255, green: 245 / 255, blue: 247 / 255))
                .ignoresSafeArea()

            GeometryReader { proxy in
                let isLandscape = proxy.size.width > proxy.size.height

                VStack(spacing: isLandscape ? 8 : 12) {
                    topBar(isLandscape: isLandscape)

                    if vm.activeTab == .currency {
                        CurrencyTabView(
                            vm: vm,
                            isLandscape: isLandscape,
                            isCustomRateFocused: $isCustomRateFocused
                        )
                    } else if isLandscape && vm.activeTab == .scientific {
                        landscapeScientificView(availableHeight: proxy.size.height)
                    } else if isLandscape && vm.activeTab == .basic {
                        landscapeBasicView(availableHeight: proxy.size.height)
                    } else {
                        portraitCalculatorView(availableHeight: proxy.size.height)
                    }
                }
                .padding(.horizontal, isLandscape ? 14 : 16)
                .padding(.top, isLandscape ? 4 : 6)
                .padding(.bottom, isLandscape ? 6 : 10)
                .frame(width: proxy.size.width, height: proxy.size.height, alignment: .top)
            }
        }
        .onTapGesture {
            if isCustomRateFocused {
                isCustomRateFocused = false
            }
        }
        .sheet(isPresented: $showHistory) {
            HistorySheetView(vm: vm)
        }
    }

    @ViewBuilder
    private func portraitCalculatorView(availableHeight: CGFloat) -> some View {
        let keyHeights = portraitKeyHeights(availableHeight: availableHeight)

        VStack(spacing: 12) {
            Spacer(minLength: 4)

            displaySection(compact: false)

            KeypadView(
                vm: vm,
                isLandscape: false,
                stdKeyHeight: keyHeights.std,
                sciKeyHeight: keyHeights.sci
            )
        }
    }

    @ViewBuilder
    private func landscapeBasicView(availableHeight: CGFloat) -> some View {
        let keyH = max(42, min(56, (availableHeight - 86) / 5))

        HStack(alignment: .center, spacing: 14) {
            displaySection(compact: true)
                .padding(12)
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomTrailing)
                .background(Color(.secondarySystemGroupedBackground))
                .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))

            KeypadView(
                vm: vm,
                isLandscape: true,
                stdKeyHeight: keyH,
                sciKeyHeight: keyH
            )
            .frame(maxWidth: .infinity)
        }
    }

    @ViewBuilder
    private func landscapeScientificView(availableHeight: CGFloat) -> some View {
        let keyH = max(36, min(46, (availableHeight - 132) / 5))

        VStack(spacing: 8) {
            HStack(spacing: 10) {
                HStack(spacing: 6) {
                    Text(vm.angleMode == .deg ? "Deg" : "Rad")
                        .font(.system(size: 12, weight: .semibold, design: .monospaced))
                        .foregroundColor(accentOrange)

                    if vm.hasMemory {
                        Text("· M=\(MathEngine.formatNumber(vm.memory))")
                            .font(.system(size: 11, weight: .medium, design: .monospaced))
                            .foregroundColor(.secondary)
                    }

                    Button {
                        vm.appendTripleZero()
                    } label: {
                        Text("+000")
                            .font(.system(size: 11, weight: .semibold, design: .monospaced))
                            .foregroundColor(.primary)
                            .padding(.horizontal, 8)
                            .frame(height: 28)
                            .background(Color(.tertiarySystemFill))
                            .clipShape(RoundedRectangle(cornerRadius: 7, style: .continuous))
                    }

                    Button {
                        vm.copyDisplay()
                    } label: {
                        Image(systemName: vm.copiedDisplay ? "checkmark" : "doc.on.doc")
                            .font(.system(size: 12, weight: .medium))
                            .foregroundColor(vm.copiedDisplay ? .green : .secondary)
                            .frame(width: 28, height: 28)
                            .background(Color(.tertiarySystemFill))
                            .clipShape(RoundedRectangle(cornerRadius: 7, style: .continuous))
                    }
                }

                Spacer(minLength: 8)

                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    if let error = vm.errorMessage {
                        Text(error)
                            .font(.system(size: 12))
                            .foregroundColor(.red)
                            .lineLimit(1)
                    } else if !vm.evaluatedExpression.isEmpty {
                        Text("\(vm.evaluatedExpression) =")
                            .font(.system(size: 13, design: .monospaced))
                            .foregroundColor(.secondary)
                            .lineLimit(1)
                    } else if let preview = vm.livePreviewText {
                        Text("= \(preview)")
                            .font(.system(size: 13, design: .monospaced))
                            .foregroundColor(.secondary)
                            .lineLimit(1)
                    }

                    Text(vm.displayText)
                        .font(.system(size: 30, weight: .semibold, design: .rounded))
                        .foregroundColor(.primary)
                        .lineLimit(1)
                        .minimumScaleFactor(0.32)
                }
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 6)
            .background(Color(.secondarySystemGroupedBackground))
            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))

            Spacer(minLength: 0)

            KeypadView(
                vm: vm,
                isLandscape: true,
                stdKeyHeight: keyH,
                sciKeyHeight: keyH
            )
        }
    }

    private func portraitKeyHeights(availableHeight: CGFloat) -> (std: CGFloat, sci: CGFloat) {
        if vm.activeTab == .scientific {
            let std: CGFloat = availableHeight >= 760 ? 56 : 48
            let sci: CGFloat = availableHeight >= 760 ? 44 : 38
            return (std, sci)
        } else {
            let std: CGFloat = availableHeight >= 760 ? 74 : 62
            return (std, 40)
        }
    }

    private func topBar(isLandscape: Bool) -> some View {
        let btnSize: CGFloat = isLandscape ? 36 : 38

        return HStack(spacing: 6) {
            Button {
                vm.playFeedback()
                showHistory = true
            } label: {
                Image(systemName: "clock.arrow.circlepath")
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundColor(.primary)
                    .frame(width: btnSize, height: btnSize)
                    .background(Color(.secondarySystemGroupedBackground))
                    .clipShape(Circle())
            }
            .accessibilityLabel("Lịch sử phép tính")

            Spacer(minLength: 2)

            // Single-line 3-Tab Segmented Control: Cơ bản | Khoa học | Tiền tệ
            HStack(spacing: 2) {
                ForEach(AppTab.allCases) { tab in
                    let isSelected = vm.activeTab == tab
                    Button {
                        vm.playFeedback()
                        isCustomRateFocused = false
                        withAnimation(.easeOut(duration: 0.16)) {
                            vm.activeTab = tab
                        }
                    } label: {
                        Text(tab.label)
                            .font(.system(size: isLandscape ? 12 : 12.5, weight: .semibold))
                            .lineLimit(1)
                            .fixedSize(horizontal: true, vertical: false)
                            .foregroundColor(isSelected ? .white : .primary)
                            .padding(.horizontal, isLandscape ? 12 : 10)
                            .frame(height: isLandscape ? 32 : 34)
                            .background(isSelected ? accentOrange : Color.clear)
                            .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                    }
                }
            }
            .padding(3)
            .background(Color(.secondarySystemGroupedBackground))
            .clipShape(RoundedRectangle(cornerRadius: 13, style: .continuous))

            Spacer(minLength: 2)

            HStack(spacing: 5) {
                Button {
                    vm.soundEnabled.toggle()
                    if vm.soundEnabled {
                        vm.playFeedback()
                    }
                } label: {
                    Image(systemName: vm.soundEnabled ? "speaker.wave.2.fill" : "speaker.slash.fill")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundColor(.primary)
                        .frame(width: btnSize, height: btnSize)
                        .background(Color(.secondarySystemGroupedBackground))
                        .clipShape(Circle())
                }
                .accessibilityLabel(vm.soundEnabled ? "Tắt âm thanh" : "Bật âm thanh")

                Button {
                    vm.playFeedback()
                    vm.isDarkMode.toggle()
                } label: {
                    Image(systemName: vm.isDarkMode ? "sun.max.fill" : "moon.fill")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundColor(.primary)
                        .frame(width: btnSize, height: btnSize)
                        .background(Color(.secondarySystemGroupedBackground))
                        .clipShape(Circle())
                }
                .accessibilityLabel("Đổi giao diện Sáng Tối")
            }
        }
    }

    private func displaySection(compact: Bool) -> some View {
        VStack(alignment: .trailing, spacing: 4) {
            HStack {
                HStack(spacing: 6) {
                    if vm.activeTab == .scientific {
                        Text(vm.angleMode == .deg ? "Độ (Deg)" : "Radian (Rad)")
                    }
                    if vm.hasMemory {
                        if vm.activeTab == .scientific {
                            Text("·")
                        }
                        Text("M = \(MathEngine.formatNumber(vm.memory))")
                            .foregroundColor(accentOrange)
                            .fontWeight(.medium)
                    }
                }
                .font(.system(size: 12, design: .monospaced))
                .foregroundColor(.secondary)

                Spacer()

                HStack(spacing: 6) {
                    Button {
                        vm.appendTripleZero()
                    } label: {
                        Text("+000")
                            .font(.system(size: 12, weight: .semibold, design: .monospaced))
                            .foregroundColor(.primary)
                            .padding(.horizontal, 10)
                            .frame(height: 30)
                            .background(Color(.tertiarySystemFill))
                            .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                    }

                    Button {
                        vm.copyDisplay()
                    } label: {
                        Label(vm.copiedDisplay ? "Đã chép" : "Chép", systemImage: vm.copiedDisplay ? "checkmark" : "doc.on.doc")
                            .font(.system(size: 12, weight: .medium))
                            .foregroundColor(vm.copiedDisplay ? .green : .secondary)
                            .padding(.horizontal, 8)
                            .frame(height: 30)
                    }
                }
            }

            if compact {
                Spacer(minLength: 4)
            }

            Text(vm.evaluatedExpression.isEmpty ? " " : "\(vm.evaluatedExpression) =")
                .font(.system(size: compact ? 15 : 17, design: .monospaced))
                .foregroundColor(.secondary)
                .lineLimit(1)
                .truncationMode(.head)

            Text(vm.displayText)
                .font(.system(size: compact ? 42 : (vm.activeTab == .scientific ? 50 : 64), weight: .semibold, design: .rounded))
                .foregroundColor(.primary)
                .lineLimit(1)
                .minimumScaleFactor(0.28)
                .frame(maxWidth: .infinity, alignment: .trailing)

            Group {
                if let error = vm.errorMessage {
                    Text(error)
                        .foregroundColor(.red)
                } else if let preview = vm.livePreviewText {
                    Text("= \(preview)")
                        .foregroundColor(.secondary)
                } else {
                    Text(" ")
                }
            }
            .font(.system(size: compact ? 14 : 15, design: .monospaced))
        }
        .padding(.horizontal, 4)
        .padding(.vertical, 4)
        .contentShape(Rectangle())
        .gesture(
            DragGesture(minimumDistance: 36, coordinateSpace: .local)
                .onEnded { value in
                    if abs(value.translation.width) > abs(value.translation.height) {
                        vm.backspace()
                    }
                }
        )
    }
}
