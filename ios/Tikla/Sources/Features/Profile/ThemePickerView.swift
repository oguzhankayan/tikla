import SwiftUI

struct ThemePickerView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(AppState.self) private var appState
    let currentThemeId: String?
    var onSelect: (ThemePreset) -> Void

    @State private var showPaywall = false

    private var isPaid: Bool {
        appState.currentUser?.effectivePlan != .free
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: Spacing.md) {
                    ForEach(ThemePreset.all) { theme in
                        themeCard(theme)
                    }
                }
                .padding(Spacing.lg)
            }
            .background(Color.bgPrimary)
            .navigationTitle("Tema Seç")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button {
                        dismiss()
                    } label: {
                        Text("İptal")
                            .foregroundStyle(Color.textSecondary)
                    }
                }
            }
            .sheet(isPresented: $showPaywall) {
                PaywallView()
            }
        }
    }

    private func themeCard(_ theme: ThemePreset) -> some View {
        Button {
            if theme.isFree || isPaid {
                onSelect(theme)
                dismiss()
            } else {
                showPaywall = true
            }
        } label: {
            VStack(spacing: 0) {
                // Preview (decorative — theme name label below conveys identity)
                VStack(spacing: 6) {
                    RoundedRectangle(cornerRadius: 4)
                        .fill(Color(hex: theme.buttonColor))
                        .frame(height: 24)
                    RoundedRectangle(cornerRadius: 4)
                        .fill(Color(hex: theme.buttonColor).opacity(0.7))
                        .frame(height: 24)
                    RoundedRectangle(cornerRadius: 4)
                        .fill(Color(hex: theme.buttonColor).opacity(0.4))
                        .frame(height: 24)
                }
                .accessibilityHidden(true)
                .padding(Spacing.md)
                .background(
                    LinearGradient(
                        colors: [
                            Color(hex: theme.gradientStart ?? theme.bg),
                            Color(hex: theme.gradientEnd ?? theme.bg)
                        ],
                        startPoint: .top,
                        endPoint: .bottom
                    )
                )

                // Label
                HStack {
                    Text(theme.name)
                        .font(.bodySmall)
                        .foregroundStyle(Color.textPrimary)

                    Spacer()

                    if !theme.isFree && !isPaid {
                        Image(systemName: "lock.fill")
                            .font(.caption)
                            .foregroundStyle(Color.warning)
                            .accessibilityHidden(true)
                    }

                    if currentThemeId == theme.id {
                        Image(systemName: "checkmark.circle.fill")
                            .font(.bodyMedium)
                            .foregroundStyle(Color.brand)
                            .accessibilityHidden(true)
                    }
                }
                .padding(.horizontal, Spacing.sm)
                .padding(.vertical, 6)
                .background(Color.bgSecondary)
            }
            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
            .overlay {
                RoundedRectangle(cornerRadius: Radius.md)
                    .stroke(currentThemeId == theme.id ? Color.brand : Color.borderDefault, lineWidth: currentThemeId == theme.id ? 2 : 1)
            }
        }
        .buttonStyle(.plain)
        .opacity(!theme.isFree && !isPaid ? 0.6 : 1)
        .accessibilityLabel(theme.name + (!theme.isFree && !isPaid ? ", kilitli" : ""))
        .accessibilityAddTraits(currentThemeId == theme.id ? .isSelected : [])
    }
}
