import SwiftUI

struct SocialLinksEditorView: View {
    @Environment(\.dismiss) private var dismiss
    var currentIcons: [SocialIcon]
    var onSave: ([SocialIcon]) -> Void

    @State private var icons: [SocialIcon] = []
    @State private var showPlatformPicker = false
    @State private var editingPlatform: SocialPlatform?
    @State private var editingValue: String = ""

    var body: some View {
        NavigationStack {
            List {
                if !icons.isEmpty {
                    Section("Eklenen Platformlar") {
                        ForEach(icons) { icon in
                            if let platform = SocialPlatform.find(icon.platform) {
                                HStack(spacing: Spacing.md) {
                                    SocialIconImage(platform: platform, size: 22)
                                        .frame(width: 28)

                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(platform.name)
                                            .font(.titleSmall)
                                        Text(icon.url)
                                            .font(.bodySmall)
                                            .foregroundStyle(.secondary)
                                            .lineLimit(1)
                                    }

                                    Spacer()

                                    Image(systemName: "line.3.horizontal")
                                        .foregroundStyle(.secondary)
                                        .font(.bodySmall)
                                }
                            }
                        }
                        .onDelete { offsets in
                            icons.remove(atOffsets: offsets)
                        }
                        .onMove { from, to in
                            icons.move(fromOffsets: from, toOffset: to)
                        }
                    }
                }

                Section {
                    Button {
                        showPlatformPicker = true
                    } label: {
                        Label("Platform Ekle", systemImage: "plus.circle")
                            .foregroundStyle(Color.brand)
                    }
                }
            }
            .navigationTitle("Sosyal Bağlantılar")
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
                        onSave(icons)
                        dismiss()
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(Color.brand)
                }
            }
            .sheet(isPresented: $showPlatformPicker) {
                platformPickerSheet
            }
            .sheet(item: $editingPlatform) { platform in
                platformEditSheet(platform: platform)
            }
            .onAppear {
                icons = currentIcons
            }
        }
    }

    private var platformPickerSheet: some View {
        NavigationStack {
            let available = SocialPlatform.all.filter { platform in
                !icons.contains { $0.platform == platform.id }
            }

            List {
                ForEach(available) { platform in
                    Button {
                        showPlatformPicker = false
                        editingPlatform = platform
                        editingValue = ""
                    } label: {
                        HStack(spacing: Spacing.md) {
                            SocialIconImage(platform: platform, size: 22)
                                .frame(width: 28)

                            Text(platform.name)
                                .font(.bodyLarge)

                            Spacer()

                            Image(systemName: "chevron.right")
                                .font(.bodySmall)
                                .foregroundStyle(.secondary)
                        }
                    }
                    .tint(.primary)
                }
            }
            .navigationTitle("Platform Seç")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button {
                        showPlatformPicker = false
                    } label: {
                        Text("İptal")
                            .foregroundStyle(Color.textSecondary)
                    }
                }
            }
        }
        .presentationDetents([.large])
    }

    private func platformEditSheet(platform: SocialPlatform) -> some View {
        NavigationStack {
            Form {
                Section {
                    HStack(spacing: Spacing.md) {
                        SocialIconImage(platform: platform, size: 28)
                        Text(platform.name)
                            .font(.titleSmall)
                    }
                    .listRowBackground(Color.clear)
                }

                Section("Kullanıcı Adı veya URL") {
                    if platform.urlPrefix.isEmpty {
                        TextField("URL", text: $editingValue)
                            .textInputAutocapitalization(.never)
                            .keyboardType(.URL)
                    } else {
                        HStack {
                            Text(platform.urlPrefix)
                                .font(.bodySmall)
                                .foregroundStyle(.secondary)
                            TextField(platform.placeholder, text: $editingValue)
                                .textInputAutocapitalization(.never)
                        }
                    }
                }
            }
            .navigationTitle(platform.name)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button {
                        editingPlatform = nil
                    } label: {
                        Text("İptal")
                            .foregroundStyle(Color.textSecondary)
                    }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Ekle") {
                        let url: String
                        if platform.urlPrefix.isEmpty || editingValue.hasPrefix("http") {
                            url = editingValue
                        } else {
                            url = platform.urlPrefix + editingValue
                        }
                        icons.append(SocialIcon(platform: platform.id, url: url))
                        editingPlatform = nil
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(Color.brand)
                    .disabled(editingValue.isEmpty)
                }
            }
        }
        .presentationDetents([.medium])
    }
}

// SocialPlatform already conforms to Identifiable in ThemePreset.swift
