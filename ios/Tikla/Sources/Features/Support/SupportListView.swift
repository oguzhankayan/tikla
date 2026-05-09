import SwiftUI

struct SupportListView: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var tickets: [SupportTicket] = []
    @State private var isLoading = false
    @State private var showNewTicket = false
    @State private var error: String?

    private let faqCategories: [(title: String, icon: String, items: [(q: String, a: String)])] = [
        ("Profil & Bağlantılar", "link", [
            ("Profilimi nasıl özelleştirebilirim?", "Tıklam sayfasından sayfanızı seçin ve düzenleyin. Profil editöründe adınızı, biyografinizi ve profil fotoğrafınızı düzenleyebilirsiniz."),
            ("Bağlantı nasıl eklerim?", "Sayfa editöründe + butonuna tıklayın. Başlık ve URL girin, kaydedin. Müzik, harita, etkinlik gibi özel içerikler için tip seçicisini kullanın."),
            ("Bağlantılarımı nasıl sıralarım?", "Sayfa editöründe bağlantıları sürükleyerek sıralayabilirsiniz. Değişiklikler otomatik kaydedilir."),
            ("Sosyal medya ikonlarımı nasıl eklerim?", "Sayfa editöründe sosyal bağlantılar bölümünden platformlarınızı ekleyebilirsiniz."),
            ("Deep Link nedir?", "Deep Link, URL'lerin tarayıcı yerine doğrudan ilgili uygulamada açılmasını sağlar. Örneğin YouTube linki, YouTube uygulamasında açılır."),
            ("Akıllı Müzik Bağlantısı nasıl çalışır?", "Tek bir müzik bağlantısı ile Spotify, Apple Music, YouTube Music ve diğer platformları destekler."),
        ]),
        ("Görünüm & Tema", "paintbrush", [
            ("Temamı nasıl değiştirebilirim?", "Sayfa editöründe Tasarım butonuna tıklayın. Temalar, renkler, buton stilleri ve yazı tipleri arasından seçim yapın."),
            ("Buton stillerini değiştirebilir miyim?", "Evet. Tasarım panelinde Yuvarlak, Hap, Kare gibi buton şekilleri ve Dolu, Çerçeve, Gölge gibi stiller arasından seçim yapabilirsiniz."),
            ("'Powered by Tıkla' yazısını gizleyebilir miyim?", "Evet, Pro ve İşletme planlarında Menü → Ayarlar'dan marka gösterimini kapatabilirsiniz."),
        ]),
        ("Hesap & Abonelik", "person.circle", [
            ("Pro plana nasıl geçerim?", "Menü → Abonelik Yönetimi'nden planınızı yükseltebilirsiniz."),
            ("Aboneliğimi nasıl iptal ederim?", "Menü → Abonelik Yönetimi'nden iptal edebilirsiniz. Mevcut dönem sonuna kadar Pro özellikleriniz aktif kalır."),
            ("Kullanıcı adımı değiştirebilir miyim?", "Kullanıcı adınız sayfanızın URL'sini belirler. Sayfa editöründe URL değiştir seçeneğini kullanabilirsiniz."),
            ("Hesabımı nasıl silebilirim?", "Menü → Hesap bölümünde 'Hesabımı Sil' butonunu kullanabilirsiniz. Bu işlem geri alınamaz."),
            ("Analitik verilerimi nasıl görüntülerim?", "Analitik sekmesinden ziyaretçi, tıklama, ülke ve cihaz verilerinizi görebilirsiniz."),
        ]),
    ]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                // Tickets section
                Group {
                    if isLoading && tickets.isEmpty {
                        ProgressView()
                            .frame(maxWidth: .infinity, minHeight: 120)
                    } else if let error, tickets.isEmpty {
                        EmptyStateView(
                            icon: "exclamationmark.triangle",
                            title: "Talepler yüklenemedi",
                            message: error,
                            actionTitle: "Tekrar Dene"
                        ) {
                            Task { await loadTickets() }
                        }
                        .padding(.horizontal, Spacing.lg)
                    } else if tickets.isEmpty {
                        EmptyStateView(
                            icon: "ticket",
                            title: "Her şey yolunda!",
                            message: "Bir sorun olursa burada yardımcı oluruz",
                            actionTitle: "Yeni Talep"
                        ) {
                            showNewTicket = true
                        }
                        .padding(.horizontal, Spacing.lg)
                    } else {
                        ticketsList
                    }
                }

                // FAQ section
                faqSection
                    .padding(.horizontal, Spacing.lg)
                    .padding(.top, Spacing.xxl)
            }
            .padding(.top, Spacing.md)
            .padding(.bottom, Spacing.xl)
        }
        .background(Color.bgPrimary)
        .navigationTitle("Destek")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { showNewTicket = true } label: {
                    Image(systemName: "plus")
                }
                .accessibilityLabel("Yeni destek talebi")
            }
        }
        .sheet(isPresented: $showNewTicket) {
            NewTicketView { ticket in
                tickets.insert(ticket, at: 0)
            }
        }
        .task { await loadTickets() }
    }

    private func loadTickets() async {
        isLoading = true
        defer { isLoading = false }
        error = nil
        do {
            tickets = try await APIClient.shared.get(.listTickets)
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Destek talepleri yüklenemedi."
        }
    }

    private var ticketsList: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            Text("Taleplerim")
                .font(.sectionHeader)
                .foregroundStyle(Color.textTertiary)
                .textCase(.uppercase)
                .tracking(0.5)
                .padding(.horizontal, Spacing.lg)

            VStack(spacing: 0) {
                ForEach(tickets) { ticket in
                    NavigationLink(destination: TicketDetailView(ticketId: ticket.id)) {
                        HStack {
                            VStack(alignment: .leading, spacing: Spacing.xs) {
                                Text(ticket.subject)
                                    .font(.titleSmall)
                                    .foregroundStyle(Color.textPrimary)
                                    .lineLimit(1)

                                Text(ticket.createdAt, style: .relative)
                                    .font(.bodySmall)
                                    .foregroundStyle(Color.textTertiary)
                                    .environment(\.locale, Locale(identifier: "tr_TR"))
                            }

                            Spacer()

                            Text(ticket.status.displayName)
                                .font(.caption)
                                .foregroundStyle(statusColor(ticket.status))
                                .padding(.horizontal, Spacing.sm)
                                .padding(.vertical, 3)
                                .background(statusColor(ticket.status).opacity(0.15))
                                .clipShape(Capsule())

                            Image(systemName: "chevron.right")
                                .font(.bodySmall)
                                .foregroundStyle(Color.textTertiary)
                        }
                        .padding(.horizontal, Spacing.lg)
                        .padding(.vertical, Spacing.lg)
                        .accessibilityLabel("\(ticket.subject), \(ticket.status.displayName)")
                    }
                    .buttonStyle(.plain)

                    if ticket.id != tickets.last?.id {
                        Divider()
                            .foregroundStyle(Color.borderDefault)
                            .padding(.leading, Spacing.lg)
                    }
                }
            }
            .background(Color.bgSecondary)
            .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
            .padding(.horizontal, Spacing.lg)
        }
    }

    private var faqSection: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            Text("Sık Sorulan Sorular")
                .font(.sectionHeader)
                .foregroundStyle(Color.textTertiary)
                .textCase(.uppercase)
                .tracking(0.5)

            ForEach(Array(faqCategories.enumerated()), id: \.offset) { _, category in
                VStack(alignment: .leading, spacing: Spacing.md) {
                    // Category header
                    HStack(spacing: Spacing.sm) {
                        Image(systemName: category.icon)
                            .foregroundStyle(Color.brand)
                            .font(.bodySmall)
                        Text(category.title)
                            .font(.bodyMedium.weight(.semibold))
                            .foregroundStyle(Color.textPrimary)
                    }
                    .padding(.horizontal, Spacing.lg)
                    .padding(.top, Spacing.lg)

                    // Questions
                    VStack(spacing: 0) {
                        ForEach(Array(category.items.enumerated()), id: \.offset) { index, item in
                            DisclosureGroup {
                                Text(item.a)
                                    .font(.bodySmall)
                                    .foregroundStyle(Color.textSecondary)
                                    .fixedSize(horizontal: false, vertical: true)
                                    .padding(.top, Spacing.xs)
                                    .padding(.bottom, Spacing.sm)
                            } label: {
                                Text(item.q)
                                    .font(.bodyMedium)
                                    .foregroundStyle(Color.textPrimary)
                                    .fixedSize(horizontal: false, vertical: true)
                            }
                            .tint(Color.textTertiary)
                            .padding(.horizontal, Spacing.lg)
                            .padding(.vertical, Spacing.md)
                            .accessibilityHint("Genişlet veya daralt")

                            if index < category.items.count - 1 {
                                Divider()
                                    .foregroundStyle(Color.borderDefault)
                                    .padding(.leading, Spacing.lg)
                            }
                        }
                    }
                    .padding(.bottom, Spacing.xs)
                }
                .background(Color.bgSecondary)
                .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
            }
        }
    }

    private func statusColor(_ status: TicketStatus) -> Color {
        switch status {
        case .open: .warning
        case .answered: .success
        case .closed: .textTertiary
        }
    }
}

// MARK: - Ticket Detail

struct TicketDetailView: View {
    let ticketId: String
    @State private var messages: [SupportMessage] = []
    @State private var newMessage = ""
    @State private var isSending = false
    @State private var error: String?

    var body: some View {
        ScrollView {
            LazyVStack(spacing: Spacing.md) {
                ForEach(messages) { msg in
                    HStack {
                        if !msg.isAdmin { Spacer(minLength: 60) }

                        Text(msg.message)
                            .font(.bodyMedium)
                            .foregroundStyle(Color.textPrimary)
                            .padding(Spacing.md)
                            .background(msg.isAdmin ? Color.brand.opacity(0.15) : Color.bgTertiary)
                            .clipShape(RoundedRectangle(cornerRadius: Radius.md))

                        if msg.isAdmin { Spacer(minLength: 60) }
                    }
                    .accessibilityLabel("\(msg.isAdmin ? "Destek" : "Sen"): \(msg.message)")
                }

                if let error {
                    Text(error)
                        .font(.bodySmall)
                        .foregroundStyle(Color.error)
                }
            }
            .padding()
        }
        .safeAreaInset(edge: .bottom) {
            HStack(spacing: Spacing.sm) {
                TextField("Mesaj yaz...", text: $newMessage)
                    .textFieldStyle(.plain)
                    .padding(.horizontal, Spacing.md)
                    .padding(.vertical, Spacing.md)
                    .background(Color.bgTertiary)
                    .clipShape(RoundedRectangle(cornerRadius: Radius.lg))

                Button {
                    Task { await sendMessage() }
                } label: {
                    Image(systemName: "arrow.up.circle.fill")
                        .font(.titleLarge)
                        .foregroundStyle(newMessage.isEmpty ? Color.textTertiary : Color.brand)
                        .frame(width: 44, height: 44)
                        .contentShape(Rectangle())
                }
                .disabled(newMessage.isEmpty || isSending)
                .accessibilityLabel("Mesajı gönder")
            }
            .padding()
            .background(Color.bgSecondary)
        }
        .background(Color.bgPrimary)
        .navigationBarTitleDisplayMode(.inline)
        .scrollDismissesKeyboard(.interactively)
        .task { await loadMessages() }
    }

    private func loadMessages() async {
        do {
            messages = try await APIClient.shared.get(.ticketMessages(ticketId: ticketId))
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Mesajlar yüklenemedi."
        }
    }

    private func sendMessage() async {
        let text = newMessage.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return }

        isSending = true
        defer { isSending = false }
        error = nil

        struct MessageBody: Encodable { let content: String }

        do {
            let msg: SupportMessage = try await APIClient.shared.post(
                .ticketMessages(ticketId: ticketId),
                body: MessageBody(content: text)
            )
            messages.append(msg)
            newMessage = ""
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Mesaj gönderilemedi."
        }
    }
}

// MARK: - New Ticket

struct NewTicketView: View {
    @Environment(\.dismiss) private var dismiss
    var onCreate: (SupportTicket) -> Void

    @State private var subject = ""
    @State private var message = ""
    @State private var isSaving = false
    @State private var error: String?
    @State private var toast: Toast?

    var body: some View {
        NavigationStack {
            Form {
                Section("Konu") {
                    TextField("Konu", text: $subject)
                }
                Section("Mesaj") {
                    TextEditor(text: $message)
                        .frame(minHeight: 120)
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
            .navigationTitle("Yeni Destek Talebi")
            .navigationBarTitleDisplayMode(.inline)
            .toast($toast)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("İptal") { dismiss() }
                        .buttonStyle(.plain)
                        .foregroundStyle(Color.textSecondary)
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Gönder") {
                        Task { await createTicket() }
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(Color.brand)
                    .disabled(subject.isEmpty || message.isEmpty || isSaving)
                }
            }
        }
    }

    private func createTicket() async {
        isSaving = true
        defer { isSaving = false }
        error = nil

        struct TicketBody: Encodable {
            let subject: String
            let message: String
        }

        do {
            let ticket: SupportTicket = try await APIClient.shared.post(
                .createTicket,
                body: TicketBody(subject: subject, message: message)
            )
            onCreate(ticket)
            Haptics.success()
            toast = Toast(message: "Destek talebi oluşturuldu", type: .success)
            try? await Task.sleep(for: .seconds(0.6))
            dismiss()
        } catch let apiError as APIError {
            Haptics.error()
            toast = Toast(message: apiError.errorDescription ?? "Talep oluşturulamadı", type: .error)
        } catch {
            Haptics.error()
            toast = Toast(message: "Bağlantı hatası. Tekrar deneyin.", type: .error)
        }
    }
}
