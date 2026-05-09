import Foundation

// MARK: - R2 Image URL Helper
//
// R2 images are stored with variants:
//   base_sm.webp  (64px)  — icons, small thumbnails
//   base_md.webp  (400px) — medium cards, blur backgrounds
//   base_lg.webp  (672px) — big cards, avatars, full-width
//   base_original.webp    — original quality
//
// Legacy Cloudinary URLs get on-the-fly transforms.

enum ImageVariant: String {
    case sm = "sm"       // 64px
    case md = "md"       // 400px
    case lg = "lg"       // 672px
    case original = "original"
}

enum ImageURL {

    private static let r2PublicURL = "https://cdn.tikla.to"

    // MARK: - Public API

    /// Returns the optimized image URL for a given display width.
    /// - R2 URLs → appends variant suffix (_sm, _md, _lg, _original)
    /// - Cloudinary URLs → inserts on-the-fly transforms
    /// - Video / other URLs → returned as-is
    static func optimized(_ urlString: String?, width: CGFloat? = nil) -> URL? {
        guard let urlString, !urlString.isEmpty else { return nil }
        return URL(string: resolve(urlString, width: width))
    }

    /// String version — returns the resolved URL string.
    static func resolve(_ urlString: String, width: CGFloat? = nil) -> String {
        guard !urlString.isEmpty else { return urlString }

        // Video URLs — never append image variant suffix
        if isVideoURL(urlString) { return rewriteR2Domain(urlString) }

        if isR2URL(urlString) {
            let variant = variantForWidth(width)
            let rewritten = rewriteR2Domain(urlString)
            let base = stripVariantSuffix(rewritten)
            return "\(base)_\(variant.rawValue).webp"
        }

        if isCloudinaryURL(urlString) {
            // Already has transforms — return as-is
            if urlString.contains("/upload/f_") || urlString.contains("/upload/q_") {
                return urlString
            }
            let params: String
            if let w = width {
                params = "f_auto,q_auto,w_\(Int(w))"
            } else {
                params = "f_auto,q_auto"
            }
            return urlString.replacingOccurrences(of: "/upload/", with: "/upload/\(params)/")
        }

        // External URLs (YouTube thumbnails, etc.) — return as-is
        return urlString
    }

    /// Explicit variant selection (when you know the exact size you need).
    static func variant(_ urlString: String?, _ variant: ImageVariant) -> URL? {
        guard let urlString, !urlString.isEmpty else { return nil }
        guard !isVideoURL(urlString) else { return URL(string: rewriteR2Domain(urlString)) }

        if isR2URL(urlString) {
            let rewritten = rewriteR2Domain(urlString)
            let base = stripVariantSuffix(rewritten)
            return URL(string: "\(base)_\(variant.rawValue).webp")
        }

        // Non-R2: fall back to width-based optimization
        let width: CGFloat? = {
            switch variant {
            case .sm: return 64
            case .md: return 400
            case .lg: return 672
            case .original: return nil
            }
        }()
        return URL(string: resolve(urlString, width: width))
    }

    // MARK: - Domain Rewrite

    /// Rewrites old .r2.dev URLs to cdn.tikla.to (custom domain).
    /// DB may contain URLs like https://pub-xxx.r2.dev/... which have broken SSL.
    static func rewriteR2Domain(_ url: String) -> String {
        if url.hasPrefix(r2PublicURL) { return url }
        if let range = url.range(of: #"^https?://[^/]+\.r2\.dev/"#, options: .regularExpression) {
            let path = String(url[range.upperBound...])
            return "\(r2PublicURL)/\(path)"
        }
        return url
    }

    // MARK: - Detection

    static func isR2URL(_ url: String) -> Bool {
        if url.hasPrefix(r2PublicURL) { return true }
        if url.contains(".r2.dev") || url.contains(".r2.cloudflarestorage.com") { return true }
        if url.contains("cdn.tikla.to") { return true }
        // Variant suffix pattern — uploaded images always have _lg.webp etc.
        if url.range(of: #"_(sm|md|lg|original)\.webp$"#, options: .regularExpression) != nil { return true }
        return false
    }

    static func isCloudinaryURL(_ url: String) -> Bool {
        url.contains("res.cloudinary.com")
    }

    static func isVideoURL(_ url: String) -> Bool {
        let lower = url.lowercased()
        return lower.hasSuffix(".mp4") || lower.hasSuffix(".mov") || lower.hasSuffix(".webm")
            || lower.hasSuffix(".m4v") || lower.hasSuffix(".avi")
            || lower.contains("/video/") // Cloudinary video path
    }

    // MARK: - Private Helpers

    private static func variantForWidth(_ width: CGFloat?) -> ImageVariant {
        guard let width else { return .lg }
        if width <= 64 { return .sm }
        if width <= 400 { return .md }
        return .lg
    }

    private static func stripVariantSuffix(_ url: String) -> String {
        if let range = url.range(of: #"_(sm|md|lg|original)\.webp$"#, options: .regularExpression) {
            return String(url[url.startIndex..<range.lowerBound])
        }
        return url
    }
}
