import SwiftUI

struct KeypadView: View {
    @ObservedObject var vm: CalculatorViewModel
    var stdKeyHeight: CGFloat = 68
    var sciKeyHeight: CGFloat = 40

    private let accentOrange = Color(red: 234 / 255, green: 118 / 255, blue: 0 / 255)

    private var sciColumns: [GridItem] {
        Array(repeating: GridItem(.flexible(), spacing: 8), count: 5)
    }

    private var stdColumns: [GridItem] {
        Array(repeating: GridItem(.flexible(), spacing: 11), count: 4)
    }

    var body: some View {
        VStack(spacing: 10) {
            if vm.showScientific {
                LazyVGrid(columns: sciColumns, spacing: 8) {
                    sciButton("(") { vm.inputParen("(") }
                    sciButton(")") { vm.inputParen(")") }
                    sciButton("mc", dim: !vm.hasMemory) { vm.memoryAction("MC") }
                    sciButton(vm.secondFunc ? "m-" : "m+") {
                        vm.memoryAction(vm.secondFunc ? "M-" : "M+")
                    }
                    sciButton("mr", highlight: vm.hasMemory) { vm.memoryAction("MR") }

                    sciButton("2ⁿᵈ", active: vm.secondFunc) {
                        vm.playFeedback()
                        vm.secondFunc.toggle()
                    }
                    sciButton(vm.secondFunc ? "x³" : "x²") {
                        vm.inputFunction(vm.secondFunc ? "x3" : "x2")
                    }
                    sciButton("xʸ") { vm.inputOperator("^") }
                    sciButton(vm.secondFunc ? "10ˣ" : "eˣ") {
                        vm.inputFunction(vm.secondFunc ? "10x" : "ex")
                    }
                    sciButton("1/x") { vm.inputFunction("inv") }

                    sciButton(vm.secondFunc ? "∛x" : "√x") {
                        vm.inputFunction(vm.secondFunc ? "cbrt" : "sqrt")
                    }
                    sciButton(vm.secondFunc ? "log₁₀" : "ln") {
                        vm.inputFunction(vm.secondFunc ? "log" : "ln")
                    }
                    sciButton("x!") { vm.inputFunction("fact") }
                    sciButton("π") { vm.inputConstant("π") }
                    sciButton("e") { vm.inputConstant("e") }

                    sciButton(vm.angleMode == .deg ? "Deg" : "Rad", highlight: true) {
                        vm.playFeedback()
                        vm.angleMode = vm.angleMode == .deg ? .rad : .deg
                    }
                    sciButton(vm.secondFunc ? "sin⁻¹" : "sin") {
                        vm.inputFunction(vm.secondFunc ? "asin" : "sin")
                    }
                    sciButton(vm.secondFunc ? "cos⁻¹" : "cos") {
                        vm.inputFunction(vm.secondFunc ? "acos" : "cos")
                    }
                    sciButton(vm.secondFunc ? "tan⁻¹" : "tan") {
                        vm.inputFunction(vm.secondFunc ? "atan" : "tan")
                    }
                    sciButton(vm.secondFunc ? "EE" : "Rand") {
                        if vm.secondFunc {
                            vm.inputScientificExp()
                        } else {
                            vm.inputRandom()
                        }
                    }
                }
            }

            LazyVGrid(columns: stdColumns, spacing: 10) {
                utilityIconButton("delete.left", label: "Xóa lùi") { vm.backspace() }
                utilityButton("AC") { vm.clearAll() }
                utilityButton("%") { vm.inputPercent() }
                operatorButton("÷")

                digitButton("7")
                digitButton("8")
                digitButton("9")
                operatorButton("×")

                digitButton("4")
                digitButton("5")
                digitButton("6")
                operatorButton("−")

                digitButton("1")
                digitButton("2")
                digitButton("3")
                operatorButton("+")

                digitActionButton("±") { vm.toggleSign() }
                digitButton("0")
                digitActionButton(".") { vm.inputDecimal() }
                equalsButton()
            }
        }
    }

    private func sciButton(
        _ title: String,
        active: Bool = false,
        highlight: Bool = false,
        dim: Bool = false,
        action: @escaping () -> Void
    ) -> some View {
        Button(action: action) {
            Text(title)
                .font(.system(size: 13, weight: highlight || active ? .semibold : .medium))
                .foregroundColor(active ? .white : (highlight ? accentOrange : .primary))
                .opacity(dim ? 0.45 : 1.0)
                .frame(maxWidth: .infinity)
                .frame(height: sciKeyHeight)
                .background(active ? accentOrange : Color(.secondarySystemGroupedBackground))
                .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
        }
        .buttonStyle(CalcPressStyle())
    }

    private func utilityButton(_ title: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.system(size: 22, weight: .semibold))
                .foregroundColor(vm.isDarkMode ? .white : .black)
                .frame(maxWidth: .infinity)
                .frame(height: stdKeyHeight)
                .background(vm.isDarkMode ? Color(white: 0.34) : Color(white: 0.82))
                .clipShape(Capsule())
        }
        .buttonStyle(CalcPressStyle())
    }

    private func utilityIconButton(_ systemName: String, label: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: systemName)
                .font(.system(size: 20, weight: .semibold))
                .foregroundColor(vm.isDarkMode ? .white : .black)
                .frame(maxWidth: .infinity)
                .frame(height: stdKeyHeight)
                .background(vm.isDarkMode ? Color(white: 0.34) : Color(white: 0.82))
                .clipShape(Capsule())
        }
        .accessibilityLabel(label)
        .buttonStyle(CalcPressStyle())
    }

    private func digitButton(_ digit: String) -> some View {
        digitActionButton(digit) { vm.inputDigit(digit) }
    }

    private func digitActionButton(_ title: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.system(size: 28, weight: .medium, design: .rounded))
                .foregroundColor(vm.isDarkMode ? .white : .black)
                .frame(maxWidth: .infinity)
                .frame(height: stdKeyHeight)
                .background(vm.isDarkMode ? Color(white: 0.19) : Color.white)
                .clipShape(Capsule())
        }
        .buttonStyle(CalcPressStyle())
    }

    private func operatorButton(_ op: String) -> some View {
        let isActive = vm.activeOperator == op
        return Button {
            vm.inputOperator(op)
        } label: {
            Text(op)
                .font(.system(size: 30, weight: .semibold))
                .foregroundColor(isActive ? accentOrange : .white)
                .frame(maxWidth: .infinity)
                .frame(height: stdKeyHeight)
                .background(isActive ? Color.white : accentOrange)
                .clipShape(Capsule())
        }
        .buttonStyle(CalcPressStyle())
    }

    private func equalsButton() -> some View {
        Button {
            vm.evaluate()
        } label: {
            Text("=")
                .font(.system(size: 30, weight: .semibold))
                .foregroundColor(.white)
                .frame(maxWidth: .infinity)
                .frame(height: stdKeyHeight)
                .background(accentOrange)
                .clipShape(Capsule())
        }
        .buttonStyle(CalcPressStyle())
    }
}

struct CalcPressStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.94 : 1.0)
            .opacity(configuration.isPressed ? 0.84 : 1.0)
            .animation(.easeOut(duration: 0.08), value: configuration.isPressed)
    }
}
