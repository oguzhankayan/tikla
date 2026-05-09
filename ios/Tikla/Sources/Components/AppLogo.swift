import SwiftUI

struct AppLogo: View {
    var size: CGFloat = 80

    private var cornerRadius: CGFloat { size * 0.225 }

    var body: some View {
        Image("TiklaLogo")
            .resizable()
            .aspectRatio(contentMode: .fit)
            .frame(width: size, height: size)
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius))
            .accessibilityLabel("Tıkla logosu")
    }
}
