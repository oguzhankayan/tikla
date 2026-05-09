import SwiftUI

struct TiklaTextField: View {
    let label: String
    @Binding var text: String
    var placeholder: String = ""
    var prefix: String?
    var helperText: String?
    var errorText: String?
    var isDisabled: Bool = false

    @FocusState private var isFocused: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: Spacing.xs) {
            Text(label)
                .font(.caption)
                .foregroundStyle(Color.textSecondary)

            HStack(spacing: 0) {
                if let prefix {
                    Text(prefix)
                        .font(.bodyMedium)
                        .foregroundStyle(Color.textTertiary)
                        .padding(.leading, Spacing.lg)
                }

                TextField(placeholder, text: $text)
                    .font(.bodyMedium)
                    .foregroundStyle(Color.textPrimary)
                    .padding(.horizontal, prefix == nil ? Spacing.lg : 0)
                    .padding(.vertical, Spacing.md)
                    .focused($isFocused)
                    .disabled(isDisabled)
            }
            .frame(minHeight: TouchTarget.minimum)
            .background(Color.bgTertiary.opacity(0.5))
            .overlay {
                RoundedRectangle(cornerRadius: Radius.md)
                    .stroke(borderColor, lineWidth: 1)
            }
            .animation(.easeInOut(duration: 0.2), value: isFocused)
            .clipShape(RoundedRectangle(cornerRadius: Radius.md))

            if let errorText {
                Text(errorText)
                    .font(.bodySmall)
                    .foregroundStyle(Color.error)
            } else if let helperText {
                Text(helperText)
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)
            }
        }
        .accessibilityElement(children: .combine)
        .accessibilityLabel(label)
        .accessibilityValue(text.isEmpty ? placeholder : text)
    }

    private var borderColor: Color {
        if errorText != nil { return .error }
        if isFocused { return .brand }
        return Color.bgTertiary
    }
}
