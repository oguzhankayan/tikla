import SwiftUI

@MainActor
@Observable
final class DigitalProductsViewModel {
    var products: [DigitalProduct] = []
    var isLoading = false
    var error: String?

    func load() async {
        isLoading = true
        defer { isLoading = false }
        error = nil

        do {
            products = try await APIClient.shared.get(.listDigitalProducts)
            products.sort { $0.position < $1.position }
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Ürünler yüklenemedi."
        }
    }

    func deleteProduct(_ product: DigitalProduct) async {
        do {
            try await APIClient.shared.delete(.deleteDigitalProduct(id: product.id))
            products.removeAll { $0.id == product.id }
        } catch {
            self.error = "Silme başarısız oldu."
        }
    }
}

struct DigitalProductsView: View {
    @State private var viewModel = DigitalProductsViewModel()
    @State private var activeSheet: ProductSheet?
    @State private var toast: Toast?

    private enum ProductSheet: Identifiable {
        case add
        case edit(DigitalProduct)
        var id: String {
            switch self {
            case .add: "add"
            case .edit(let p): "edit-\(p.id)"
            }
        }
    }

    var body: some View {
        Group {
            if viewModel.isLoading && viewModel.products.isEmpty {
                ProgressView()
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            } else if let error = viewModel.error, viewModel.products.isEmpty {
                EmptyStateView(
                    icon: "exclamationmark.triangle",
                    title: "Ürünler yüklenemedi",
                    message: error,
                    actionTitle: "Tekrar Dene"
                ) {
                    Task { await viewModel.load() }
                }
            } else if viewModel.products.isEmpty {
                EmptyStateView(
                    icon: "bag",
                    title: "Mağazan seni bekliyor",
                    message: "İlk dijital ürününü ekle ve satmaya başla",
                    actionTitle: "Ürün Ekle"
                ) {
                    activeSheet = .add
                }
            } else {
                productList
            }
        }
        .background(Color.bgPrimary)
        .navigationTitle("Dijital Ürünler")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button {
                    activeSheet = .add
                } label: {
                    Image(systemName: "plus")
                }
                .accessibilityLabel("Ürün ekle")
            }
        }
        .sheet(item: $activeSheet) { sheet in
            switch sheet {
            case .add:
                DigitalProductEditorView { _ in
                    Task { await viewModel.load() }
                }
            case .edit(let product):
                DigitalProductEditorView(product: product) { _ in
                    Task { await viewModel.load() }
                }
            }
        }
        .toast($toast)
        .task { await viewModel.load() }
    }

    private var productList: some View {
        List {
            ForEach(viewModel.products) { product in
                Button {
                    activeSheet = .edit(product)
                } label: {
                    HStack(spacing: Spacing.md) {
                        Image(systemName: product.type == "downloadable" ? "arrow.down.circle" : "lock.circle")
                            .foregroundStyle(Color.brand)
                            .font(.iconXL)

                        VStack(alignment: .leading, spacing: 2) {
                            Text(product.title)
                                .font(.titleSmall)
                                .foregroundStyle(Color.textPrimary)
                                .lineLimit(1)

                            HStack(spacing: Spacing.sm) {
                                Text(product.formattedPrice)
                                    .font(.bodySmall)
                                    .foregroundStyle(Color.success)

                                if let sales = product.salesCount, sales > 0 {
                                    Text("• \(sales) satış")
                                        .font(.bodySmall)
                                        .foregroundStyle(Color.textTertiary)
                                }
                            }
                        }

                        Spacer()

                        if !product.isActive {
                            Text("Pasif")
                                .font(.caption)
                                .foregroundStyle(Color.textTertiary)
                                .padding(.horizontal, 6)
                                .padding(.vertical, 2)
                                .background(Color.bgTertiary)
                                .clipShape(Capsule())
                        }
                    }
                    .padding(.vertical, 4)
                }
                .listRowBackground(Color.bgPrimary)
                .swipeActions(edge: .trailing) {
                    Button(role: .destructive) {
                        Task {
                            await viewModel.deleteProduct(product)
                            if viewModel.error == nil {
                                Haptics.success()
                                toast = Toast(message: "Ürün silindi", type: .success)
                            } else {
                                Haptics.error()
                                toast = Toast(message: "Ürün silinemedi", type: .error)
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
    }
}

struct DigitalProductEditorView: View {
    @Environment(\.dismiss) private var dismiss
    var product: DigitalProduct?
    var onSave: (DigitalProduct) -> Void

    @State private var title = ""
    @State private var description = ""
    @State private var type = "downloadable"
    @State private var price = ""
    @State private var currency = "TRY"
    @State private var fileUrl = ""
    @State private var previewUrl = ""
    @State private var isActive = true
    @State private var isSaving = false
    @State private var error: String?
    @State private var toast: Toast?

    private var isEditing: Bool { product != nil }

    var body: some View {
        NavigationStack {
            Form {
                Section("Ürün Bilgileri") {
                    TextField("Ürün Adı", text: $title)

                    TextEditor(text: $description)
                        .frame(minHeight: 60)
                        .scrollContentBackground(.hidden)

                    Picker("Tür", selection: $type) {
                        Text("İndirilebilir").tag("downloadable")
                        Text("Kilit Aç").tag("pay_to_unlock")
                    }
                }

                Section("Fiyatlandırma") {
                    HStack {
                        TextField("Fiyat (ör: 49.90)", text: $price)
                            .keyboardType(.decimalPad)
                        Picker("", selection: $currency) {
                            Text("₺ TRY").tag("TRY")
                            Text("$ USD").tag("USD")
                            Text("€ EUR").tag("EUR")
                        }
                        .labelsHidden()
                    }
                    Text("Fiyatı ondalıklı girin (ör: 49.90)")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                }

                Section("Dosyalar") {
                    TextField("Dosya URL", text: $fileUrl)
                        .textInputAutocapitalization(.never)
                        .keyboardType(.URL)
                    TextField("Önizleme URL", text: $previewUrl)
                        .textInputAutocapitalization(.never)
                        .keyboardType(.URL)
                }

                Section {
                    Toggle("Aktif", isOn: $isActive)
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
            .navigationTitle(isEditing ? "Ürünü Düzenle" : "Yeni Ürün")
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
                    Button(isEditing ? "Kaydet" : "Ekle") {
                        Task { await save() }
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(Color.brand)
                    .disabled(title.isEmpty || isSaving)
                }
            }
            .onAppear {
                if let product {
                    title = product.title
                    description = product.description ?? ""
                    type = product.type
                    price = String(format: "%.2f", Double(product.price ?? 0) / 100.0)
                    currency = product.currency ?? "TRY"
                    fileUrl = product.fileUrl ?? ""
                    previewUrl = product.previewUrl ?? ""
                    isActive = product.isActive
                }
            }
            .toast($toast)
        }
    }

    private func save() async {
        isSaving = true
        defer { isSaving = false }

        struct ProductBody: Encodable {
            let title: String
            let description: String?
            let type: String
            let price: Int
            let currency: String
            let fileUrl: String?
            let previewUrl: String?
            let isActive: Bool
        }

        let body = ProductBody(
            title: title,
            description: description.isEmpty ? nil : description,
            type: type,
            price: Int((Double(price.replacingOccurrences(of: ",", with: ".")) ?? 0) * 100),
            currency: currency,
            fileUrl: fileUrl.isEmpty ? nil : fileUrl,
            previewUrl: previewUrl.isEmpty ? nil : previewUrl,
            isActive: isActive
        )

        do {
            if let product {
                let updated: DigitalProduct = try await APIClient.shared.patch(.updateDigitalProduct(id: product.id), body: body)
                onSave(updated)
                Haptics.success()
                toast = Toast(message: "Ürün kaydedildi", type: .success)
            } else {
                let created: DigitalProduct = try await APIClient.shared.post(.createDigitalProduct, body: body)
                onSave(created)
                Haptics.success()
                toast = Toast(message: "Ürün eklendi", type: .success)
            }
            try? await Task.sleep(for: .seconds(0.6))
            dismiss()
        } catch let apiError as APIError {
            Haptics.error()
            toast = Toast(message: apiError.errorDescription ?? "Ürün kaydedilemedi", type: .error)
        } catch {
            Haptics.error()
            toast = Toast(message: "Bağlantı hatası. Tekrar deneyin.", type: .error)
        }
    }
}

