import SwiftUI

@main
struct MayTinhApp: App {
    @StateObject private var viewModel = CalculatorViewModel()

    var body: some Scene {
        WindowGroup {
            ContentView(vm: viewModel)
                .preferredColorScheme(viewModel.isDarkMode ? .dark : .light)
        }
    }
}
