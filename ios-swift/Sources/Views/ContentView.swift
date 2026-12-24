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
                let isCompactHeight = proxy.size.height < 730
                let needScroll = isCompactHeight || (vm.showScientific && vm.converterExpanded)

                Group {
                    if needScroll {
                        ScrollView(showsIndicators: false) {
                            mainStack(availableHeight: proxy.size.height)
                                .padding(.horizontal, 16)
                                .padding(.top, 6)
                                .padding(.bottom, 12)
                        }
                    } else {
                        mainStack(availableHeight: proxy.size.height)
                            .padding(.horizontal, 16)
                            .padding(.top, 6)
                            .padding(.bottom, 10)
                            .frame(width: proxy.size.width, height: proxy.size.height, alignment: .bottom)
                    }
                }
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
    private func mainStack(availableHeight: CGFloat) -> some View {
        let keyHeights = computedKeyHeights(availableHeight: availableHeight)

        VStack(spacing: vm.showScientific ? 10 : 12) {
            topBar

            Spacer(minLength: 4)

            displaySection

            ConverterBarView(vm: vm, isCustomRateFocused: $isCustomRateFocused)

            KeypadView(
                vm: vm,
                stdKeyHeight: keyHeights.std,
                sciKeyHeight: keyHeights.sci
            )
        }
    }

    private func computedKeyHeights(availableHeight: CGFloat) -> (std: CGFloat, sci: CGFloat) {
        if vm.showScientific {
            // Sized so Basic + Scientific + Converter fit cleanly on iPhone 11 Pro Max (818pt safe height) without scrolling
            let std: CGFloat = availableHeight >= 790 ? 54 : 48
            let sci: CGFloat = availableHeight >= 790 ? 40 : 36
            return (std, sci)
        } else {
            // Spacious circular/capsule keys tailored to iPhone 11 Pro Max 414x896 display
            let std: CGFloat = availableHeight >= 790 ? 70 : 60
            return (std, 40)
        }
    }

    private var topBar: some View {
        HStack(spacing: 10) {
            Button {
                vm.playFeedback()
                showHistory = true
            } label: {
                Image(systemName: "clock.arrow.circlepath")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundColor(.primary)
                    .frame(width: 44, height: 44)
                    .background(Color(.secondarySystemGroupedBackground))
                    .clipShape(Circle())
            }
            .accessibilityLabel("Lịch sử phép tính")

            Button {
                vm.playFeedback()
                isCustomRateFocused = false
                withAnimation(.easeOut(duration: 0.18)) {
                    vm.showScientific.toggle()
                }
            } label: {
                HStack(spacing: 5) {
                    Image(systemName: "function")
                        .font(.system(size: 13, weight: .semibold))
                    Text("Khoa học")
                        .font(.system(size: 13, weight: .semibold))
                }
                .foregroundColor(vm.showScientific ? .white : .primary)
                .padding(.horizontal, 14)
                .frame(height: 44)
                .background(vm.showScientific ? accentOrange : Color(.secondarySystemGroupedBackground))
                .clipShape(Capsule())
            }

            Spacer()

            Button {
                vm.soundEnabled.toggle()
            } label: {
                Image(systemName: vm.soundEnabled ? "speaker.wave.2.fill" : "speaker.slash.fill")
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundColor(.primary)
                    .frame(width: 44, height: 44)
                    .background(Color(.secondarySystemGroupedBackground))
                    .clipShape(Circle())
            }
            .accessibilityLabel(vm.soundEnabled ? "Tắt âm thanh" : "Bật âm thanh")

            Button {
                vm.playFeedback()
                vm.isDarkMode.toggle()
            } label: {
                Image(systemName: vm.isDarkMode ? "sun.max.fill" : "moon.fill")
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundColor(.primary)
                    .frame(width: 44, height: 44)
                    .background(Color(.secondarySystemGroupedBackground))
                    .clipShape(Circle())
            }
            .accessibilityLabel("Đổi giao diện Sáng Tối")
        }
    }

    private var displaySection: some View {
        VStack(alignment: .trailing, spacing: 4) {
            HStack {
                HStack(spacing: 6) {
                    if vm.showScientific {
                        Text(vm.angleMode == .deg ? "Độ (Deg)" : "Radian (Rad)")
                    }
                    if vm.hasMemory {
                        if vm.showScientific {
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
                            .frame(height: 32)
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
                            .frame(height: 32)
                    }
                }
            }

            Text(vm.evaluatedExpression.isEmpty ? " " : "\(vm.evaluatedExpression) =")
                .font(.system(size: 17, design: .monospaced))
                .foregroundColor(.secondary)
                .lineLimit(1)
                .truncationMode(.head)

            Text(vm.displayText)
                .font(.system(size: vm.showScientific ? 46 : 60, weight: .semibold, design: .rounded))
                .foregroundColor(.primary)
                .lineLimit(1)
                .minimumScaleFactor(0.42)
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
            .font(.system(size: 15, design: .monospaced))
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
