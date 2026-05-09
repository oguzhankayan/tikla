import SwiftUI

struct LinkListView: View {
    var pageId: String?
    @State private var viewModel = LinkListViewModel()
    @State private var toast: Toast?
    @State private var linkToDelete: TiklaLink?
    @State private var showConfetti = false

    var body: some View {
        Group {
            if viewModel.isLoading && viewModel.links.isEmpty {
                SkeletonLinkList()
                    .padding()
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            } else if let error = viewModel.error, viewModel.links.isEmpty {
                EmptyStateView(
                    icon: "exclamationmark.triangle",
                    title: "Linkler yüklenemedi",
                    message: error,
                    actionTitle: "Tekrar Dene"
                ) {
                    Task { await viewModel.load(pageId: pageId) }
                }
            } else if viewModel.links.isEmpty {
                EmptyStateView(
                    icon: "link.badge.plus",
                    title: "Sahne senin!",
                    message: "İlk linkini ekle ve takipçilerini doğru yere yönlendir",
                    actionTitle: "İlk Linkimi Ekle"
                ) {
                    viewModel.showAddLink = true
                }
            } else {
                linkList
            }
        }
        .background(Color.bgPrimary)
        .navigationTitle("Linkler")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button {
                    viewModel.showAddLink = true
                } label: {
                    Image(systemName: "plus")
                }
                .accessibilityLabel("Bağlantı ekle")
            }
        }
        .sheet(isPresented: $viewModel.showAddLink) {
            LinkEditorView(pageId: pageId) { newLink in
                let wasEmpty = viewModel.links.isEmpty
                viewModel.links.insert(newLink, at: 0)
                if wasEmpty {
                    showConfetti = true
                    toast = Toast(message: "İlk linkin eklendi! \u{1F389}", type: .success)
                }
            }
        }
        .sheet(item: $viewModel.editingLink) { link in
            LinkEditorView(link: link, pageId: pageId) { updated in
                if let idx = viewModel.links.firstIndex(where: { $0.id == updated.id }) {
                    viewModel.links[idx] = updated
                }
            }
        }
        .overlay {
            ConfettiView(isActive: $showConfetti)
                .allowsHitTesting(false)
        }
        .toast($toast)
        .task { await viewModel.load(pageId: pageId) }
        .onChange(of: viewModel.lastActionResult) { _, result in
            guard let result else { return }
            viewModel.lastActionResult = nil
            switch result {
            case .deleted:
                Haptics.success()
                toast = Toast(message: "Link silindi", type: .success)
            case .toggled(let isActive):
                Haptics.tap()
                toast = Toast(message: isActive ? "Bağlantı aktif edildi" : "Bağlantı pasif edildi", type: .info)
            case .error(let msg):
                Haptics.error()
                toast = Toast(message: msg, type: .error)
            }
        }
        .alert("Bağlantıyı Sil", isPresented: Binding(get: { linkToDelete != nil }, set: { if !$0 { linkToDelete = nil } })) {
            Button("Sil", role: .destructive) {
                if let link = linkToDelete {
                    Task { await viewModel.deleteLink(link) }
                }
            }
            Button("İptal", role: .cancel) { linkToDelete = nil }
        } message: {
            Text("Bu bağlantıyı silmek istediğinize emin misiniz?")
        }
    }

    private var linkList: some View {
        List {
            ForEach(viewModel.links) { link in
                linkRow(link)
                    .listRowBackground(Color.bgPrimary)
                    .listRowSeparator(.hidden)
                    .swipeActions(edge: .trailing, allowsFullSwipe: false) {
                        Button(role: .destructive) {
                            linkToDelete = link
                        } label: {
                            Label("Sil", systemImage: "trash")
                        }
                    }
                    .swipeActions(edge: .leading) {
                        Button {
                            Task { await viewModel.toggleActive(link) }
                        } label: {
                            Label(
                                link.isActive ? "Pasif Yap" : "Aktif Yap",
                                systemImage: link.isActive ? "eye.slash" : "eye"
                            )
                        }
                        .tint(link.isActive ? .warning : .success)
                    }
            }
            .onMove { from, to in
                viewModel.links.move(fromOffsets: from, toOffset: to)
                Task {
                    let success = await viewModel.reorder(pageId: pageId)
                    if success {
                        Haptics.success()
                        toast = Toast(message: "Sıralama tamam!", type: .success)
                    } else {
                        Haptics.error()
                        toast = Toast(message: "Sıralama kaydedilemedi. Tekrar deneyin.", type: .error)
                    }
                }
            }
        }
        .listStyle(.plain)
        .scrollContentBackground(.hidden)
    }

    private func linkRow(_ link: TiklaLink) -> some View {
        Button {
            viewModel.editingLink = link
        } label: {
            HStack(spacing: Spacing.md) {
                // Thumbnail or type icon
                Group {
                    if let thumb = link.thumbnailUrl, let thumbUrl = ImageURL.variant(thumb, .sm), !thumb.isEmpty {
                        AsyncImage(url: thumbUrl) { image in
                            image.resizable().aspectRatio(contentMode: .fill)
                        } placeholder: {
                            Color.bgTertiary
                        }
                        .frame(width: 32, height: 32)
                        .clipShape(RoundedRectangle(cornerRadius: Radius.sm))
                        .opacity(link.isActive ? 1 : 0.5)
                    } else {
                        Image(systemName: link.type.systemIcon)
                            .font(.bodyMedium)
                            .foregroundStyle(link.isActive ? Color.brand : Color.textTertiary)
                            .frame(width: 32, height: 32)
                            .background(link.isActive ? Color.brand.opacity(0.1) : Color.bgTertiary)
                            .clipShape(RoundedRectangle(cornerRadius: Radius.sm))
                    }
                }

                VStack(alignment: .leading, spacing: 2) {
                    Text(link.title)
                        .font(.titleSmall)
                        .foregroundStyle(link.isActive ? Color.textPrimary : Color.textTertiary)
                        .lineLimit(1)

                    if let url = link.url {
                        Text(url.replacingOccurrences(of: "https://", with: "").prefix(40))
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                            .lineLimit(1)
                    }
                }

                Spacer()

                if link.totalClicks > 0 {
                    HStack(spacing: 2) {
                        Image(systemName: "cursorarrow.click.2")
                            .font(.system(size: 10))
                        Text("\(link.totalClicks)")
                            .font(.monoSmall)
                    }
                    .foregroundStyle(Color.textTertiary)
                }

                if !link.isActive {
                    Text("Pasif")
                        .font(.caption)
                        .foregroundStyle(Color.textTertiary)
                        .padding(.horizontal, Spacing.sm)
                        .padding(.vertical, Spacing.xs)
                        .background(Color.bgTertiary)
                        .clipShape(Capsule())
                }

                Image(systemName: "line.3.horizontal")
                    .foregroundStyle(Color.textTertiary)
                    .font(.bodySmall)
            }
            .padding(.vertical, Spacing.xs)
        }
        .accessibilityLabel("\(link.title), \(link.type.displayName)\(link.isActive ? "" : ", pasif")")
        .accessibilityHint("Düzenlemek için dokunun, silmek için sola kaydırın")
    }
}
