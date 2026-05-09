import SwiftUI

struct PlanBadge: View {
    let plan: PlanType

    var body: some View {
        Text(plan.displayName)
            .font(.caption)
            .foregroundStyle(foreground)
            .padding(.horizontal, 6)
            .padding(.vertical, 2)
            .background(background)
            .clipShape(Capsule())
    }

    private var foreground: Color {
        switch plan {
        case .free: .textTertiary
        case .starter: .brand400
        case .pro: .brand
        case .business: .warning
        }
    }

    private var background: Color {
        foreground.opacity(0.15)
    }
}
