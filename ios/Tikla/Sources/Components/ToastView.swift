import SwiftUI

struct ToastModifier: ViewModifier {
    @Binding var toast: Toast?

    func body(content: Content) -> some View {
        content
            .overlay(alignment: .top) {
                if let toast {
                    ToastView(toast: toast) {
                        withAnimation { self.toast = nil }
                    }
                    .transition(.move(edge: .top).combined(with: .opacity))
                    .task(id: toast.id) {
                        let duration = toast.action != nil ? 5.0 : 2.5
                        try? await Task.sleep(for: .seconds(duration))
                        withAnimation { self.toast = nil }
                    }
                    .padding(.top, 8)
                }
            }
            .animation(.spring(duration: 0.3), value: toast?.id)
    }
}

struct Toast: Equatable, Identifiable {
    let id: UUID
    let message: String
    let type: ToastType
    var action: Action?

    enum ToastType {
        case success, error, info
    }

    struct Action: Equatable {
        let label: String
        let callback: () -> Void

        static func == (lhs: Action, rhs: Action) -> Bool {
            lhs.label == rhs.label
        }
    }

    init(message: String, type: ToastType, action: Action? = nil) {
        self.id = UUID()
        self.message = message
        self.type = type
        self.action = action
    }
}

private struct ToastView: View {
    let toast: Toast
    let onDismiss: () -> Void

    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: iconName)
                .font(.iconMedium)
                .foregroundStyle(iconColor)
                .accessibilityHidden(true)

            Text(toast.message)
                .font(.bodySmall)
                .foregroundStyle(Color.textPrimary)

            if let action = toast.action {
                Button {
                    action.callback()
                    onDismiss()
                } label: {
                    Text(action.label)
                        .font(.bodySmall.weight(.semibold))
                        .foregroundStyle(Color.brand)
                }
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .liquidGlassClear(fallback: .clear, in: Capsule())
        .background {
            if #unavailable(iOS 26) {
                Capsule().fill(.ultraThinMaterial)
            }
        }
        .clipShape(Capsule())
        .shadow(color: .black.opacity(0.2), radius: 8, y: 4)
    }

    private var iconName: String {
        switch toast.type {
        case .success: "checkmark.circle.fill"
        case .error: "xmark.circle.fill"
        case .info: "info.circle.fill"
        }
    }

    private var iconColor: Color {
        switch toast.type {
        case .success: .success
        case .error: .error
        case .info: .brand
        }
    }
}

extension View {
    func toast(_ toast: Binding<Toast?>) -> some View {
        modifier(ToastModifier(toast: toast))
    }
}
