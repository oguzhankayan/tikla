import SwiftUI
import CoreImage.CIFilterBuiltins

struct QRCodeView: View {
    @Environment(AppState.self) private var appState
    var slug: String
    @State private var selectedSlug: String = ""
    @State private var qrImage: UIImage?
    @State private var toast: Toast?

    // Customization
    @State private var selectedPreset = 0
    @State private var qrSize: CGFloat = min(UIScreen.main.bounds.width * 0.72, 320)

    private static let colorPresets: [(label: String, fg: String, bg: String)] = [
        ("Klasik", "#000000", "#ffffff"),
        ("Marka", "#7c5cff", "#ffffff"),
        ("Koyu", "#ffffff", "#18181b"),
        ("Okyanus", "#0ea5e9", "#f0f9ff"),
        ("Orman", "#16a34a", "#f0fdf4"),
    ]

    private var preset: (label: String, fg: String, bg: String) {
        Self.colorPresets[selectedPreset]
    }

    private var url: String { "https://tikla.to/\(selectedSlug)" }
    private var pages: [Page] { appState.pages }

    var body: some View {
        ScrollView {
            VStack(spacing: 0) {
                // Page picker
                if pages.count > 1 {
                    pagePicker
                        .padding(.bottom, Spacing.lg)
                }

                // QR Code + URL — tight group
                VStack(spacing: Spacing.md) {
                    if let qrImage {
                        Image(uiImage: qrImage)
                            .interpolation(.none)
                            .resizable()
                            .aspectRatio(1, contentMode: .fit)
                            .frame(maxWidth: qrSize)
                            .padding(Spacing.xl)
                            .background(Color(hex: preset.bg))
                            .clipShape(RoundedRectangle(cornerRadius: Radius.xl))
                            .shadow(color: .black.opacity(0.15), radius: 12, y: 6)
                            .accessibilityLabel("tikla.to/\(selectedSlug) QR kodu")
                    }

                    Text(url)
                        .font(.mono)
                        .foregroundStyle(Color.textTertiary)
                }

                // Actions
                HStack(spacing: Spacing.sm) {
                    Button {
                        UIPasteboard.general.string = url
                        Haptics.success()
                        toast = Toast(message: "Kopyalandı", type: .success)
                    } label: {
                        Label("Kopyala", systemImage: "doc.on.doc")
                    }
                    .accessibilityLabel("URL'yi kopyala")

                    if let qrImage {
                        ShareLink(
                            item: Image(uiImage: qrImage),
                            preview: SharePreview("QR Kod — tikla.to/\(selectedSlug)", image: Image(uiImage: qrImage))
                        ) {
                            Label("Paylaş", systemImage: "square.and.arrow.up")
                        }

                        Button {
                            saveToPhotos(qrImage)
                        } label: {
                            Label("Kaydet", systemImage: "arrow.down.to.line")
                        }
                        .accessibilityLabel("Fotoğraflara kaydet")
                    }
                }
                .font(.bodySmall.weight(.medium))
                .foregroundStyle(Color.textSecondary)
                .buttonStyle(.bordered)
                .tint(Color.textSecondary)
                .padding(.top, Spacing.lg)

                // Customization
                VStack(alignment: .leading, spacing: Spacing.lg) {
                    // Color theme
                    VStack(alignment: .leading, spacing: Spacing.md) {
                        Text("Renk Teması")
                            .font(.sectionHeader)
                            .foregroundStyle(Color.textTertiary)
                            .textCase(.uppercase)
                            .tracking(0.5)

                        HStack(spacing: Spacing.sm) {
                            ForEach(Array(Self.colorPresets.enumerated()), id: \.offset) { index, p in
                                Button {
                                    selectedPreset = index
                                } label: {
                                    VStack(spacing: Spacing.xs) {
                                        ZStack {
                                            Circle()
                                                .fill(Color(hex: p.bg))
                                                .frame(width: 36, height: 36)
                                            Circle()
                                                .fill(Color(hex: p.fg))
                                                .frame(width: 18, height: 18)
                                        }
                                        .overlay {
                                            if selectedPreset == index {
                                                Circle()
                                                    .stroke(Color.brand, lineWidth: 2)
                                                    .frame(width: 40, height: 40)
                                            }
                                        }

                                        Text(p.label)
                                            .font(.caption)
                                            .foregroundStyle(selectedPreset == index ? Color.textPrimary : Color.textTertiary)
                                    }
                                }
                                .buttonStyle(.plain)
                                .accessibilityLabel("\(p.label) teması")
                            }
                        }
                    }

                    // Size
                    VStack(alignment: .leading, spacing: Spacing.sm) {
                        HStack {
                            Text("Boyut")
                                .font(.sectionHeader)
                                .foregroundStyle(Color.textTertiary)
                                .textCase(.uppercase)
                                .tracking(0.5)
                            Spacer()
                            Text("\(Int(qrSize))px")
                                .font(.monoSmall)
                                .foregroundStyle(Color.textTertiary)
                        }

                        Slider(value: $qrSize, in: 200...400, step: 20)
                            .tint(Color.brand)
                    }
                }
                .padding(Spacing.lg)
                .liquidGlass(fallback: Color.bgSecondary.opacity(0.5), in: RoundedRectangle(cornerRadius: Radius.lg))
                .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
                .overlay {
                    RoundedRectangle(cornerRadius: Radius.lg)
                        .stroke(Color.borderDefault, lineWidth: 1)
                }
                .padding(.top, Spacing.xxl)
            }
            .padding(.horizontal, Spacing.lg)
            .padding(.top, Spacing.md)
            .padding(.bottom, Spacing.xl)
        }
        .background(Color.bgPrimary)
        .navigationTitle("QR Kod")
        .navigationBarTitleDisplayMode(.inline)
        .toast($toast)
        .onAppear {
            if selectedSlug.isEmpty {
                selectedSlug = slug
            }
        }
        .task(id: "\(selectedSlug)-\(selectedPreset)-\(qrSize)") {
            await generateQR()
        }
    }

    // MARK: - Page Picker

    private var pagePicker: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: Spacing.sm) {
                ForEach(pages) { page in
                    Button {
                        selectedSlug = page.slug
                    } label: {
                        VStack(spacing: Spacing.xs) {
                            Text(page.displayName ?? page.title)
                                .font(.bodySmall.weight(selectedSlug == page.slug ? .semibold : .regular))
                                .lineLimit(1)

                            if page.isMain {
                                Text("Ana Sayfa")
                                    .font(.caption)
                                    .foregroundStyle(Color.textTertiary)
                            }
                        }
                        .foregroundStyle(selectedSlug == page.slug ? .white : Color.textSecondary)
                        .padding(.horizontal, Spacing.lg)
                        .padding(.vertical, Spacing.md)
                        .background(selectedSlug == page.slug ? Color.brand : Color.bgTertiary.opacity(0.4))
                        .clipShape(RoundedRectangle(cornerRadius: Radius.sm))
                    }
                }
            }
        }
    }

    // MARK: - QR Generation

    private func generateQR() async {
        let currentUrl = url
        let fgHex = preset.fg
        let bgHex = preset.bg

        let image = await Task.detached(priority: .userInitiated) {
            let context = CIContext()
            let filter = CIFilter.qrCodeGenerator()
            filter.message = Data(currentUrl.utf8)
            filter.correctionLevel = "H"

            guard let outputImage = filter.outputImage else { return nil as UIImage? }

            // Apply colors
            let fgColor = CIColor(color: UIColor(Color(hex: fgHex)))
            let bgColor = CIColor(color: UIColor(Color(hex: bgHex)))

            let colorFilter = CIFilter.falseColor()
            colorFilter.inputImage = outputImage
            colorFilter.color0 = fgColor
            colorFilter.color1 = bgColor

            guard let coloredImage = colorFilter.outputImage else { return nil as UIImage? }

            let scale = 10.0
            let scaled = coloredImage.transformed(by: CGAffineTransform(scaleX: scale, y: scale))

            guard let cgImage = context.createCGImage(scaled, from: scaled.extent) else { return nil as UIImage? }
            return UIImage(cgImage: cgImage)
        }.value

        await MainActor.run {
            qrImage = image
        }
    }

    // MARK: - Save to Photos

    private func saveToPhotos(_ image: UIImage) {
        UIImageWriteToSavedPhotosAlbum(image, nil, nil, nil)
        Haptics.success()
        toast = Toast(message: "QR kod kaydedildi, paylaşmaya hazır!", type: .success)
    }
}
