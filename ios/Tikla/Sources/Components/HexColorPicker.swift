import SwiftUI

/// A color picker with native ColorPicker + hex input, synced.
struct HexColorPicker: View {
    let label: String
    @Binding var hex: String

    @State private var pickerColor: Color = .white
    @State private var isUpdating = false

    var body: some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            Text(label)
                .font(.caption)
                .foregroundStyle(Color.textSecondary)

            HStack(spacing: Spacing.md) {
                ColorPicker("", selection: $pickerColor, supportsOpacity: false)
                    .labelsHidden()
                    .frame(width: TouchTarget.minimum, height: TouchTarget.minimum)
                    .accessibilityLabel("\(label) renk seçici")
                    .onChange(of: pickerColor) { _, newColor in
                        guard !isUpdating else { return }
                        isUpdating = true
                        hex = newColor.toHex()
                        isUpdating = false
                    }

                HStack(spacing: Spacing.xs) {
                    Text("#")
                        .font(.mono)
                        .foregroundStyle(Color.textTertiary)

                    TextField("000000", text: Binding(
                        get: { hex.replacingOccurrences(of: "#", with: "") },
                        set: { newVal in
                            let cleaned = newVal.replacingOccurrences(of: "#", with: "")
                                .filter { $0.isHexDigit }
                                .prefix(6)
                            hex = "#\(cleaned)"
                            if cleaned.count == 6 {
                                isUpdating = true
                                pickerColor = Color(hex: String(cleaned))
                                isUpdating = false
                            }
                        }
                    ))
                    .font(.mono)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .accessibilityLabel("\(label) hex renk kodu")
                }
                .padding(.horizontal, Spacing.md)
                .padding(.vertical, Spacing.sm)
                .background(Color.bgTertiary.opacity(0.5))
                .clipShape(RoundedRectangle(cornerRadius: Radius.sm))

                Spacer()
            }
        }
        .onAppear {
            if !hex.isEmpty { pickerColor = Color(hex: hex) }
        }
        .onChange(of: hex) { _, newHex in
            guard !isUpdating, !newHex.isEmpty else { return }
            isUpdating = true
            pickerColor = Color(hex: newHex)
            isUpdating = false
        }
    }
}

extension Color {
    func toHex() -> String {
        let uiColor = UIColor(self)
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
        uiColor.getRed(&r, green: &g, blue: &b, alpha: &a)
        return String(format: "#%02X%02X%02X", Int(r * 255), Int(g * 255), Int(b * 255))
    }
}
