import SwiftUI
import PhotosUI
import AVFoundation

// Shared media picker for avatar photo, profile video, and link thumbnails
struct MediaPickerView: View {
    @Environment(\.dismiss) private var dismiss
    let type: MediaType
    var onLoadingChange: ((Bool) -> Void)?
    var onUpload: (String) -> Void

    @State private var selectedItem: PhotosPickerItem?
    @State private var isUploading = false
    @State private var error: String?

    enum MediaType {
        case avatar
        case video
        case thumbnail

        var title: String {
            switch self {
            case .avatar: "Fotoğraf Seç"
            case .video: "Video Seç"
            case .thumbnail: "Görsel Seç"
            }
        }

        var filter: PHPickerFilter {
            switch self {
            case .avatar, .thumbnail: .images
            case .video: .videos
            }
        }

        var uploadType: String {
            switch self {
            case .avatar: "avatar"
            case .video: "video"
            case .thumbnail: "thumbnail"
            }
        }

        var mimeType: String {
            switch self {
            case .avatar, .thumbnail: "image/jpeg"
            case .video: "video/mp4"
            }
        }

        var filename: String {
            switch self {
            case .avatar: "avatar.jpg"
            case .video: "profile-video.mp4"
            case .thumbnail: "thumbnail.jpg"
            }
        }

        var maxFileSize: Int {
            switch self {
            case .avatar, .thumbnail: 5 * 1024 * 1024 // 5MB
            case .video: 20 * 1024 * 1024 // 20MB
            }
        }

        var maxFileSizeLabel: String {
            switch self {
            case .avatar, .thumbnail: "5MB"
            case .video: "20MB"
            }
        }

        var maxDuration: Double? {
            switch self {
            case .video: 30.0 // 30 seconds
            default: nil
            }
        }

        var icon: String {
            switch self {
            case .avatar: "photo.on.rectangle"
            case .video: "video.badge.plus"
            case .thumbnail: "photo.on.rectangle"
            }
        }

        var hint: String {
            switch self {
            case .avatar: "JPG, PNG · Maks. 5MB"
            case .video: "MP4 · Maks. 30sn · Maks. 20MB"
            case .thumbnail: "JPG, PNG, WEBP · Maks. 5MB"
            }
        }
    }

    var body: some View {
        NavigationStack {
            VStack(spacing: Spacing.xl) {
                if isUploading {
                    VStack(spacing: Spacing.md) {
                        ProgressView()
                        Text("Yükleniyor...")
                            .font(.bodyMedium)
                            .foregroundStyle(Color.textTertiary)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                } else {
                    PhotosPicker(
                        selection: $selectedItem,
                        matching: type.filter,
                        photoLibrary: .shared()
                    ) {
                        VStack(spacing: Spacing.md) {
                            Image(systemName: type.icon)
                                .font(.iconHeroLarge)
                                .foregroundStyle(Color.brand)

                            Text(type.title)
                                .font(.titleSmall)
                                .foregroundStyle(Color.textPrimary)

                            Text(type.hint)
                                .font(.bodySmall)
                                .foregroundStyle(Color.textTertiary)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, Spacing.xxl)
                        .background(Color.bgTertiary.opacity(0.3))
                        .overlay {
                            RoundedRectangle(cornerRadius: Radius.lg)
                                .stroke(style: StrokeStyle(lineWidth: 1.5, dash: [8]))
                                .foregroundStyle(Color.borderDefault)
                        }
                        .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
                    }
                    .padding(.horizontal, Spacing.xl)

                    if let error {
                        Text(error)
                            .font(.bodySmall)
                            .foregroundStyle(Color.error)
                            .padding(.horizontal, Spacing.xl)
                    }
                }

                Spacer()
            }
            .padding(.top, Spacing.xl)
            .background(Color.bgPrimary)
            .navigationTitle(type.title)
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
            }
            .onChange(of: selectedItem) { _, newItem in
                guard let newItem else { return }
                Task { await processAndUpload(item: newItem) }
            }
        }
    }

    @MainActor
    private func processAndUpload(item: PhotosPickerItem) async {
        isUploading = true
        onLoadingChange?(true)
        error = nil
        defer {
            isUploading = false
            onLoadingChange?(false)
        }

        do {
            guard let data = try await item.loadTransferable(type: Data.self) else {
                error = type == .video ? "Video yüklenemedi." : "Fotoğraf yüklenemedi."
                return
            }

            // Size check
            if data.count > type.maxFileSize {
                error = "Dosya çok büyük. Maksimum \(type.maxFileSizeLabel) olabilir. (Şu an: \(formatBytes(data.count)))"
                return
            }

            // Video duration check
            if type == .video, let maxDuration = type.maxDuration {
                let duration = await getVideoDuration(data: data)
                if let duration, duration > maxDuration {
                    error = "Video çok uzun. Maksimum \(Int(maxDuration)) saniye olabilir. (Şu an: \(Int(duration))sn)"
                    return
                }
            }

            // Image compression for avatar/thumbnail
            let uploadData: Data
            if type == .avatar || type == .thumbnail {
                uploadData = compressImage(data: data, maxSize: type.maxFileSize)
            } else {
                uploadData = data
            }

            let response = try await APIClient.shared.upload(
                data: uploadData,
                filename: type.filename,
                type: type.uploadType,
                mimeType: type.mimeType
            )

            onUpload(response.url)
            dismiss()
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Yükleme başarısız oldu. Tekrar deneyin."
        }
    }

    // MARK: - Helpers

    private func getVideoDuration(data: Data) async -> Double? {
        let tempURL = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".mp4")
        do {
            try data.write(to: tempURL)
            let asset = AVURLAsset(url: tempURL)
            let duration = try await asset.load(.duration)
            try? FileManager.default.removeItem(at: tempURL)
            return CMTimeGetSeconds(duration)
        } catch {
            try? FileManager.default.removeItem(at: tempURL)
            return nil
        }
    }

    private func compressImage(data: Data, maxSize: Int) -> Data {
        guard let uiImage = UIImage(data: data) else { return data }

        // If already under limit, return as-is
        if data.count <= maxSize { return data }

        // Try progressive compression
        var quality: CGFloat = 0.8
        while quality > 0.1 {
            if let compressed = uiImage.jpegData(compressionQuality: quality),
               compressed.count <= maxSize {
                return compressed
            }
            quality -= 0.1
        }

        // Last resort: resize
        let scale = sqrt(Double(maxSize) / Double(data.count))
        let newSize = CGSize(
            width: uiImage.size.width * scale,
            height: uiImage.size.height * scale
        )
        let renderer = UIGraphicsImageRenderer(size: newSize)
        let resized = renderer.image { _ in
            uiImage.draw(in: CGRect(origin: .zero, size: newSize))
        }
        return resized.jpegData(compressionQuality: 0.7) ?? data
    }

    private func formatBytes(_ bytes: Int) -> String {
        if bytes < 1024 { return "\(bytes)B" }
        if bytes < 1024 * 1024 { return "\(bytes / 1024)KB" }
        return String(format: "%.1fMB", Double(bytes) / 1024.0 / 1024.0)
    }
}
