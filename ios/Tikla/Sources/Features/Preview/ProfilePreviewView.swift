import SwiftUI
import WebKit

struct ProfilePreviewView: View {
    @Environment(AppState.self) private var appState
    @State private var selectedPage: Page?
    @State private var isLoading = true
    @State private var toast: Toast?

    private var pages: [Page] { appState.pages }

    private var currentSlug: String {
        selectedPage?.slug ?? appState.mainPage?.slug ?? ""
    }

    private var previewURL: URL? {
        guard !currentSlug.isEmpty else { return nil }
        return URL(string: "https://tikla.to/\(currentSlug)")
    }

    var body: some View {
        VStack(spacing: 0) {
            // Page picker (if multiple pages)
            if pages.count > 1 {
                pagePicker
                    .padding(.horizontal)
                    .padding(.vertical, Spacing.sm)
            }

            // Preview
            if let url = previewURL {
                ZStack {
                    WebViewWrapper(url: url, isLoading: $isLoading)
                        .clipShape(RoundedRectangle(cornerRadius: 0))

                    if isLoading {
                        ProgressView()
                            .frame(maxWidth: .infinity, maxHeight: .infinity)
                            .background(Color.bgPrimary)
                    }
                }
            } else {
                EmptyStateView(
                    icon: "eye.slash",
                    title: "Önizleme yüklenemedi",
                    message: "Henüz bir sayfanız yok"
                )
            }
        }
        .background(Color.bgPrimary)
        .navigationTitle("Önizleme")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu {
                    if let url = previewURL {
                        Button {
                            UIPasteboard.general.string = url.absoluteString
                            Haptics.success()
                            toast = Toast(message: ["Link kopyalandı, hadi paylaş!", "Kopyalandı! Şimdi yapıştır 🚀", "Link hazır, dünya seni bekliyor!"].randomElement()!, type: .success)
                        } label: {
                            Label("Linki Kopyala", systemImage: "doc.on.doc")
                        }

                        Button {
                            UIApplication.shared.open(url)
                        } label: {
                            Label("Tarayıcıda Aç", systemImage: "safari")
                        }

                        ShareLink(item: url) {
                            Label("Paylaş", systemImage: "square.and.arrow.up")
                        }
                    }
                } label: {
                    Image(systemName: "ellipsis.circle")
                        .accessibilityLabel("Daha fazla seçenek")
                }
            }
        }
        .toast($toast)
        .onAppear {
            if selectedPage == nil {
                selectedPage = appState.mainPage
            }
        }
    }

    // MARK: - Page Picker

    private var pagePicker: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: Spacing.sm) {
                ForEach(pages) { page in
                    Button {
                        selectedPage = page
                        isLoading = true
                    } label: {
                        VStack(spacing: 2) {
                            Text(page.displayName ?? page.title)
                                .font(.bodySmall.weight(selectedPage?.id == page.id ? .semibold : .regular))
                                .lineLimit(1)
                            if page.isMain {
                                Text("Ana")
                                    .font(.caption)
                                    .foregroundStyle(Color.textTertiary)
                            }
                        }
                        .foregroundStyle(selectedPage?.id == page.id ? .white : Color.textSecondary)
                        .padding(.horizontal, 16)
                        .padding(.vertical, 8)
                        .background(selectedPage?.id == page.id ? Color.brand : Color.bgTertiary.opacity(0.4))
                        .clipShape(RoundedRectangle(cornerRadius: Radius.full))
                    }
                }
            }
        }
    }
}

// MARK: - WKWebView Wrapper

struct WebViewWrapper: UIViewRepresentable {
    let url: URL
    @Binding var isLoading: Bool

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = context.coordinator
        webView.isOpaque = false
        webView.backgroundColor = UIColor(Color.bgPrimary)
        webView.scrollView.backgroundColor = UIColor(Color.bgPrimary)
        webView.scrollView.showsHorizontalScrollIndicator = false

        // Disable link navigation — preview only
        webView.allowsBackForwardNavigationGestures = false

        let request = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData)
        webView.load(request)

        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {
        // Reload if URL changed
        if webView.url?.absoluteString != url.absoluteString {
            let request = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData)
            webView.load(request)
        }
    }

    static func dismantleUIView(_ webView: WKWebView, coordinator: Coordinator) {
        webView.stopLoading()
        webView.navigationDelegate = nil
    }

    func makeCoordinator() -> Coordinator {
        Coordinator(parent: self)
    }

    class Coordinator: NSObject, WKNavigationDelegate {
        let parent: WebViewWrapper

        init(parent: WebViewWrapper) {
            self.parent = parent
        }

        func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
            Task { @MainActor in
                parent.isLoading = true
            }
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            Task { @MainActor in
                parent.isLoading = false

                // Inject CSS to hide cookie banner and other overlays
                let hideOverlays = """
                    document.querySelectorAll('[class*="cookie"], [class*="consent"], [class*="banner"]').forEach(el => el.remove());
                    document.body.style.overscrollBehavior = 'none';
                """
                webView.evaluateJavaScript(hideOverlays)
            }
        }

        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
            Task { @MainActor in
                parent.isLoading = false
            }
        }

        // Intercept link taps — prevent navigation away from preview
        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction) async -> WKNavigationActionPolicy {
            guard let url = navigationAction.request.url else { return .allow }

            // Allow initial load and same-page anchors
            if navigationAction.navigationType == .other || url.absoluteString.contains("tikla.to/\(webView.url?.pathComponents.last ?? "")") {
                return .allow
            }

            // Block external navigation — open in Safari instead
            if navigationAction.navigationType == .linkActivated {
                await MainActor.run {
                    UIApplication.shared.open(url)
                }
                return .cancel
            }

            return .allow
        }
    }
}
