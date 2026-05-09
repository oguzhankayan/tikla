import SwiftUI

@MainActor
@Observable
final class SubscribersViewModel {
    var subscribers: [EmailContact] = []
    var isLoading = false
    var error: String?

    private struct SubscribersResponse: Decodable {
        let subscribers: [EmailContact]
        let total: Int?
        let confirmed: Int?
    }

    func load() async {
        isLoading = true
        defer { isLoading = false }
        error = nil

        do {
            let response: SubscribersResponse = try await APIClient.shared.get(.listSubscribers)
            subscribers = response.subscribers.sorted { $0.createdAt > $1.createdAt }
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Aboneler yüklenemedi."
        }
    }

    func deleteSubscriber(_ subscriber: EmailContact) async {
        struct DeleteBody: Encodable { let id: String }
        do {
            try await APIClient.shared.delete(.deleteSubscriber, body: DeleteBody(id: subscriber.id))
            subscribers.removeAll { $0.id == subscriber.id }
        } catch {
            self.error = "Silme başarısız oldu."
        }
    }

    func exportCSV() async -> String? {
        struct ExportResponse: Decodable { let csv: String }
        do {
            let response: ExportResponse = try await APIClient.shared.get(.exportSubscribers)
            return response.csv
        } catch {
            self.error = "Dışa aktarma başarısız."
            return nil
        }
    }
}

struct SubscribersView: View {
    @Environment(AppState.self) private var appState
    @State private var viewModel = SubscribersViewModel()
    @State private var toast: Toast?

    private var isFree: Bool {
        appState.currentUser?.effectivePlan == .free
    }

    var body: some View {
        ZStack {
            Color.bgPrimary.ignoresSafeArea()

            if isFree {
                ProGateView(
                    icon: "at.badge.plus",
                    title: "E-posta Toplama Pro Özelliği",
                    message: "E-posta abonelerini yönetmek için planını yükselt"
                )
            } else if viewModel.isLoading && viewModel.subscribers.isEmpty {
                ProgressView()
            } else if let error = viewModel.error, viewModel.subscribers.isEmpty {
                EmptyStateView(
                    icon: "exclamationmark.triangle",
                    title: "Aboneler yüklenemedi",
                    message: error,
                    actionTitle: "Tekrar Dene"
                ) {
                    Task { await viewModel.load() }
                }
            } else if viewModel.subscribers.isEmpty {
                EmptyStateView(
                    icon: "at",
                    title: "İlk abonen yolda!",
                    message: "E-posta toplama linki ekle ve kitleni büyüt"
                )
            } else {
                subscriberList
            }
        }
        .navigationTitle("Aboneler")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu {
                    Button {
                        Task {
                            if let csv = await viewModel.exportCSV() {
                                UIPasteboard.general.string = csv
                                Haptics.success()
                                toast = Toast(message: "CSV kopyalandı", type: .success)
                            } else {
                                Haptics.error()
                                toast = Toast(message: "Dışa aktarma başarısız", type: .error)
                            }
                        }
                    } label: {
                        Label("CSV Dışa Aktar", systemImage: "square.and.arrow.up")
                    }
                } label: {
                    Image(systemName: "ellipsis.circle")
                        .accessibilityLabel("Daha fazla seçenek")
                }
            }
        }
        .toast($toast)
        .task { await viewModel.load() }
    }

    private var subscriberList: some View {
        List {
            ForEach(viewModel.subscribers) { subscriber in
                HStack(spacing: Spacing.md) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(subscriber.email)
                            .font(.titleSmall)
                            .foregroundStyle(Color.textPrimary)

                        HStack(spacing: Spacing.sm) {
                            if subscriber.confirmed == true {
                                Label("Onaylı", systemImage: "checkmark.circle.fill")
                                    .foregroundStyle(Color.success)
                            } else {
                                Label("Bekliyor", systemImage: "clock")
                                    .foregroundStyle(Color.warning)
                            }

                            if subscriber.unsubscribed == true {
                                Label("Abonelikten çıktı", systemImage: "xmark.circle")
                                    .foregroundStyle(Color.error)
                            }
                        }
                        .font(.bodySmall)

                        if let name = subscriber.name, !name.isEmpty {
                            Text(name)
                                .font(.bodySmall)
                                .foregroundStyle(Color.textTertiary)
                        }
                    }

                    Spacer()

                    Text(subscriber.createdAt, style: .date)
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                }
                .padding(.vertical, 4)
                .listRowBackground(Color.clear)
                .listRowSeparatorTint(Color.borderDefault)
                .swipeActions(edge: .trailing) {
                    Button(role: .destructive) {
                        Task {
                            await viewModel.deleteSubscriber(subscriber)
                            if viewModel.error == nil {
                                Haptics.success()
                                toast = Toast(message: "Abone silindi", type: .success)
                            } else {
                                Haptics.error()
                                toast = Toast(message: "Abone silinemedi", type: .error)
                            }
                        }
                    } label: {
                        Label("Sil", systemImage: "trash")
                    }
                }
            }
        }
        .listStyle(.plain)
        .scrollContentBackground(.hidden)
        .background(Color.clear)
    }
}
