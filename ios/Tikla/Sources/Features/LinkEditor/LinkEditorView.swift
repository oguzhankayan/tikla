import SwiftUI

// MARK: - Shared date formatters (cached, locale-fixed for API compatibility)
private let eventDateFormatter: DateFormatter = {
    let fmt = DateFormatter()
    fmt.dateFormat = "yyyy-MM-dd"
    fmt.locale = Locale(identifier: "en_US_POSIX")
    return fmt
}()

private let eventTimeFormatter: DateFormatter = {
    let fmt = DateFormatter()
    fmt.dateFormat = "HH:mm"
    fmt.locale = Locale(identifier: "en_US_POSIX")
    return fmt
}()

struct LinkEditorView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(AppState.self) private var appState
    var link: TiklaLink?
    var pageId: String?
    var defaultType: LinkType = .link
    var onSave: (TiklaLink) -> Void

    @State private var title = ""
    @State private var url = ""
    @State private var linkType: LinkType = .link
    @State private var isActive = true
    @State private var isPinned = false
    @State private var thumbnailUrl = ""
    @State private var hadThumbnail = false  // tracks if link originally had a thumbnail

    // Scheduling
    @State private var enableScheduling = false
    @State private var scheduledStart = Date()
    @State private var scheduledEnd = Date().addingTimeInterval(86400)

    // Styling
    @State private var linkLayout: LinkLayout = .horizontal
    @State private var alignment: LinkAlignment = .center
    @State private var fontWeight: Int = 600
    @State private var bgColor = ""
    @State private var titleColor = ""
    @State private var useProfileColor = true

    // Event metadata
    @State private var eventDatePicker = Date()
    @State private var eventTimePicker = Date()
    @State private var eventDate = ""
    @State private var eventTime = ""
    @State private var eventLocation = ""
    @State private var eventDescription = ""
    @State private var ticketUrl = ""

    // Music metadata
    @State private var artistName = ""
    @State private var spotifyUrl = ""
    @State private var appleMusicUrl = ""
    @State private var youtubeMusicUrl = ""
    @State private var soundcloudUrl = ""

    // Map metadata
    @State private var address = ""
    @State private var directionsUrl = ""

    // Contact form
    @State private var formTitle = ""
    @State private var formDescription = ""

    // Email collect
    @State private var emailHeading = ""
    @State private var emailButtonText = ""
    @State private var emailPlaceholder = ""

    // Shop product
    @State private var productPrice = ""
    @State private var productCurrency = "TRY"
    @State private var productOriginalPrice = ""
    @State private var productImageUrl = ""

    // Thumbnail
    @State private var isFetchingThumbnail = false
    @State private var showImagePicker = false

    // Exclusive content
    @State private var exclusiveDescription = ""
    @State private var exclusiveUnlockText = "İçeriği Aç"
    @State private var exclusiveContentUrl = ""

    // YouTube
    @State private var youtubeUrl = ""
    @State private var youtubeVideoId = ""
    @State private var youtubeError: String?
    @State private var youtubeDetected = false

    @State private var urlDebounceTask: Task<Void, Never>?
    @State private var isSaving = false
    @State private var error: String?
    @State private var showAdvanced = false
    @State private var toast: Toast?

    private var isEditing: Bool { link != nil }
    private var isPaid: Bool { appState.currentUser?.effectivePlan != .free }
    private var isPro: Bool { appState.currentUser?.effectivePlan.exclusiveContent ?? false }

    var body: some View {
        NavigationStack {
            Form {
                // Type selector (only for new links)
                if !isEditing {
                    Section {
                        Picker("Tip", selection: $linkType) {
                            ForEach(LinkType.allCases.filter { !$0.isHidden }, id: \.self) { type in
                                if type.requiresPro && !isPro {
                                    Label("\(type.displayName) \u{1F512} Pro", systemImage: type.systemIcon)
                                        .tag(type)
                                } else if type.requiresPaid && !isPaid {
                                    Label("\(type.displayName) \u{1F512} Pro", systemImage: type.systemIcon)
                                        .tag(type)
                                } else {
                                    Label(type.displayName, systemImage: type.systemIcon)
                                        .tag(type)
                                }
                            }
                        }
                    }
                }

                // Pro gate for paid link types — blocks form when not paid
                // Exclusive content requires Pro/Business, others just require non-free
                if (linkType.requiresPro && !isPro) || (linkType.requiresPaid && !linkType.requiresPro && !isPaid) {
                    Section {
                        VStack(spacing: Spacing.md) {
                            Image(systemName: "lock.fill")
                                .font(.iconHero)
                                .foregroundStyle(Color.brand)

                            Text("Pro Özellik")
                                .font(.titleSmall)
                                .foregroundStyle(Color.textPrimary)

                            Text("\(linkType.displayName) eklemek için Pro'ya geç")
                                .font(.bodySmall)
                                .foregroundStyle(Color.textTertiary)
                                .multilineTextAlignment(.center)

                            ProUpgradeBanner(message: "Pro'ya Geç!")
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, Spacing.xl)
                    }
                    .listRowBackground(Color.clear)
                    .listRowInsets(EdgeInsets())
                }

                // Content
                Section("İçerik") {
                    TextField("Başlık", text: $title)

                    if linkType.needsURL {
                        TextField("URL", text: $url)
                            .textInputAutocapitalization(.never)
                            .keyboardType(.URL)
                            .onSubmit { Task { await detectYouTubeVideo() } }
                            .onChange(of: url) {
                                youtubeDetected = false
                                // Auto-fetch metadata after 1s debounce
                                urlDebounceTask?.cancel()
                                urlDebounceTask = Task {
                                    try? await Task.sleep(for: .seconds(1))
                                    guard !Task.isCancelled else { return }
                                    await detectYouTubeVideo()
                                    if !youtubeDetected {
                                        await fetchMetadata()
                                    }
                                }
                            }
                    }

                    if youtubeDetected {
                        HStack(spacing: Spacing.sm) {
                            Image(systemName: "checkmark.circle.fill")
                                .foregroundStyle(Color.success)
                            Text("YouTube video linki algılandı. Thumbnail otomatik eklendi.")
                                .font(.caption)
                                .foregroundStyle(Color.success)
                        }
                    }
                }

                // Thumbnail — all link sizes and shop products
                if linkType == .link || linkType == .shopProduct {
                    Section("Önizleme Görseli") {
                        if !thumbnailUrl.isEmpty {
                            HStack {
                                AsyncImage(url: ImageURL.optimized(thumbnailUrl, width: 60)) { image in
                                    image.resizable().aspectRatio(contentMode: .fill)
                                } placeholder: {
                                    Color.bgTertiary
                                }
                                .frame(width: 60, height: 60)
                                .clipShape(RoundedRectangle(cornerRadius: Radius.sm))
                                .accessibilityLabel("Bağlantı önizleme görseli")

                                Spacer()

                                Button("Kaldır") {
                                    thumbnailUrl = ""
                                }
                                .font(.bodySmall)
                                .foregroundStyle(Color.error)
                            }
                        }

                        Button {
                            showImagePicker = true
                        } label: {
                            Label(
                                thumbnailUrl.isEmpty ? "Resim Yükle" : "Resmi Değiştir",
                                systemImage: "photo.on.rectangle.angled"
                            )
                            .foregroundStyle(Color.brand)
                        }

                        Text("Maks. 5MB · JPG, PNG, WEBP")
                            .font(.caption)
                            .foregroundStyle(Color.textTertiary)
                    }
                }

                // Type-specific sections
                switch linkType {
                case .header: headerSection
                case .event: eventSection
                case .musicLink: musicSection
                case .map: mapSection
                case .contactForm: contactFormSection
                case .emailCollect: emailCollectSection
                case .shopProduct: shopProductSection
                case .youtube: youtubeSection
                case .exclusiveContent: exclusiveContentSection
                default: EmptyView()
                }

                // Platform detection badge
                if linkType == .link && !url.isEmpty {
                    let platform = detectPlatform(url)
                    if let platform {
                        Section {
                            HStack(spacing: Spacing.sm) {
                                Image(systemName: "bolt.fill")
                                    .foregroundStyle(Color.success)
                                Text("\(platform) algılandı — deep link otomatik aktif")
                                    .font(.bodySmall)
                                    .foregroundStyle(Color.success)
                            }
                        }
                    }

                    // Affiliate warning
                    if hasAffiliateParams(url) {
                        Section {
                            HStack(spacing: Spacing.sm) {
                                Image(systemName: "exclamationmark.triangle.fill")
                                    .foregroundStyle(Color.warning)
                                Text("Bu URL affiliate parametreleri içeriyor. Ziyaretçileriniz bunu görebilir.")
                                    .font(.bodySmall)
                                    .foregroundStyle(Color.warning)
                            }
                        }
                    }
                }

                // MARK: - Advanced Settings
                Section {
                    DisclosureGroup("Gelişmiş Ayarlar", isExpanded: $showAdvanced) {
                        EmptyView() // content is in sections below
                    }
                    .font(.bodyMedium.weight(.medium))
                    .foregroundStyle(Color.textSecondary)
                }

                if showAdvanced {

                // Styling (for standard links)
                if linkType == .link {
                    Section("Görünüm") {
                        // Layout picker — 5 types
                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: Spacing.sm) {
                                ForEach(LinkLayout.allCases, id: \.self) { layout in
                                    Button {
                                        linkLayout = layout
                                    } label: {
                                        VStack(spacing: 6) {
                                            Image(systemName: layout.systemIcon)
                                                .font(.system(size: 20))
                                                .frame(height: 32)

                                            Text(layout.displayName)
                                                .font(.caption)
                                                .foregroundStyle(linkLayout == layout ? Color.brand : Color.textTertiary)
                                        }
                                        .frame(width: 72)
                                        .padding(.vertical, Spacing.sm)
                                        .overlay {
                                            RoundedRectangle(cornerRadius: Radius.md)
                                                .stroke(linkLayout == layout ? Color.brand : Color.borderDefault, lineWidth: linkLayout == layout ? 2 : 1)
                                        }
                                        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                                    }
                                    .buttonStyle(.plain)
                                    .accessibilityLabel("\(layout.displayName) düzen")
                                    .accessibilityAddTraits(linkLayout == layout ? .isSelected : [])
                                }
                            }
                        }
                    }

                    Section("Rengi Özelleştir") {
                        Toggle("Tema Rengi Kullan", isOn: $useProfileColor)

                        if !useProfileColor {
                            HexColorPicker(label: "Arka Plan Rengi", hex: $bgColor)
                            HexColorPicker(label: "Yazı Rengi", hex: $titleColor)
                        }
                    }
                }

                // Scheduling
                Section("Zamanlama") {
                    Toggle("Zamanla", isOn: $enableScheduling)
                        .disabled(!isPaid)

                    if !isPaid {
                        ProUpgradeBanner(message: "Zamanlama özelliği için planını yükselt")
                    }

                    if enableScheduling && isPaid {
                        DatePicker("Başlangıç", selection: $scheduledStart, displayedComponents: [.date, .hourAndMinute])
                        DatePicker("Bitiş", selection: $scheduledEnd, displayedComponents: [.date, .hourAndMinute])
                    }
                }

                // Status
                Section {
                    Toggle("Aktif", isOn: $isActive)
                }

                } // end if showAdvanced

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
            .scrollDismissesKeyboard(.interactively)
            .navigationTitle(isEditing ? "Bağlantıyı Düzenle" : "Yeni Bağlantı")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("İptal") {
                        dismiss()
                    }
                    .foregroundStyle(Color.textSecondary)
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button(isEditing ? "Kaydet" : "Ekle") {
                        Task { await save() }
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(Color.brand)
                    .disabled(title.isEmpty || isSaving || (linkType.requiresPro && !isPro) || (linkType.requiresPaid && !isPaid) || (linkType == .youtube && youtubeVideoId.isEmpty))
                }
            }
            .onAppear {
                if link == nil {
                    linkType = defaultType
                    // Initialize event date/time strings from picker defaults
                    eventDate = eventDateFormatter.string(from: eventDatePicker)
                    eventTime = eventTimeFormatter.string(from: eventTimePicker)
                }
                loadLink()
                if isEditing { showAdvanced = true }
            }
            .sheet(isPresented: $showImagePicker) {
                MediaPickerView(type: .thumbnail) { url in
                    thumbnailUrl = url
                    toast = Toast(message: "Görsel yüklendi, çok iyi!", type: .success)
                }
            }
            .toast($toast)
        }
        .presentationDetents([.large])
    }

    // MARK: - Type-specific sections

    private var headerSection: some View {
        Group {
            Section("Hizalama") {
                Picker("Hizalama", selection: $alignment) {
                    Label("Sol", systemImage: "text.alignleft").tag(LinkAlignment.left)
                    Label("Orta", systemImage: "text.aligncenter").tag(LinkAlignment.center)
                    Label("Sağ", systemImage: "text.alignright").tag(LinkAlignment.right)
                }
                .pickerStyle(.segmented)
                .listRowBackground(Color.bgSecondary)
            }

            Section("Font Ağırlığı") {
                HStack(spacing: Spacing.md) {
                    Text("A")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                    Slider(value: Binding(
                        get: { Double(fontWeight - 300) / 600.0 },
                        set: { fontWeight = Int($0 * 600) + 300 }
                    ), in: 0...1)
                    .tint(Color.brand)
                    Text("A")
                        .font(.bodyLarge.weight(.bold))
                        .foregroundStyle(Color.textPrimary)
                }
            }

            Section("Renk") {
                Toggle("Tema Rengi Kullan", isOn: $useProfileColor)

                if !useProfileColor {
                    HexColorPicker(label: "Başlık Rengi", hex: $titleColor)
                    HexColorPicker(label: "Arka Plan Rengi", hex: $bgColor)
                }
            }
        }
    }

    private var eventSection: some View {
        Group {
            Section("Etkinlik Detayları") {
                DatePicker("Tarih", selection: $eventDatePicker, displayedComponents: .date)
                    .onChange(of: eventDatePicker) { _, newValue in
                        eventDate = eventDateFormatter.string(from: newValue)
                    }

                DatePicker("Saat", selection: $eventTimePicker, displayedComponents: .hourAndMinute)
                    .onChange(of: eventTimePicker) { _, newValue in
                        eventTime = eventTimeFormatter.string(from: newValue)
                    }

                TextField("Konum", text: $eventLocation)
                TextField("Açıklama", text: $eventDescription)
            }

            Section("Bilet") {
                TextField("Bilet URL (opsiyonel)", text: $ticketUrl)
                    .textInputAutocapitalization(.never)
                    .keyboardType(.URL)
            }
        }
    }

    private let musicPlatforms: [(key: String, label: String, color: String)] = [
        ("spotify", "Spotify", "#1DB954"),
        ("appleMusic", "Apple Music", "#FA2D48"),
        ("youtubeMusic", "YouTube Music", "#FF0000"),
        ("deezer", "Deezer", "#A238FF"),
        ("tidal", "Tidal", "#000000"),
        ("amazonMusic", "Amazon Music", "#25D1DA"),
        ("soundcloud", "SoundCloud", "#FF5500"),
    ]

    @State private var selectedMusicPlatform: String = "spotify"

    private var musicSection: some View {
        Section("Müzik Bağlantısı") {
            TextField("Sanatçı / Şarkı Adı", text: $artistName)

            // Platform picker
            VStack(alignment: .leading, spacing: Spacing.sm) {
                Text("Platform")
                    .font(.bodySmall.weight(.medium))
                    .foregroundStyle(Color.textSecondary)

                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: Spacing.sm) {
                        ForEach(musicPlatforms, id: \.key) { platform in
                            Button {
                                selectedMusicPlatform = platform.key
                            } label: {
                                HStack(spacing: Spacing.xs) {
                                    Circle()
                                        .fill(Color(hex: platform.color))
                                        .frame(width: 8, height: 8)
                                    Text(platform.label)
                                        .font(.bodySmall)
                                }
                                .foregroundStyle(selectedMusicPlatform == platform.key ? .white : Color.textSecondary)
                                .padding(.horizontal, Spacing.md)
                                .padding(.vertical, Spacing.sm)
                                .background(selectedMusicPlatform == platform.key ? Color.brand : Color.bgTertiary.opacity(0.4))
                                .clipShape(Capsule())
                                .accessibilityLabel(platform.label)
                                .accessibilityAddTraits(selectedMusicPlatform == platform.key ? .isSelected : [])
                            }
                        }
                    }
                }
            }

            // Single URL input for selected platform
            let platformLabel = musicPlatforms.first { $0.key == selectedMusicPlatform }?.label ?? "Müzik"
            HStack {
                TextField("\(platformLabel) URL", text: $spotifyUrl)
                    .textInputAutocapitalization(.never)
                    .keyboardType(.URL)
                    .onSubmit { Task { await fetchMusicMeta() } }

                if !spotifyUrl.isEmpty {
                    Button {
                        Task { await fetchMusicMeta() }
                    } label: {
                        if isFetchingThumbnail {
                            ProgressView().scaleEffect(0.8)
                        } else {
                            Image(systemName: "arrow.down.circle")
                                .foregroundStyle(Color.brand)
                        }
                    }
                    .disabled(isFetchingThumbnail)
                }
            }

            // Auto-fetched cover
            if !thumbnailUrl.isEmpty {
                HStack(spacing: Spacing.md) {
                    AsyncImage(url: ImageURL.optimized(thumbnailUrl, width: 56)) { image in
                        image.resizable().aspectRatio(contentMode: .fill)
                    } placeholder: {
                        Color.bgTertiary
                    }
                    .frame(width: 56, height: 56)
                    .clipShape(RoundedRectangle(cornerRadius: 8))
                    .accessibilityHidden(true)

                    VStack(alignment: .leading, spacing: 2) {
                        if !title.isEmpty {
                            Text(title)
                                .font(.titleSmall)
                                .foregroundStyle(Color.textPrimary)
                                .lineLimit(1)
                        }
                        if !artistName.isEmpty {
                            Text(artistName)
                                .font(.bodySmall)
                                .foregroundStyle(Color.textTertiary)
                        }
                    }

                    Spacer()

                    Button {
                        thumbnailUrl = ""
                    } label: {
                        Image(systemName: "xmark.circle")
                            .foregroundStyle(Color.textTertiary)
                    }
                }
            }

            Text("URL yapıştırıp ↓ butonuna basın — kapak görseli ve bilgiler otomatik çekilir")
                .font(.caption)
                .foregroundStyle(Color.textTertiary)
        }
    }

    private func fetchMusicMeta() async {
        guard !spotifyUrl.isEmpty else { return }
        isFetchingThumbnail = true
        defer { isFetchingThumbnail = false }

        struct FetchBody: Encodable { let url: String }
        struct MetaResponse: Decodable {
            let thumbnailUrl: String?
            let title: String?
            let description: String?
        }

        do {
            let response: MetaResponse = try await APIClient.shared.post(
                .fetchThumbnail,
                body: FetchBody(url: spotifyUrl)
            )
            if let thumb = response.thumbnailUrl, !thumb.isEmpty {
                thumbnailUrl = thumb
            }
            if let fetchedTitle = response.title, !fetchedTitle.isEmpty {
                // Parse "Artist - Song" or "Song by Artist" format
                if title.isEmpty { title = fetchedTitle }
                if artistName.isEmpty {
                    if fetchedTitle.contains(" - ") {
                        let parts = fetchedTitle.split(separator: " - ", maxSplits: 1)
                        if parts.count == 2 {
                            artistName = String(parts[0])
                            if title.isEmpty || title == fetchedTitle {
                                title = String(parts[1])
                            }
                        }
                    }
                }
            }
        } catch {
            #if DEBUG
            print("[LinkEditor] Music meta fetch failed: \(error)")
            #endif
        }
    }

    private var mapSection: some View {
        Section("Harita Detayları") {
            TextField("Adres", text: $address)
            TextField("Yol Tarifi URL", text: $directionsUrl)
                .textInputAutocapitalization(.never)
                .keyboardType(.URL)
        }
    }

    private var contactFormSection: some View {
        Section("İletişim Formu") {
            TextField("Form Başlığı", text: $formTitle)
            TextField("Form Açıklaması", text: $formDescription)
        }
    }

    private var emailCollectSection: some View {
        Section("E-posta Toplama") {
            TextField("Başlık", text: $emailHeading)
            TextField("Buton Metni", text: $emailButtonText)
            TextField("Yer tutucu metin", text: $emailPlaceholder)
        }
    }

    private var shopProductSection: some View {
        Section("Ürün Bilgileri") {
            HStack {
                TextField("Fiyat", text: $productPrice)
                    .keyboardType(.decimalPad)
                Picker("", selection: $productCurrency) {
                    Text("₺ TRY").tag("TRY")
                    Text("$ USD").tag("USD")
                    Text("€ EUR").tag("EUR")
                    Text("£ GBP").tag("GBP")
                }
                .labelsHidden()
            }
            TextField("İndirimli fiyat (opsiyonel)", text: $productOriginalPrice)
                .keyboardType(.decimalPad)

            Text("Ürün URL'si girildiğinde görsel ve bilgiler otomatik çekilir")
                .font(.caption)
                .foregroundStyle(Color.textTertiary)
        }
    }

    private var youtubeSection: some View {
        Section("YouTube Video") {
            TextField("https://youtube.com/watch?v=...", text: $youtubeUrl)
                .textInputAutocapitalization(.never)
                .keyboardType(.URL)
                .autocorrectionDisabled()
                .onChange(of: youtubeUrl) { _, newValue in
                    youtubeError = nil
                    if let vid = parseYouTubeVideoId(from: newValue) {
                        youtubeVideoId = vid
                        thumbnailUrl = "https://img.youtube.com/vi/\(vid)/hqdefault.jpg"
                        url = newValue
                    } else {
                        youtubeVideoId = ""
                        if !newValue.isEmpty {
                            youtubeError = "Geçerli bir YouTube video URL'si girin"
                        }
                    }
                }

            if !youtubeVideoId.isEmpty {
                HStack(spacing: Spacing.md) {
                    // Thumbnail preview with play overlay
                    ZStack {
                        AsyncImage(url: ImageURL.optimized(thumbnailUrl, width: 80)) { image in
                            image.resizable().aspectRatio(contentMode: .fill)
                        } placeholder: {
                            Color.bgTertiary
                        }
                        .frame(width: 80, height: 45)
                        .clipShape(RoundedRectangle(cornerRadius: 6))

                        Image(systemName: "play.circle.fill")
                            .font(.system(size: 20))
                            .foregroundStyle(.white)
                            .shadow(color: .black.opacity(0.3), radius: 2)
                    }

                    VStack(alignment: .leading, spacing: 2) {
                        Text("Video ID: \(youtubeVideoId)")
                            .font(.mono)
                            .foregroundStyle(Color.textSecondary)
                        Text("Thumbnail otomatik eklendi")
                            .font(.caption)
                            .foregroundStyle(Color.success)
                    }

                    Spacer()
                }
            }

            if let youtubeError {
                Text(youtubeError)
                    .font(.caption)
                    .foregroundStyle(Color.error)
            }
        }
    }

    private var exclusiveContentSection: some View {
        Group {
            Section("Özel İçerik") {
                TextField("İçerik Linki (unlock sonrası açılır)", text: $exclusiveContentUrl)
                    .textInputAutocapitalization(.never)
                    .keyboardType(.URL)
                    .autocorrectionDisabled()

                TextField("Açıklama (opsiyonel)", text: $exclusiveDescription, axis: .vertical)
                    .lineLimit(2...4)

                TextField("Buton Yazısı", text: $exclusiveUnlockText)
            }

            // Thumbnail for exclusive content cover
            Section("Kapak Görseli") {
                if !thumbnailUrl.isEmpty {
                    HStack {
                        AsyncImage(url: ImageURL.optimized(thumbnailUrl, width: 120)) { image in
                            image.resizable().aspectRatio(16/9, contentMode: .fill)
                        } placeholder: {
                            Color.bgTertiary
                        }
                        .frame(width: 120, height: 68)
                        .clipShape(RoundedRectangle(cornerRadius: Radius.sm))

                        Spacer()

                        Button("Kaldır", role: .destructive) {
                            thumbnailUrl = ""
                        }
                        .font(.bodySmall)
                    }
                }

                Button {
                    showImagePicker = true
                } label: {
                    Label(thumbnailUrl.isEmpty ? "Kapak Görseli Ekle" : "Görseli Değiştir", systemImage: "photo")
                }
            }

            Section {
                HStack(spacing: Spacing.sm) {
                    Image(systemName: "info.circle")
                        .foregroundStyle(Color.brand)
                    Text("Ziyaretçiler e-posta adresi girerek içeriğe erişir. E-postalar abone listenize eklenir.")
                        .font(.caption)
                        .foregroundStyle(Color.textTertiary)
                }
            }
        }
    }

    private func parseYouTubeVideoId(from urlString: String) -> String? {
        let pattern = #"(?:youtube\.com\/watch\?.*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})"#
        guard let regex = try? NSRegularExpression(pattern: pattern),
              let match = regex.firstMatch(in: urlString, range: NSRange(urlString.startIndex..., in: urlString)),
              let range = Range(match.range(at: 1), in: urlString) else {
            return nil
        }
        return String(urlString[range])
    }

    // MARK: - Load existing link

    private func loadLink() {
        guard let link else { return }
        title = link.title
        url = link.url ?? ""
        linkType = link.type
        isActive = link.isActive
        isPinned = link.isPinned ?? false
        thumbnailUrl = link.thumbnailUrl ?? ""
        hadThumbnail = !(link.thumbnailUrl ?? "").isEmpty

        if let start = link.scheduledStart {
            enableScheduling = true
            scheduledStart = start
        }
        if let end = link.scheduledEnd {
            scheduledEnd = end
        }

        linkLayout = link.metadata?.size?.normalized ?? .horizontal
        alignment = link.metadata?.alignment ?? .center
        fontWeight = link.metadata?.fontWeight ?? 600
        bgColor = link.metadata?.backgroundColor ?? ""
        titleColor = link.metadata?.titleColor ?? ""
        useProfileColor = link.metadata?.useProfileColor ?? true

        // Event
        eventDate = link.metadata?.eventDate ?? ""
        eventTime = link.metadata?.eventTime ?? ""
        eventLocation = link.metadata?.eventLocation ?? ""
        eventDescription = link.metadata?.eventDescription ?? ""
        ticketUrl = link.metadata?.ticketUrl ?? ""
        // Parse date/time strings into picker values
        if !eventDate.isEmpty {
            if let d = eventDateFormatter.date(from: eventDate) { eventDatePicker = d }
        }
        if !eventTime.isEmpty {
            if let t = eventTimeFormatter.date(from: eventTime) { eventTimePicker = t }
        }

        // Music
        artistName = link.metadata?.artistName ?? ""
        spotifyUrl = link.metadata?.spotifyUrl ?? ""
        appleMusicUrl = link.metadata?.appleMusicUrl ?? ""
        youtubeMusicUrl = link.metadata?.youtubeMusicUrl ?? ""
        soundcloudUrl = link.metadata?.soundcloudUrl ?? ""

        // Map
        address = link.metadata?.address ?? ""
        directionsUrl = link.metadata?.directionsUrl ?? ""

        // Contact
        formTitle = link.metadata?.formTitle ?? ""
        formDescription = link.metadata?.formDescription ?? ""

        // Email
        emailHeading = link.metadata?.heading ?? ""
        emailButtonText = link.metadata?.buttonText ?? ""
        emailPlaceholder = link.metadata?.placeholder ?? ""

        // Shop
        if let price = link.metadata?.price {
            productPrice = String(format: "%.2f", price)
        }
        productCurrency = link.metadata?.currency ?? "TRY"
        if let orig = link.metadata?.originalPrice {
            productOriginalPrice = String(format: "%.2f", orig)
        }
        productImageUrl = link.metadata?.productImageUrl ?? ""

        // YouTube
        if link.type == .youtube {
            youtubeUrl = link.url ?? ""
            youtubeVideoId = link.metadata?.videoId ?? ""
        }

        // Exclusive content
        if link.type == .exclusiveContent {
            exclusiveContentUrl = link.url ?? ""
            exclusiveDescription = link.metadata?.description ?? ""
            exclusiveUnlockText = link.metadata?.unlockButtonText ?? "İçeriği Aç"
        }
    }

    // MARK: - Fetch thumbnail / Smart URL Detection

    private func fetchMetadata() async {
        guard !url.isEmpty, linkType == .link || linkType == .shopProduct else { return }
        isFetchingThumbnail = true
        defer { isFetchingThumbnail = false }

        struct FetchBody: Encodable { let url: String }
        struct MetadataResponse: Decodable {
            let thumbnailUrl: String?
            let title: String?
            let description: String?
            let price: String?
        }

        do {
            let response: MetadataResponse = try await APIClient.shared.post(
                .fetchThumbnail,
                body: FetchBody(url: url)
            )
            if let thumb = response.thumbnailUrl, thumbnailUrl.isEmpty {
                thumbnailUrl = thumb
            }
            if title.isEmpty, let t = response.title {
                title = t
            }
            if linkType == .shopProduct, productPrice.isEmpty, let p = response.price {
                productPrice = p
            }
        } catch {
            #if DEBUG
            print("[LinkEditor] Metadata fetch failed for '\(url)': \(error)")
            #endif
        }
    }

    /// Legacy name for backward compat with button references
    private func fetchThumbnail() async {
        await fetchMetadata()
    }

    // MARK: - YouTube auto-detect

    private static let youtubeRegex = try! NSRegularExpression(
        pattern: #"(?:youtube\.com\/watch\?.*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})"#
    )

    private func extractYouTubeVideoId(_ urlString: String) -> String? {
        let range = NSRange(urlString.startIndex..., in: urlString)
        guard let match = Self.youtubeRegex.firstMatch(in: urlString, range: range),
              let idRange = Range(match.range(at: 1), in: urlString) else { return nil }
        return String(urlString[idRange])
    }

    private func detectYouTubeVideo() async {
        guard linkType == .link,
              let videoId = extractYouTubeVideoId(url) else { return }

        // a) Set layout to vertical-overlay for YouTube
        linkLayout = .verticalOverlay

        // b) Set thumbnail from YouTube CDN
        thumbnailUrl = "https://img.youtube.com/vi/\(videoId)/maxresdefault.jpg"

        youtubeDetected = true

        // c) Fetch title if empty
        if title.isEmpty {
            struct FetchBody: Encodable { let url: String }
            struct MetaResponse: Decodable {
                let title: String?
                let thumbnailUrl: String?
            }

            do {
                let response: MetaResponse = try await APIClient.shared.post(
                    .fetchThumbnail,
                    body: FetchBody(url: url)
                )
                if let fetchedTitle = response.title, !fetchedTitle.isEmpty {
                    title = fetchedTitle
                }
            } catch {
                #if DEBUG
                print("[LinkEditor] YouTube title fetch failed: \(error)")
                #endif
            }
        }
    }

    // MARK: - Save

    private func save() async {
        isSaving = true
        defer { isSaving = false }

        let meta = buildMetadata()
        let schedStart = (enableScheduling && isPaid) ? scheduledStart : nil
        let schedEnd = (enableScheduling && isPaid) ? scheduledEnd : nil

        // Header type uses "#" as URL (same as web), YouTube uses youtubeUrl, exclusive content uses exclusiveContentUrl
        let resolvedUrl: String?
        switch linkType {
        case .header: resolvedUrl = "#"
        case .youtube: resolvedUrl = youtubeUrl.isEmpty ? nil : youtubeUrl
        case .exclusiveContent: resolvedUrl = exclusiveContentUrl.isEmpty ? "#exclusive" : exclusiveContentUrl
        default: resolvedUrl = url.isEmpty ? nil : url
        }

        let body = LinkSaveBody(
            title: title,
            url: resolvedUrl,
            type: linkType.rawValue,
            isActive: isActive,
            isPinned: isPinned,
            thumbnailUrl: thumbnailUrl.isEmpty ? nil : thumbnailUrl,
            shouldClearThumbnail: hadThumbnail && thumbnailUrl.isEmpty,
            pageId: pageId,
            scheduledStart: schedStart,
            scheduledEnd: schedEnd,
            metadata: meta
        )

        // Backend wraps response: { "link": { ... } }
        struct LinkResponse: Decodable { let link: TiklaLink }

        do {
            if let link {
                let response: LinkResponse = try await APIClient.shared.patch(
                    .updateLink(id: link.id),
                    body: body
                )
                onSave(response.link)
                Haptics.success()
                toast = Toast(message: "Kaydedildi, harika görünüyor!", type: .success)
            } else {
                let response: LinkResponse = try await APIClient.shared.post(
                    .createLink,
                    body: body
                )
                onSave(response.link)
                Haptics.success()
                toast = Toast(message: "Yeni link eklendi, devam et! 🔗", type: .success)
            }
            try? await Task.sleep(for: .seconds(0.6))
            dismiss()
        } catch let apiError as APIError {
            Haptics.error()
            toast = Toast(message: apiError.errorDescription ?? "Link kaydedilemedi. Tekrar deneyin.", type: .error)
        } catch {
            Haptics.error()
            toast = Toast(message: "Bir sorun oluştu. Tekrar deneyin.", type: .error)
        }
    }

    private func buildMetadata() -> LinkMetadata? {
        var meta = LinkMetadata()
        var hasData = false

        if linkType == .header {
            meta.alignment = alignment
            meta.fontWeight = fontWeight
            meta.useProfileColor = useProfileColor
            if !useProfileColor {
                if !titleColor.isEmpty { meta.titleColor = titleColor; hasData = true }
                if !bgColor.isEmpty { meta.backgroundColor = bgColor; hasData = true }
            }
            hasData = true
        }

        if linkType == .link {
            meta.size = LinkSize(rawValue: linkLayout.rawValue)
            meta.useProfileColor = useProfileColor
            if !useProfileColor {
                if !bgColor.isEmpty { meta.backgroundColor = bgColor; hasData = true }
                if !titleColor.isEmpty { meta.titleColor = titleColor; hasData = true }
            }
            hasData = true
        }

        if linkType == .event {
            if !eventDate.isEmpty { meta.eventDate = eventDate; hasData = true }
            if !eventTime.isEmpty { meta.eventTime = eventTime; hasData = true }
            if !eventLocation.isEmpty { meta.eventLocation = eventLocation; hasData = true }
            if !eventDescription.isEmpty { meta.eventDescription = eventDescription; hasData = true }
            if !ticketUrl.isEmpty { meta.ticketUrl = ticketUrl; hasData = true }
        }

        if linkType == .musicLink {
            if !artistName.isEmpty { meta.artistName = artistName; hasData = true }
            if !spotifyUrl.isEmpty { meta.spotifyUrl = spotifyUrl; hasData = true }
            if !appleMusicUrl.isEmpty { meta.appleMusicUrl = appleMusicUrl; hasData = true }
            if !youtubeMusicUrl.isEmpty { meta.youtubeMusicUrl = youtubeMusicUrl; hasData = true }
            if !soundcloudUrl.isEmpty { meta.soundcloudUrl = soundcloudUrl; hasData = true }
        }

        if linkType == .map {
            if !address.isEmpty { meta.address = address; hasData = true }
            if !directionsUrl.isEmpty { meta.directionsUrl = directionsUrl; hasData = true }
        }

        if linkType == .contactForm {
            if !formTitle.isEmpty { meta.formTitle = formTitle; hasData = true }
            if !formDescription.isEmpty { meta.formDescription = formDescription; hasData = true }
        }

        if linkType == .emailCollect {
            if !emailHeading.isEmpty { meta.heading = emailHeading; hasData = true }
            if !emailButtonText.isEmpty { meta.buttonText = emailButtonText; hasData = true }
            if !emailPlaceholder.isEmpty { meta.placeholder = emailPlaceholder; hasData = true }
        }

        if linkType == .shopProduct {
            if let price = Double(productPrice) { meta.price = price; hasData = true }
            meta.currency = productCurrency
            if let orig = Double(productOriginalPrice) { meta.originalPrice = orig; hasData = true }
            if !productImageUrl.isEmpty { meta.productImageUrl = productImageUrl; hasData = true }
            hasData = true
        }

        if linkType == .youtube {
            if !youtubeVideoId.isEmpty { meta.videoId = youtubeVideoId; hasData = true }
        }

        if linkType == .exclusiveContent {
            meta.gateType = "email"
            if !exclusiveDescription.isEmpty { meta.description = exclusiveDescription }
            if !exclusiveUnlockText.isEmpty { meta.unlockButtonText = exclusiveUnlockText }
            meta.size = .verticalOverlay
            hasData = true
        }

        return hasData ? meta : nil
    }
}

// MARK: - Platform Detection

private func detectPlatform(_ url: String) -> String? {
    let lower = url.lowercased()
    let platforms: [(pattern: String, name: String)] = [
        ("instagram.com", "Instagram"),
        ("tiktok.com", "TikTok"),
        ("youtube.com", "YouTube"), ("youtu.be", "YouTube"),
        ("spotify.com", "Spotify"), ("open.spotify.com", "Spotify"),
        ("twitter.com", "X"), ("x.com", "X"),
        ("facebook.com", "Facebook"), ("fb.com", "Facebook"),
        ("linkedin.com", "LinkedIn"),
        ("t.me", "Telegram"), ("telegram.me", "Telegram"),
        ("wa.me", "WhatsApp"),
        ("discord.gg", "Discord"), ("discord.com", "Discord"),
        ("twitch.tv", "Twitch"),
        ("pinterest.com", "Pinterest"),
        ("snapchat.com", "Snapchat"),
        ("trendyol.com", "Trendyol"),
        ("hepsiburada.com", "Hepsiburada"),
        ("n11.com", "N11"),
    ]
    return platforms.first { lower.contains($0.pattern) }?.name
}

private func hasAffiliateParams(_ url: String) -> Bool {
    let affiliateParams = ["ref=", "aff=", "affiliate=", "partner=", "utm_source=affiliate", "clickid=", "subid="]
    let lower = url.lowercased()
    return affiliateParams.contains { lower.contains($0) }
}

// MARK: - Encodable save body

private struct LinkSaveBody: Encodable {
    let title: String
    let url: String?
    let type: String
    let isActive: Bool
    let isPinned: Bool
    /// `nil` = don't send (create), `Optional.some(nil)` = send null (clear thumbnail)
    let thumbnailUrl: String?
    let shouldClearThumbnail: Bool
    let pageId: String?
    let scheduledStart: Date?
    let scheduledEnd: Date?
    let metadata: LinkMetadata?

    enum CodingKeys: String, CodingKey {
        case title, url, type, isActive, isPinned, thumbnailUrl, pageId
        case scheduledStart, scheduledEnd, metadata
    }

    func encode(to encoder: Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(title, forKey: .title)
        try container.encodeIfPresent(url, forKey: .url)
        try container.encode(type, forKey: .type)
        try container.encode(isActive, forKey: .isActive)
        try container.encode(isPinned, forKey: .isPinned)
        // thumbnailUrl: send value if present, send null if clearing, omit otherwise
        if let thumbnailUrl, !thumbnailUrl.isEmpty {
            try container.encode(thumbnailUrl, forKey: .thumbnailUrl)
        } else if shouldClearThumbnail {
            try container.encodeNil(forKey: .thumbnailUrl)
        }
        try container.encodeIfPresent(pageId, forKey: .pageId)
        try container.encodeIfPresent(scheduledStart, forKey: .scheduledStart)
        try container.encodeIfPresent(scheduledEnd, forKey: .scheduledEnd)
        try container.encodeIfPresent(metadata, forKey: .metadata)
    }
}
