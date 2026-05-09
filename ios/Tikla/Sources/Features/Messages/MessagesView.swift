import SwiftUI

@MainActor
@Observable
final class MessagesViewModel {
    var messages: [ContactMessage] = []
    var isLoading = false
    var error: String?

    func load() async {
        isLoading = true
        defer { isLoading = false }
        error = nil

        do {
            messages = try await APIClient.shared.get(.listMessages)
            messages.sort { $0.createdAt > $1.createdAt }
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Mesajlar yüklenemedi."
        }
    }

    func markAsRead(_ message: ContactMessage) async {
        guard !message.isRead else { return }
        do {
            try await APIClient.shared.patch(
                .markMessageRead(id: message.id),
                body: EmptyBody()
            ) as ContactMessage
            if let idx = messages.firstIndex(where: { $0.id == message.id }) {
                messages[idx].isRead = true
            }
        } catch {
            #if DEBUG
            print("[Messages] Failed to mark message as read: \(error)")
            #endif
        }
    }
}

struct MessagesView: View {
    @Environment(AppState.self) private var appState
    @State private var viewModel = MessagesViewModel()
    @State private var selectedMessage: ContactMessage?

    private var isFree: Bool {
        appState.currentUser?.effectivePlan == .free
    }

    var body: some View {
        ZStack {
            Color.bgPrimary.ignoresSafeArea()

            if isFree {
                ProGateView(
                    icon: "envelope.badge",
                    title: "Takipçilerin sana yazsın",
                    message: "Mesajları görmek için Pro'ya geç"
                )
            } else if viewModel.isLoading && viewModel.messages.isEmpty {
                ProgressView()
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            } else if let error = viewModel.error, viewModel.messages.isEmpty {
                EmptyStateView(
                    icon: "exclamationmark.triangle",
                    title: "Mesajlar yüklenemedi",
                    message: error,
                    actionTitle: "Tekrar Dene"
                ) {
                    Task { await viewModel.load() }
                }
            } else if viewModel.messages.isEmpty {
                EmptyStateView(
                    icon: "envelope.open",
                    title: "Gelen kutusu boş",
                    message: "İletişim formunu ekle, takipçilerin sana ulaşsın"
                )
            } else {
                messageList
            }
        }
        .navigationTitle("Mesajlar")
        .navigationBarTitleDisplayMode(.inline)
        .task { await viewModel.load() }
        .refreshable { await viewModel.load() }
        .sheet(item: $selectedMessage) { message in
            messageDetail(message)
        }
    }

    private var messageList: some View {
        List {
            ForEach(viewModel.messages) { message in
                Button {
                    selectedMessage = message
                    Task { await viewModel.markAsRead(message) }
                } label: {
                    HStack(spacing: Spacing.md) {
                        Circle()
                            .fill(message.isRead ? Color.clear : Color.brand)
                            .frame(width: 8, height: 8)
                            .accessibilityLabel(message.isRead ? "" : "Okunmamış")
                            .accessibilityHidden(message.isRead)

                        VStack(alignment: .leading, spacing: Spacing.xs) {
                            HStack {
                                Text(message.name)
                                    .font(.titleSmall)
                                    .foregroundStyle(Color.textPrimary)
                                Spacer()
                                Text(message.createdAt, style: .relative)
                                    .font(.bodySmall)
                                    .foregroundStyle(Color.textTertiary)
                            }

                            Text(message.email)
                                .font(.bodySmall)
                                .foregroundStyle(Color.textTertiary)

                            Text(message.message)
                                .font(.bodyMedium)
                                .foregroundStyle(Color.textSecondary)
                                .lineLimit(2)
                                .padding(.top, 2)
                        }
                    }
                    .padding(.vertical, Spacing.sm)
                }
                .accessibilityElement(children: .combine)
                .accessibilityLabel("\(message.isRead ? "" : "Okunmamış, ")\(message.name), \(message.email), \(message.message)")
                .listRowBackground(message.isRead ? Color.clear : Color.brand.opacity(0.04))
                .listRowSeparatorTint(Color.borderDefault)
            }
        }
        .listStyle(.plain)
        .scrollContentBackground(.hidden)
    }

    private func messageDetail(_ message: ContactMessage) -> some View {
        TiklaSheet(title: message.name, subtitle: message.email) {
            VStack(alignment: .leading, spacing: 0) {
                // Message body
                Text(message.message)
                    .font(.bodyMedium)
                    .foregroundStyle(Color.textPrimary)
                    .fixedSize(horizontal: false, vertical: true)

                // Metadata
                HStack {
                    Text("Gönderilme Tarihi")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                    Spacer()
                    Text(message.createdAt, style: .date)
                        .font(.bodySmall)
                        .foregroundStyle(Color.textSecondary)
                }
                .padding(.top, Spacing.xl)

                // Reply via email
                if let mailUrl = URL(string: "mailto:\(message.email)?subject=Re: Tikla.to İletişim") {
                    Link(destination: mailUrl) {
                        HStack {
                            Image(systemName: "envelope.fill")
                            Text("Yanıtla")
                        }
                        .font(.bodyMedium.weight(.semibold))
                        .foregroundStyle(.white)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, Spacing.md)
                        .background(Color.brand)
                        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                    }
                    .padding(.top, Spacing.lg)
                }
            }
        }
    }
}

