import SwiftUI
import NukeUI

struct SearchResult: Codable, Identifiable, Sendable {
    let id: String
    let username: String
    var displayName: String?
    var avatarUrl: String?
    var bio: String?
}

@MainActor
@Observable
final class SearchViewModel {
    var query = ""
    var results: [SearchResult] = []
    var isSearching = false
    var hasSearched = false
    private var searchTask: Task<Void, Never>?

    func debounceSearch() {
        searchTask?.cancel()
        searchTask = Task { [weak self] in
            try? await Task.sleep(for: .milliseconds(300))
            guard !Task.isCancelled, let self else { return }
            await self.search()
        }
    }

    func search() async {
        guard query.count >= 2 else {
            results = []
            return
        }

        isSearching = true
        defer { isSearching = false }

        do {
            results = try await APIClient.shared.get(.search(query: query), query: ["q": query])
            hasSearched = true
        } catch {
            results = []
        }
    }
}

struct SearchView: View {
    @State private var viewModel = SearchViewModel()

    var body: some View {
        VStack(spacing: 0) {
            // Search bar
            HStack(spacing: Spacing.sm) {
                Image(systemName: "magnifyingglass")
                    .foregroundStyle(Color.textTertiary)

                TextField("Kullanıcı ara...", text: $viewModel.query)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .onSubmit {
                        Task { await viewModel.search() }
                    }

                if !viewModel.query.isEmpty {
                    Button {
                        viewModel.query = ""
                        viewModel.results = []
                    } label: {
                        Image(systemName: "xmark.circle.fill")
                            .foregroundStyle(Color.textTertiary)
                    }
                }
            }
            .padding(Spacing.md)
            .liquidGlass(fallback: Color.bgSecondary, in: RoundedRectangle(cornerRadius: Radius.md))
            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
            .padding(Spacing.lg)

            // Results
            if viewModel.isSearching {
                ProgressView()
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            } else if viewModel.hasSearched && viewModel.results.isEmpty {
                EmptyStateView(
                    icon: "magnifyingglass",
                    title: "Sonuç bulunamadı",
                    message: "\"\(viewModel.query)\" ile eşleşen kullanıcı yok"
                )
            } else {
                List {
                    ForEach(viewModel.results) { user in
                        Link(destination: {
                            let encoded = user.username.addingPercentEncoding(withAllowedCharacters: .urlPathAllowed) ?? user.username
                            return URL(string: "https://tikla.to/\(encoded)") ?? URL(string: "https://tikla.to/")!
                        }()) {
                            HStack(spacing: Spacing.md) {
                                // Avatar
                                Group {
                                    if let avatarUrl = user.avatarUrl, let url = ImageURL.variant(avatarUrl, .sm) {
                                        LazyImage(url: url) { state in
                                            if let image = state.image {
                                                image.resizable().aspectRatio(contentMode: .fill)
                                            } else {
                                                Color.bgTertiary
                                            }
                                        }
                                    } else {
                                        Color.bgTertiary.overlay {
                                            Text(String((user.displayName ?? user.username).prefix(1)).uppercased())
                                                .font(.bodyMedium.weight(.semibold))
                                                .foregroundStyle(Color.textTertiary)
                                        }
                                    }
                                }
                                .frame(width: 40, height: 40)
                                .clipShape(Circle())

                                VStack(alignment: .leading, spacing: 2) {
                                    Text(user.displayName ?? user.username)
                                        .font(.titleSmall)
                                        .foregroundStyle(Color.textPrimary)
                                    Text("@\(user.username)")
                                        .font(.bodySmall)
                                        .foregroundStyle(Color.textTertiary)
                                }

                                Spacer()

                                Image(systemName: "arrow.up.right")
                                    .font(.caption)
                                    .foregroundStyle(Color.textTertiary)
                            }
                        }
                        .listRowBackground(Color.bgPrimary)
                    }
                }
                .listStyle(.plain)
                .scrollContentBackground(.hidden)
            }
        }
        .background(Color.bgPrimary)
        .navigationTitle("Ara")
        .navigationBarTitleDisplayMode(.inline)
        .onChange(of: viewModel.query) { _, _ in
            viewModel.debounceSearch()
        }
    }
}
