import SwiftUI
import NukeUI

struct AppearanceEditorView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(AppState.self) private var appState
    var page: Page?
    var onSave: () -> Void

    @State private var themeId: String?
    @State private var backgroundColor: String = "#09090b"
    @State private var buttonColor: String = "#e11d6d"
    @State private var buttonTextColor: String = "#ffffff"
    @State private var textColor: String = "#a1a1aa"
    @State private var titleColor: String = "#ffffff"
    @State private var fontFamily: String = "Inter"
    @State private var buttonStyle: String = "rounded"
    @State private var buttonShape: String = "rounded"
    @State private var wallpaperStyle: String = "fill"
    @State private var gradientStart: String = ""
    @State private var gradientEnd: String = ""
    @State private var headerLayout: String = "classic"
    @State private var titleSize: String = "small"
    @State private var showBranding: Bool = true

    @State private var backgroundImage: String = ""
    @State private var showThemePicker = false
    @State private var showBgImagePicker = false
    @State private var isSaving = false
    @State private var error: String?
    @State private var toast: Toast?
    @State private var showPaywall = false

    private var isPaid: Bool {
        appState.currentUser?.effectivePlan != .free
    }

    var body: some View {
        NavigationStack {
            Form {
                // Theme
                Section("Tema") {
                    Button {
                        showThemePicker = true
                    } label: {
                        HStack {
                            Text("Tema Seç")
                                .foregroundStyle(Color.textPrimary)
                            Spacer()
                            if let name = ThemePreset.find(themeId)?.name {
                                Text(name)
                                    .foregroundStyle(Color.textTertiary)
                            }
                            Image(systemName: "chevron.right")
                                .font(.bodySmall)
                                .foregroundStyle(Color.textTertiary)
                        }
                    }
                }

                // Colors
                Section("Renkler") {
                    colorRow(label: "Arka Plan", value: $backgroundColor)
                    colorRow(label: "Buton", value: $buttonColor)
                    colorRow(label: "Buton Yazı", value: $buttonTextColor)
                    colorRow(label: "Metin", value: $textColor)
                    colorRow(label: "Başlık", value: $titleColor)
                }

                // Wallpaper
                Section("Duvar Kağıdı") {
                    Picker("Stil", selection: $wallpaperStyle) {
                        ForEach(WallpaperStyleOption.all) { opt in
                            Text(opt.label).tag(opt.id)
                        }
                    }

                    if wallpaperStyle == "gradient" {
                        colorRow(label: "Gradyan Başlangıç", value: $gradientStart)
                        colorRow(label: "Gradyan Bitiş", value: $gradientEnd)
                    }

                    // Background image
                    VStack(alignment: .leading, spacing: Spacing.sm) {
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("Arka plan görseli")
                                    .font(.titleSmall)
                                    .foregroundStyle(Color.textPrimary)
                                Text("Seçili duvar kağıdının altında görünür")
                                    .font(.bodySmall)
                                    .foregroundStyle(Color.textTertiary)
                            }

                            Spacer()

                            if !backgroundImage.isEmpty {
                                Button("Kaldır") {
                                    backgroundImage = ""
                                }
                                .font(.bodySmall)
                                .foregroundStyle(Color.error)
                            }
                        }

                        if !backgroundImage.isEmpty, let url = ImageURL.variant(backgroundImage, .lg) {
                            ZStack {
                                LazyImage(url: url) { state in
                                    if let image = state.image {
                                        image.resizable().aspectRatio(contentMode: .fill)
                                    } else {
                                        Color.bgTertiary
                                    }
                                }
                                .frame(height: 120)
                                .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                                .accessibilityLabel("Arka plan görseli")

                                Button("Değiştir") {
                                    showBgImagePicker = true
                                }
                                .font(.bodySmall)
                                .foregroundStyle(.white)
                                .padding(.horizontal, Spacing.md)
                                .padding(.vertical, Spacing.xs)
                                .background(.black.opacity(0.5))
                                .clipShape(RoundedRectangle(cornerRadius: Radius.sm))
                            }
                        } else {
                            Button {
                                showBgImagePicker = true
                            } label: {
                                HStack {
                                    Image(systemName: "photo.on.rectangle.angled")
                                    Text("Görsel Yükle")
                                }
                                .font(.bodySmall)
                                .foregroundStyle(Color.brand)
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, Spacing.lg)
                                .background(Color.bgTertiary.opacity(0.3))
                                .overlay {
                                    RoundedRectangle(cornerRadius: Radius.md)
                                        .stroke(style: StrokeStyle(lineWidth: 1, dash: [6]))
                                        .foregroundStyle(Color.borderDefault)
                                }
                                .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                            }
                        }
                    }
                }

                // Buttons
                Section("Buton Stili") {
                    Picker("Şekil", selection: $buttonShape) {
                        ForEach(ButtonShapeOption.all) { opt in
                            Text(opt.label).tag(opt.id)
                        }
                    }

                    Picker("Stil", selection: $buttonStyle) {
                        ForEach(ButtonStyleOption.all) { opt in
                            Text(opt.label).tag(opt.id)
                        }
                    }
                }

                // Typography
                Section("Yazı Tipi") {
                    Picker("Font", selection: $fontFamily) {
                        ForEach(FontOption.all) { font in
                            HStack {
                                Text(font.label)
                                if !font.isFree && !isPaid {
                                    Image(systemName: "lock.fill")
                                        .font(.caption)
                                        .foregroundStyle(Color.warning)
                                }
                            }
                            .tag(font.id)
                        }
                    }
                    .onChange(of: fontFamily) { oldValue, newValue in
                        if let selected = FontOption.all.first(where: { $0.id == newValue }),
                           !selected.isFree && !isPaid {
                            fontFamily = oldValue
                            showPaywall = true
                        }
                    }
                }

                // Layout
                Section("Düzen") {
                    Picker("Başlık Düzeni", selection: $headerLayout) {
                        ForEach(HeaderLayoutOption.all) { opt in
                            Text(opt.label).tag(opt.id)
                        }
                    }

                    Picker("Başlık Boyutu", selection: $titleSize) {
                        ForEach(TitleSizeOption.all) { opt in
                            Text(opt.label).tag(opt.id)
                        }
                    }
                }

                // Branding
                Section {
                    Toggle("\"Powered by Tikla\" Göster", isOn: $showBranding)
                        .disabled(!isPaid)
                }

                if let error {
                    Section {
                        Text(error)
                            .foregroundStyle(Color.error)
                            .font(.bodySmall)
                    }
                }
            }
            .scrollContentBackground(.hidden)
            .background(Color.bgPrimary)
            .navigationTitle("Görünüm")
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
                ToolbarItem(placement: .confirmationAction) {
                    Button("Kaydet") {
                        Task { await save() }
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(Color.brand)
                    .disabled(isSaving)
                }
            }
            .sheet(isPresented: $showThemePicker) {
                ThemePickerView(currentThemeId: themeId) { theme in
                    applyTheme(theme)
                }
            }
            .sheet(isPresented: $showBgImagePicker) {
                MediaPickerView(type: .thumbnail) { url in
                    backgroundImage = url
                }
            }
            .onAppear { loadCurrent() }
            .toast($toast)
            .sheet(isPresented: $showPaywall) {
                PaywallView()
            }
        }
    }

    private func colorRow(label: String, value: Binding<String>) -> some View {
        HexColorPicker(label: label, hex: value)
    }

    private func applyTheme(_ theme: ThemePreset) {
        themeId = theme.id
        backgroundColor = theme.bg
        buttonColor = theme.buttonColor
        buttonTextColor = theme.buttonTextColor
        textColor = theme.textColor
        titleColor = theme.titleColor
        fontFamily = theme.fontFamily
        wallpaperStyle = theme.wallpaperStyle
        gradientStart = theme.gradientStart ?? ""
        gradientEnd = theme.gradientEnd ?? ""
        buttonStyle = theme.buttonStyle
        buttonShape = theme.buttonShape
    }

    private var effectivePage: Page? {
        page ?? appState.mainPage
    }

    private func loadCurrent() {
        guard let page = effectivePage else { return }
        themeId = page.themeId ?? page.theme
        backgroundColor = page.backgroundColor ?? "#09090b"
        buttonColor = page.buttonColor ?? "#e11d6d"
        buttonTextColor = page.buttonTextColor ?? "#ffffff"
        textColor = page.textColor ?? "#a1a1aa"
        titleColor = page.titleColor ?? "#ffffff"
        fontFamily = page.fontFamily ?? "Inter"
        buttonStyle = page.buttonStyle ?? "rounded"
        buttonShape = page.buttonShape ?? "rounded"
        wallpaperStyle = page.wallpaperStyle ?? "fill"
        gradientStart = page.gradientStartColor ?? ""
        gradientEnd = page.gradientEndColor ?? ""
        headerLayout = page.headerLayout ?? "classic"
        titleSize = page.titleSize ?? "small"
        showBranding = page.showBranding ?? true
        backgroundImage = page.backgroundImage ?? ""
    }

    private func save() async {
        isSaving = true
        defer { isSaving = false }

        struct AppearanceBody: Encodable {
            let themeId: String?
            let backgroundColor: String
            let buttonColor: String
            let buttonTextColor: String
            let textColor: String
            let titleColor: String
            let fontFamily: String
            let buttonStyle: String
            let buttonShape: String
            let wallpaperStyle: String
            let gradientStartColor: String?
            let gradientEndColor: String?
            let backgroundImage: String?
            let headerLayout: String
            let titleSize: String
            let showBranding: Bool
        }

        let body = AppearanceBody(
            themeId: themeId,
            backgroundColor: backgroundColor,
            buttonColor: buttonColor,
            buttonTextColor: buttonTextColor,
            textColor: textColor,
            titleColor: titleColor,
            fontFamily: fontFamily,
            buttonStyle: buttonStyle,
            buttonShape: buttonShape,
            wallpaperStyle: wallpaperStyle,
            gradientStartColor: gradientStart.isEmpty ? nil : gradientStart,
            gradientEndColor: gradientEnd.isEmpty ? nil : gradientEnd,
            backgroundImage: backgroundImage.isEmpty ? nil : backgroundImage,
            headerLayout: headerLayout,
            titleSize: titleSize,
            showBranding: showBranding
        )

        do {
            if let page = effectivePage {
                let _: Page = try await APIClient.shared.patch(.updatePage(id: page.id), body: body)
            } else {
                let _: Profile = try await APIClient.shared.patch(.updateAppearance, body: body)
            }
            onSave()
            Haptics.success()
            toast = Toast(message: "Tasarım kaydedildi, güzel olmuş!", type: .success)
            try? await Task.sleep(for: .seconds(0.6))
            dismiss()
        } catch let apiError as APIError {
            Haptics.error()
            toast = Toast(message: apiError.errorDescription ?? "Görünüm kaydedilemedi", type: .error)
        } catch {
            Haptics.error()
            toast = Toast(message: "Bağlantı hatası. Tekrar deneyin.", type: .error)
        }
    }
}
