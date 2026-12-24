import SwiftUI

struct ContentView: View {
    @ObservedObject var vm: CalculatorViewModel
    @State private var showHistory = false

    private let accentOrange = Color(red: 234 / 255, green: 118 / 255, blue: 0 / 255)

    var body: some View {
        ZStack {
            (vm.isDarkMode ? Color.black : Color(red: 245 / 255, green: 245 / 255, blue: 247 / 255))
                .ignoresSafeArea()

            ScrollView(showsIndicators: false) {
                VStack(spacing: 12) {
                    topBar

                    displaySection

                    ConverterBarView(vm: vm)

                    KeypadView(vm: vm)
                }
                .padding(.horizontal, 14)
                .padding(.top, 8)
                .padding(.bottom, 16)
            }
        }
        .sheet(isPresented: $showHistory) {
            HistorySheetView(vm: vm)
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
                    .frame(width: 42, height: 42)
                    .background(Color(.secondarySystemGroupedBackground))
                    .clipShape(Circle())
            }
            .accessibilityLabel("Lịch sử phép tính")

            Button {
                vm.playFeedback()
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
                .padding(.horizontal, 13)
                .frame(height: 42)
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
                    .frame(width: 42, height: 42)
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
                    .frame(width: 42, height: 42)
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
                            .padding(.horizontal, 9)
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

            Text(vm.evaluatedExpression.isEmpty ? " " : "\(vm.evaluatedExpression) =")
                .font(.system(size: 16, design: .monospaced))
                .foregroundColor(.secondary)
                .lineLimit(1)
                .truncationMode(.head)

            Text(vm.displayText)
                .font(.system(size: 52, weight: .semibold, design: .rounded))
                .foregroundColor(.primary)
                .lineLimit(1)
                .minimumScaleFactor(0.45)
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
        .padding(.vertical, 6)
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
