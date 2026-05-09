import SwiftUI
import Charts

struct AnalyticsView: View {
    @Environment(AppState.self) private var appState
    @State private var viewModel = AnalyticsViewModel()

    private let allDayOptions: [(label: String, days: Int)] = [
        ("Son 7 gün", 7),
        ("Son 14 gün", 14),
        ("Son 30 gün", 30),
        ("Son 90 gün", 90),
        ("Son 1 yıl", 365),
    ]

    private var dayOptions: [(label: String, days: Int)] {
        let maxDays = appState.currentUser?.effectivePlan.analyticsRetentionDays ?? 7
        return allDayOptions.filter { $0.days <= maxDays }
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 0) {
                filtersBar
                    .padding(.bottom, Spacing.lg)

                if viewModel.isLoading && !viewModel.hasData {
                    SkeletonAnalytics()
                } else if let error = viewModel.error, !viewModel.hasData {
                    EmptyStateView(
                        icon: "exclamationmark.triangle",
                        title: "Veriler yüklenemedi",
                        message: error,
                        actionTitle: "Tekrar Dene"
                    ) {
                        Task { await viewModel.load() }
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                } else if !viewModel.hasData {
                    EmptyStateView(
                        icon: "chart.bar.xaxis",
                        title: "İlk tıklaman yakında!",
                        message: "Linkini paylaş, ziyaretçilerin burada görünsün.\nHadi bir story at!"
                    )
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                } else {
                    analyticsContent
                }
            }
            .padding(.horizontal, Spacing.lg)
            .padding(.bottom, Spacing.xl)
        }
        .background(Color.bgPrimary)
        .navigationTitle("Analitik")
        .navigationBarTitleDisplayMode(.inline)
        .task { await viewModel.load() }
        .refreshable { await viewModel.load() }
    }

    // MARK: - Filters

    private var filtersBar: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: Spacing.sm) {
                // Page filter
                Menu {
                    Button {
                        viewModel.selectedPageId = nil
                        Task { await viewModel.load() }
                    } label: {
                        HStack {
                            Text("Tüm Sayfalar")
                            if viewModel.selectedPageId == nil { Image(systemName: "checkmark").accessibilityHidden(true) }
                        }
                    }
                    .accessibilityAddTraits(viewModel.selectedPageId == nil ? .isSelected : [])
                    ForEach(appState.pages) { page in
                        Button {
                            viewModel.selectedPageId = page.id
                            Task { await viewModel.load() }
                        } label: {
                            HStack {
                                Text(page.displayName ?? page.title)
                                if page.isMain { Text("Ana").foregroundStyle(.secondary) }
                                if viewModel.selectedPageId == page.id { Image(systemName: "checkmark").accessibilityHidden(true) }
                            }
                        }
                        .accessibilityAddTraits(viewModel.selectedPageId == page.id ? .isSelected : [])
                    }
                } label: {
                    filterPill(icon: "square.stack", text: viewModel.selectedPageId == nil ? "Tüm Sayfalar" : appState.pages.first { $0.id == viewModel.selectedPageId }?.title ?? "Sayfa")
                }

                // Days filter
                Menu {
                    ForEach(dayOptions, id: \.days) { option in
                        Button {
                            viewModel.selectedDays = option.days
                            Task { await viewModel.load() }
                        } label: {
                            HStack {
                                Text(option.label)
                                if viewModel.selectedDays == option.days { Image(systemName: "checkmark").accessibilityHidden(true) }
                            }
                        }
                        .accessibilityAddTraits(viewModel.selectedDays == option.days ? .isSelected : [])
                    }
                } label: {
                    filterPill(icon: "clock", text: dayOptions.first { $0.days == viewModel.selectedDays }?.label ?? "Son 7 gün")
                }
            }
        }
    }

    private func filterPill(icon: String, text: String) -> some View {
        HStack(spacing: Spacing.xs) {
            Image(systemName: icon).font(.iconSmall).accessibilityHidden(true)
            Text(text).font(.bodySmall)
            Image(systemName: "chevron.down").font(.iconSmall).accessibilityHidden(true)
        }
        .foregroundStyle(Color.textSecondary)
        .padding(.horizontal, Spacing.lg)
        .padding(.vertical, Spacing.md)
        .frame(minHeight: TouchTarget.minimum)
        .liquidGlass(fallback: Color.bgSecondary, in: Capsule())
        .clipShape(Capsule())
    }

    // MARK: - Content

    private var analyticsContent: some View {
        VStack(alignment: .leading, spacing: Spacing.lg) {
            // Summary — matches web exactly
            summaryCards

            // Chart
            if !viewModel.daily.isEmpty {
                clickChart
            }

            // Top links
            if !viewModel.topLinks.isEmpty {
                topLinksCard
            }

            // Countries
            if !viewModel.countries.isEmpty {
                barListCard(
                    title: "Ülkeler",
                    items: viewModel.countries.prefix(5).map {
                        BarItem(label: $0.country, value: $0.count, flag: countryFlag(for: $0.country))
                    },
                    total: viewModel.pageViews
                )
            }

            // Devices
            if viewModel.devices.total > 0 {
                deviceCard
            }

            // Referrers
            if !viewModel.referrers.isEmpty {
                barListCard(
                    title: "Trafik Kaynakları",
                    items: viewModel.referrers.prefix(5).map {
                        BarItem(label: $0.referrer, value: $0.count)
                    },
                    total: viewModel.pageViews
                )
            }
        }
    }

    // MARK: - Summary (web layout: side by side)

    private var summaryCards: some View {
        HStack(alignment: .top, spacing: Spacing.lg) {
            summaryMetric(
                label: "ZİYARETÇİ",
                value: "\(viewModel.uniqueVisitors)",
                detail: "\(viewModel.pageViews) görüntüleme",
                color: .brand,
                accessibilityText: "\(viewModel.uniqueVisitors) ziyaretçi, \(viewModel.pageViews) sayfa görüntüleme"
            )

            summaryMetric(
                label: "TIKLAMA",
                value: "\(viewModel.linkClicks)",
                detail: "%\(String(format: "%.1f", viewModel.clickRate)) oran",
                color: .accent,
                accessibilityText: "\(viewModel.linkClicks) tıklama, yüzde \(String(format: "%.1f", viewModel.clickRate)) tıklama oranı"
            )
        }
    }

    private func summaryMetric(label: String, value: String, detail: String, color: Color, accessibilityText: String) -> some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            Text(label)
                .font(.sectionHeader)
                .foregroundStyle(Color.textTertiary)
                .tracking(0.5)

            Text(value)
                .font(.statValue)
                .foregroundStyle(Color.textPrimary)

            Text(detail)
                .font(.bodySmall)
                .foregroundStyle(Color.textTertiary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(Spacing.lg)
        .background {
            ZStack {
                RoundedRectangle(cornerRadius: Radius.lg).fill(Color.bgSecondary)
                LinearGradient(
                    colors: [color.opacity(0.15), .clear],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
                .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
            }
        }
        .overlay {
            RoundedRectangle(cornerRadius: Radius.lg)
                .stroke(color.opacity(0.25), lineWidth: 1)
        }
        .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
        .accessibilityElement(children: .combine)
        .accessibilityLabel(accessibilityText)
    }

    // MARK: - Chart (web-style: area chart with two series)

    private var clickChart: some View {
        TiklaCard {
            VStack(alignment: .leading, spacing: Spacing.md) {
                Chart {
                    // Series 1: Profile views (brand/purple)
                    ForEach(viewModel.daily) { item in
                        AreaMark(
                            x: .value("Tarih", item.shortLabel),
                            y: .value("Değer", item.views),
                            series: .value("Seri", "Profil Ziyaretleri")
                        )
                        .foregroundStyle(
                            .linearGradient(
                                colors: [Color.brand.opacity(0.4), Color.brand.opacity(0.05)],
                                startPoint: .top, endPoint: .bottom
                            )
                        )
                        .interpolationMethod(.catmullRom)

                        LineMark(
                            x: .value("Tarih", item.shortLabel),
                            y: .value("Değer", item.views),
                            series: .value("Seri", "Profil Ziyaretleri")
                        )
                        .foregroundStyle(Color.brand)
                        .interpolationMethod(.catmullRom)
                        .lineStyle(StrokeStyle(lineWidth: 2.5))
                        .symbol {
                            Circle()
                                .fill(Color.brand)
                                .frame(width: 6, height: 6)
                                .overlay {
                                    Circle().stroke(Color.bgSecondary, lineWidth: 1.5)
                                }
                        }
                    }

                    // Series 2: Unique visitors (green)
                    ForEach(viewModel.daily) { item in
                        AreaMark(
                            x: .value("Tarih", item.shortLabel),
                            y: .value("Değer", item.uniqueVisitors),
                            series: .value("Seri", "Tekil Ziyaretçi")
                        )
                        .foregroundStyle(
                            .linearGradient(
                                colors: [Color.success.opacity(0.25), Color.success.opacity(0.02)],
                                startPoint: .top, endPoint: .bottom
                            )
                        )
                        .interpolationMethod(.catmullRom)

                        LineMark(
                            x: .value("Tarih", item.shortLabel),
                            y: .value("Değer", item.uniqueVisitors),
                            series: .value("Seri", "Tekil Ziyaretçi")
                        )
                        .foregroundStyle(Color.success)
                        .interpolationMethod(.catmullRom)
                        .lineStyle(StrokeStyle(lineWidth: 2))
                        .symbol {
                            Circle()
                                .fill(Color.success)
                                .frame(width: 5, height: 5)
                                .overlay {
                                    Circle().stroke(Color.bgSecondary, lineWidth: 1.5)
                                }
                        }
                    }
                }
                .chartXAxis {
                    AxisMarks(values: .automatic(desiredCount: min(viewModel.daily.count, 6))) { _ in
                        AxisValueLabel()
                            .foregroundStyle(Color.textTertiary)
                            .font(.caption)
                    }
                }
                .chartYAxis {
                    AxisMarks(position: .trailing) { _ in
                        AxisValueLabel()
                            .foregroundStyle(Color.textTertiary)
                            .font(.caption)
                        AxisGridLine()
                            .foregroundStyle(Color.borderDefault.opacity(0.5))
                    }
                }
                .chartLegend(.hidden)
                .frame(minHeight: 180, maxHeight: 300)
                .accessibilityLabel("Ziyaret grafiği, son \(viewModel.daily.count) gün")
                .accessibilityValue("En yüksek: \(viewModel.daily.map(\.views).max() ?? 0) görüntüleme")

                // Legend
                HStack(spacing: Spacing.xl) {
                    legendDot(color: Color.brand, label: "Profil Ziyaretleri")
                    legendDot(color: Color.success, label: "Tekil Ziyaretçi")
                }
                .frame(maxWidth: .infinity)
                .font(.bodySmall)
            }
        }
    }

    private func legendDot(color: Color, label: String) -> some View {
        HStack(spacing: Spacing.xs) {
            Circle().fill(color).frame(width: 10, height: 10).accessibilityHidden(true)
            Text(label).foregroundStyle(Color.textTertiary)
        }
    }

    // MARK: - Top Links

    private var topLinksCard: some View {
        TiklaCard {
            VStack(alignment: .leading, spacing: Spacing.md) {
                Text("EN ÇOK TIKLANAN")
                    .font(.sectionHeader)
                    .foregroundStyle(Color.textTertiary)
                    .tracking(0.5)

                ForEach(Array(viewModel.topLinks.prefix(5).enumerated()), id: \.element.id) { index, link in
                    HStack(spacing: Spacing.md) {
                        Text("\(index + 1)")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                            .frame(width: 16)

                        Text(link.title ?? "Adsız")
                            .font(.bodyMedium)
                            .foregroundStyle(Color.textPrimary)
                            .lineLimit(1)

                        Spacer()

                        let maxClicks = viewModel.topLinks.first?.clickCount ?? 1
                        let ratio = Double(link.clickCount) / Double(max(maxClicks, 1))
                        RoundedRectangle(cornerRadius: 2)
                            .fill(Color.brand)
                            .frame(width: 60, height: 8)
                            .scaleEffect(x: ratio, anchor: .leading)
                        .accessibilityHidden(true)

                        Text("\(link.clickCount)")
                            .font(.system(.subheadline, design: .rounded).weight(.bold))
                            .foregroundStyle(Color.textPrimary)
                            .frame(width: 30, alignment: .trailing)
                    }
                    .accessibilityElement(children: .combine)
                    .accessibilityLabel("\(index + 1). \(link.title ?? "Adsız"), \(link.clickCount) tıklama")
                }
            }
        }
    }

    // MARK: - Devices

    private var deviceCard: some View {
        TiklaCard {
            VStack(alignment: .leading, spacing: Spacing.md) {
                Text("CİHAZLAR")
                    .font(.sectionHeader)
                    .foregroundStyle(Color.textTertiary)
                    .tracking(0.5)

                deviceRow(icon: "iphone", label: "Mobil", value: viewModel.devices.mobile)
                deviceRow(icon: "desktopcomputer", label: "Masaüstü", value: viewModel.devices.desktop)
                deviceRow(icon: "ipad", label: "Tablet", value: viewModel.devices.tablet)
            }
        }
    }

    private func deviceRow(icon: String, label: String, value: Int) -> some View {
        let total = viewModel.devices.total
        let pct = total > 0 ? Int(Double(value) / Double(total) * 100) : 0
        let ratio = total > 0 ? Double(value) / Double(total) : 0

        return HStack(spacing: Spacing.md) {
            Image(systemName: icon)
                .foregroundStyle(Color.textTertiary)
                .frame(width: 20)
                .accessibilityHidden(true)

            Text(label)
                .font(.bodyMedium)
                .foregroundStyle(Color.textPrimary)
                .frame(width: 70, alignment: .leading)

            ZStack(alignment: .leading) {
                RoundedRectangle(cornerRadius: 2).fill(Color.bgTertiary).frame(height: 6)
                RoundedRectangle(cornerRadius: 2).fill(Color.brand)
                    .frame(height: 6)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .scaleEffect(x: ratio, anchor: .leading)
            }
            .frame(height: 6)
            .accessibilityHidden(true)

            Text("%\(pct)")
                .font(.bodySmall)
                .foregroundStyle(Color.textTertiary)
                .frame(width: 30, alignment: .trailing)

            Text("\(value)")
                .font(.system(.subheadline, design: .rounded).weight(.bold))
                .foregroundStyle(Color.textPrimary)
                .frame(width: 30, alignment: .trailing)
        }
        .accessibilityElement(children: .combine)
        .accessibilityLabel("\(label), yüzde \(pct), \(value) ziyaret")
    }

    // MARK: - Bar List Card (Countries, Referrers)

    private struct BarItem: Identifiable {
        let id = UUID()
        let label: String
        let value: Int
        var flag: String? = nil
    }

    private func barListCard(title: String, items: [BarItem], total: Int) -> some View {
        TiklaCard {
            VStack(alignment: .leading, spacing: Spacing.md) {
                Text(title.uppercased())
                    .font(.sectionHeader)
                    .foregroundStyle(Color.textTertiary)
                    .tracking(0.5)

                ForEach(items) { item in
                    HStack(spacing: Spacing.sm) {
                        if let flag = item.flag {
                            Text(flag).font(.bodySmall)
                        }

                        Text(item.label)
                            .font(.bodySmall.weight(.semibold))
                            .foregroundStyle(Color.textPrimary)
                            .lineLimit(1)
                            .frame(minWidth: 24, alignment: .leading)

                        let ratio = total > 0 ? Double(item.value) / Double(total) : 0
                        ZStack(alignment: .leading) {
                            RoundedRectangle(cornerRadius: 2).fill(Color.bgTertiary).frame(height: 6)
                            RoundedRectangle(cornerRadius: 2).fill(Color.brand)
                                .frame(height: 6)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .scaleEffect(x: ratio, anchor: .leading)
                        }
                        .frame(height: 6)

                        let pct = total > 0 ? Int(Double(item.value) / Double(total) * 100) : 0
                        Text("%\(pct)")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                            .frame(width: 28, alignment: .trailing)

                        Text("\(item.value)")
                            .font(.system(.subheadline, design: .rounded).weight(.bold))
                            .foregroundStyle(Color.textPrimary)
                            .frame(width: 30, alignment: .trailing)
                    }
                }
            }
        }
    }

    // MARK: - Helpers

    private func countryFlag(for code: String) -> String {
        let base: UInt32 = 127397
        return code.uppercased().unicodeScalars.compactMap {
            UnicodeScalar(base + $0.value).map(String.init)
        }.joined()
    }
}
