import SwiftUI

struct CreatePageView: View {
    @Environment(\.dismiss) private var dismiss
    var onCreated: (Page) -> Void

    @State private var title = ""
    @State private var slug = ""
    @State private var isCreating = false
    @State private var error: String?
    @State private var slugAvailable: Bool?
    @State private var slugCheckTask: Task<Void, Never>?

    var body: some View {
        NavigationStack {
            Form {
                Section("Yeni Sayfa") {
                    TiklaTextField(
                        label: "Sayfa Başlığı",
                        text: $title,
                        placeholder: "Ör: Portfolyo, Etkinlik, Mağaza"
                    )

                    VStack(alignment: .leading, spacing: 6) {
                        TiklaTextField(
                            label: "Sayfa Linki",
                            text: $slug,
                            placeholder: "sayfa-adi"
                        )
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()

                        HStack {
                            Text("tikla.to/\(slug)")
                                .font(.mono)
                                .foregroundStyle(Color.textTertiary)

                            Spacer()

                            if let available = slugAvailable {
                                Image(systemName: available ? "checkmark.circle.fill" : "xmark.circle.fill")
                                    .foregroundStyle(available ? Color.success : Color.error)
                            }
                        }
                    }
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
            .scrollDismissesKeyboard(.interactively)
            .navigationTitle("Yeni Sayfa")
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
                    Button("Oluştur") {
                        Task { await createPage() }
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(Color.brand)
                    .disabled(title.isEmpty || slug.isEmpty || isCreating)
                }
            }
            .onDisappear {
                slugCheckTask?.cancel()
            }
            .onChange(of: slug) { _, newValue in
                slug = newValue.lowercased()
                    .replacingOccurrences(of: " ", with: "-")
                    .filter { $0.isLetter || $0.isNumber || $0 == "-" }
                checkSlugAvailability()
            }
        }
    }

    private func checkSlugAvailability() {
        slugCheckTask?.cancel()
        slugAvailable = nil
        guard slug.count >= 3 else { return }
        slugCheckTask = Task {
            try? await Task.sleep(for: .milliseconds(500))
            guard !Task.isCancelled else { return }

            struct CheckBody: Encodable { let username: String }
            struct CheckResponse: Decodable { let available: Bool }

            do {
                let response: CheckResponse = try await APIClient.shared.post(
                    .onboardingCheckUsername,
                    body: CheckBody(username: slug)
                )
                if !Task.isCancelled {
                    slugAvailable = response.available
                }
            } catch {
                #if DEBUG
                print("[CreatePage] Slug check failed: \(error)")
                #endif
            }
        }
    }

    private func createPage() async {
        isCreating = true
        defer { isCreating = false }

        struct CreateBody: Encodable {
            let title: String
            let slug: String
        }

        do {
            let page: Page = try await APIClient.shared.post(
                .createPage,
                body: CreateBody(title: title, slug: slug)
            )
            onCreated(page)
            dismiss()
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Sayfa oluşturulamadı."
        }
    }
}
