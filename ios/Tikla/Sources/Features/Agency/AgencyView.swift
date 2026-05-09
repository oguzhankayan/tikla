import SwiftUI

// MARK: - ViewModel

@MainActor
@Observable
final class AgencyViewModel {
    var agencies: [Agency] = []
    var pendingInvites: [AgencyInvite] = []
    var isLoading = false
    var error: String?

    // Detail state
    var selectedAgency: Agency?
    var members: [AgencyMember] = []
    var sentInvites: [AgencyInvite] = []
    var isLoadingDetail = false

    // Bulk link state
    var campaigns: [BulkLinkCampaign] = []
    var isLoadingCampaigns = false

    // API response wrappers
    private struct AgenciesResponse: Decodable { let agencies: [Agency] }
    private struct InvitesResponse: Decodable { let invites: [AgencyInvite] }
    private struct MembersResponse: Decodable { let members: [AgencyMember] }
    private struct BulkLinksResponse: Decodable { let links: [BulkLinkItem] }
    private struct BulkLinkCreateResponse: Decodable { let success: Int; let failed: Int }
    private struct BulkLinkUpdateResponse: Decodable { let updated: Int }

    func load() async {
        isLoading = true
        defer { isLoading = false }
        error = nil

        do {
            let agencyRes: AgenciesResponse = try await APIClient.shared.get(.listAgencies)
            agencies = agencyRes.agencies

            let inviteRes: InvitesResponse = try await APIClient.shared.get(.pendingInvites)
            pendingInvites = inviteRes.invites
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Ajans bilgileri yüklenemedi."
            #if DEBUG
            print("[Agency] Load error: \(error)")
            #endif
        }
    }

    func loadDetail(agency: Agency) async {
        selectedAgency = agency
        isLoadingDetail = true
        defer { isLoadingDetail = false }

        // Members already come from the agency list response
        members = agency.members ?? []

        do {
            let inviteRes: InvitesResponse = try await APIClient.shared.get(.agencyInvite(agencyId: agency.id))
            sentInvites = inviteRes.invites
        } catch {
            #if DEBUG
            print("[Agency] Failed to load invites: \(error)")
            #endif
        }
    }

    func createAgency(name: String) async {
        struct CreateBody: Encodable { let name: String }
        do {
            let agency: Agency = try await APIClient.shared.post(.createAgency, body: CreateBody(name: name))
            agencies.append(agency)
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Ajans oluşturulamadı."
        }
    }

    func updateAgency(id: String, name: String) async {
        struct UpdateBody: Encodable { let name: String }
        do {
            let _: Agency = try await APIClient.shared.patch(.updateAgency(id: id), body: UpdateBody(name: name))
            if let idx = agencies.firstIndex(where: { $0.id == id }) {
                agencies[idx] = Agency(id: id, name: name, logoUrl: agencies[idx].logoUrl, ownerId: agencies[idx].ownerId, createdAt: agencies[idx].createdAt, updatedAt: Date())
            }
        } catch {
            self.error = "Ajans güncellenemedi."
        }
    }

    func deleteAgency(id: String) async {
        do {
            try await APIClient.shared.delete(.deleteAgency(id: id))
            agencies.removeAll { $0.id == id }
            selectedAgency = nil
        } catch {
            self.error = "Ajans silinemedi."
        }
    }

    func inviteMember(agencyId: String, email: String, role: AgencyRole) async {
        struct InviteBody: Encodable { let email: String; let role: String }
        do {
            try await APIClient.shared.post(
                .agencyInvite(agencyId: agencyId),
                body: InviteBody(email: email, role: role.rawValue)
            )
            // Reload invites
            sentInvites = try await APIClient.shared.get(.agencyInvite(agencyId: agencyId))
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Davet gönderilemedi."
        }
    }

    func cancelInvite(agencyId: String, inviteId: String) async {
        do {
            try await APIClient.shared.delete(.deleteAgencyInvite(agencyId: agencyId))
            sentInvites.removeAll { $0.id == inviteId }
        } catch {
            self.error = "Davet iptal edilemedi."
        }
    }

    func respondToInvite(inviteId: String, accept: Bool) async {
        struct ResponseBody: Encodable { let accept: Bool }
        do {
            try await APIClient.shared.post(
                .respondToInvite(inviteId: inviteId),
                body: ResponseBody(accept: accept)
            )
            pendingInvites.removeAll { $0.id == inviteId }
            if accept { await load() }
        } catch {
            self.error = "İşlem başarısız."
        }
    }

    func updateMemberRole(agencyId: String, memberId: String, role: AgencyRole) async {
        struct RoleBody: Encodable { let role: String }
        do {
            let _: AgencyMember = try await APIClient.shared.patch(
                .updateAgencyMember(agencyId: agencyId, memberId: memberId),
                body: RoleBody(role: role.rawValue)
            )
            if let idx = members.firstIndex(where: { $0.id == memberId }) {
                members[idx].role = role
            }
        } catch {
            self.error = "Rol güncellenemedi."
        }
    }

    func removeMember(agencyId: String, memberId: String) async {
        do {
            try await APIClient.shared.delete(.removeAgencyMember(agencyId: agencyId, memberId: memberId))
            members.removeAll { $0.id == memberId }
        } catch {
            self.error = "Üye çıkarılamadı."
        }
    }

    // MARK: - Bulk Link

    func loadCampaigns(agencyId: String) async {
        isLoadingCampaigns = true
        defer { isLoadingCampaigns = false }

        do {
            let res: BulkLinksResponse = try await APIClient.shared.get(.agencyBulkLink(agencyId: agencyId))
            // Group links by title+url into campaigns
            var grouped: [String: (title: String, url: String, linkIds: [String], isActive: Bool, scheduledStart: Date?, scheduledEnd: Date?, createdAt: Date)] = [:]
            for link in res.links {
                let key = "\(link.title)|\(link.url ?? "")"
                if var existing = grouped[key] {
                    existing.linkIds.append(link.id)
                    grouped[key] = existing
                } else {
                    grouped[key] = (
                        title: link.title,
                        url: link.url ?? "",
                        linkIds: [link.id],
                        isActive: link.isActive,
                        scheduledStart: link.scheduledStart,
                        scheduledEnd: link.scheduledEnd,
                        createdAt: link.createdAt
                    )
                }
            }
            campaigns = grouped.map { (key, val) in
                BulkLinkCampaign(
                    id: key,
                    title: val.title,
                    url: val.url,
                    linkIds: val.linkIds,
                    memberCount: val.linkIds.count,
                    isActive: val.isActive,
                    scheduledStart: val.scheduledStart,
                    scheduledEnd: val.scheduledEnd,
                    createdAt: val.createdAt
                )
            }.sorted { $0.createdAt > $1.createdAt }
        } catch {
            #if DEBUG
            print("[Agency] Failed to load campaigns: \(error)")
            #endif
        }
    }

    func createBulkLink(agencyId: String, title: String, url: String, memberIds: [String]?) async -> Bool {
        struct Body: Encodable {
            let title: String
            let url: String
            let memberIds: [String]?
        }
        do {
            let _: BulkLinkCreateResponse = try await APIClient.shared.post(
                .agencyBulkLink(agencyId: agencyId),
                body: Body(title: title, url: url, memberIds: memberIds)
            )
            await loadCampaigns(agencyId: agencyId)
            return true
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Toplu link oluşturulamadı."
        }
        return false
    }

    func updateCampaign(agencyId: String, linkIds: [String], title: String?, url: String?, isActive: Bool?, scheduledStart: Date?, scheduledEnd: Date?) async -> Bool {
        struct Body: Encodable {
            let linkIds: [String]
            let title: String?
            let url: String?
            let isActive: Bool?
            let scheduledStart: Date?
            let scheduledEnd: Date?
        }
        do {
            let _: BulkLinkUpdateResponse = try await APIClient.shared.patch(
                .agencyBulkLink(agencyId: agencyId),
                body: Body(linkIds: linkIds, title: title, url: url, isActive: isActive, scheduledStart: scheduledStart, scheduledEnd: scheduledEnd)
            )
            await loadCampaigns(agencyId: agencyId)
            return true
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Kampanya güncellenemedi."
        }
        return false
    }

    func deleteCampaign(agencyId: String, linkIds: [String]) async {
        struct Body: Encodable { let linkIds: [String] }
        do {
            try await APIClient.shared.delete(.agencyBulkLink(agencyId: agencyId), body: Body(linkIds: linkIds))
            campaigns.removeAll { campaign in
                campaign.linkIds == linkIds
            }
        } catch let apiError as APIError {
            error = apiError.errorDescription
        } catch {
            self.error = "Kampanya silinemedi."
        }
    }
}

// MARK: - Main View

struct AgencyView: View {
    @Environment(AppState.self) private var appState
    @State private var viewModel = AgencyViewModel()
    @State private var showCreateAgency = false
    @State private var newAgencyName = ""
    @State private var toast: Toast?

    private var canAccess: Bool {
        appState.currentUser?.effectivePlan.agencyJoin ?? false
    }

    private var canCreate: Bool {
        appState.currentUser?.effectivePlan.agencyCreate ?? false
    }

    var body: some View {
        Group {
            if viewModel.isLoading && viewModel.agencies.isEmpty {
                ProgressView()
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            } else if !canAccess {
                upgradePrompt
            } else {
                agencyListContent
            }
        }
        .background(Color.bgPrimary)
        .navigationTitle("Ajans")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            if canCreate {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showCreateAgency = true
                    } label: {
                        Image(systemName: "plus")
                    }
                    .accessibilityLabel("Davet gönder")
                }
            }
        }
        .toast($toast)
        .task { await viewModel.load() }
        .refreshable { await viewModel.load() }
        .alert("Yeni Ajans", isPresented: $showCreateAgency) {
            TextField("Ajans Adı", text: $newAgencyName)
            Button("Oluştur") {
                Task {
                    await viewModel.createAgency(name: newAgencyName)
                    newAgencyName = ""
                }
            }
            Button("İptal", role: .cancel) {}
        }
    }

    // MARK: - List Content

    private var agencyListContent: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                // Pending invites
                if !viewModel.pendingInvites.isEmpty {
                    pendingInvitesSection
                }

                // Agencies
                if !viewModel.agencies.isEmpty {
                    agenciesSection
                        .padding(.top, viewModel.pendingInvites.isEmpty ? 0 : Spacing.xxl)
                } else {
                    emptyState
                }
            }
            .padding(.horizontal, Spacing.lg)
            .padding(.top, Spacing.md)
            .padding(.bottom, Spacing.xl)
        }
    }

    // MARK: - Pending Invites

    private var pendingInvitesSection: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            Text("Bekleyen Davetler")
                .font(.sectionHeader)
                .foregroundStyle(Color.textTertiary)
                .textCase(.uppercase)
                .tracking(0.5)

            ForEach(viewModel.pendingInvites) { invite in
                HStack(spacing: Spacing.md) {
                    Image(systemName: "envelope.badge")
                        .foregroundStyle(Color.brand)
                        .font(.iconXL)
                        .frame(width: 40, height: 40)
                        .background(Color.brand.opacity(0.1))
                        .clipShape(RoundedRectangle(cornerRadius: Radius.sm))

                    VStack(alignment: .leading, spacing: 2) {
                        Text("Ajans Daveti")
                            .font(.titleSmall)
                            .foregroundStyle(Color.textPrimary)
                        Text("Rol: \(invite.role.displayName)")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }

                    Spacer()

                    Button("Kabul Et") {
                        Task { await viewModel.respondToInvite(inviteId: invite.id, accept: true) }
                    }
                    .font(.bodySmall.weight(.semibold))
                    .foregroundStyle(.white)
                    .padding(.horizontal, Spacing.md)
                    .padding(.vertical, Spacing.sm)
                    .background(Color.brand)
                    .clipShape(RoundedRectangle(cornerRadius: Radius.sm))

                    Button {
                        Task { await viewModel.respondToInvite(inviteId: invite.id, accept: false) }
                    } label: {
                        Image(systemName: "xmark")
                            .foregroundStyle(Color.textTertiary)
                    }
                }
                .padding(Spacing.lg)
                .liquidGlass(fallback: Color.bgSecondary, in: RoundedRectangle(cornerRadius: Radius.lg))
                .overlay {
                    RoundedRectangle(cornerRadius: Radius.lg)
                        .stroke(Color.brand.opacity(0.2), lineWidth: 1)
                }
                .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
            }
        }
    }

    // MARK: - Agencies List

    private var agenciesSection: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            Text("Ajans Üyeliklerin")
                .font(.sectionHeader)
                .foregroundStyle(Color.textTertiary)
                .textCase(.uppercase)
                .tracking(0.5)

            ForEach(viewModel.agencies) { agency in
                NavigationLink {
                    AgencyDetailView(agency: agency, viewModel: viewModel)
                } label: {
                    agencyCard(agency)
                }
                .buttonStyle(.plain)
            }
        }
    }

    private func agencyCard(_ agency: Agency) -> some View {
        HStack(spacing: Spacing.md) {
            // Agency icon
            Image(systemName: "person.2.fill")
                .foregroundStyle(Color.brand)
                .font(.titleMedium)
                .frame(width: 44, height: 44)
                .background(Color.brand.opacity(0.12))
                .clipShape(RoundedRectangle(cornerRadius: Radius.sm))

            VStack(alignment: .leading, spacing: Spacing.xs) {
                Text(agency.name)
                    .font(.titleSmall)
                    .foregroundStyle(Color.textPrimary)

                HStack(spacing: Spacing.sm) {
                    // Role badge
                    let isOwner = agency.role == "owner" || agency.ownerId == appState.currentUser?.id
                    HStack(spacing: Spacing.xs) {
                        Image(systemName: isOwner ? "crown.fill" : "person.fill")
                            .font(.iconSmall)
                        Text(isOwner ? "Sahip" : "Üye")
                            .font(.caption)
                    }
                    .foregroundStyle(isOwner ? Color.warning : Color.textTertiary)
                    .padding(.horizontal, Spacing.sm)
                    .padding(.vertical, 3)
                    .background(isOwner ? Color.warning.opacity(0.15) : Color.bgTertiary)
                    .clipShape(Capsule())
                }
            }

            Spacer()

            Image(systemName: "chevron.right")
                .foregroundStyle(Color.textTertiary)
                .font(.bodySmall)
        }
        .padding(Spacing.lg)
        .liquidGlass(fallback: Color.bgSecondary, in: RoundedRectangle(cornerRadius: Radius.lg))
        .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
    }

    // MARK: - Empty & Upgrade

    private var emptyState: some View {
        VStack(spacing: Spacing.lg) {
            if canCreate {
                EmptyStateView(
                    icon: "person.2.fill",
                    title: "Ekibini kur!",
                    message: "Ajans oluştur, ekibini davet et ve birlikte yönetin",
                    actionTitle: "Hadi Başlayalım"
                ) {
                    showCreateAgency = true
                }
            } else {
                EmptyStateView(
                    icon: "person.2.fill",
                    title: "Ekibine katıl",
                    message: "Bir ajansa davet edildiğinde buradan katılabilirsin"
                )
            }
        }
    }

    private var upgradePrompt: some View {
        EmptyStateView(
            icon: "person.2.fill",
            title: "Takımını büyüt",
            message: "Ajans özelliğini açmak için planını yükselt"
        )
    }
}

// MARK: - Agency Detail View

struct AgencyDetailView: View {
    let agency: Agency
    @Bindable var viewModel: AgencyViewModel
    @Environment(AppState.self) private var appState
    @Environment(\.dismiss) private var dismiss

    @State private var activeSheet: AgencySheet?
    @State private var inviteEmail = ""
    @State private var inviteRole: AgencyRole = .member
    @State private var editName = ""
    @State private var toast: Toast?

    // Alerts
    @State private var showEditName = false
    @State private var showDeleteConfirm = false
    @State private var showDeleteCampaignConfirm = false
    @State private var campaignToDelete: BulkLinkCampaign?

    private enum AgencySheet: Identifiable {
        case invite
        case bulkLinkCreate
        case editCampaign(BulkLinkCampaign)
        var id: String {
            switch self {
            case .invite: "invite"
            case .bulkLinkCreate: "bulkCreate"
            case .editCampaign(let c): "editCampaign-\(c.id)"
            }
        }
    }

    private var isOwner: Bool {
        agency.role == "owner" || agency.ownerId == appState.currentUser?.id
    }

    private var isAdmin: Bool {
        agency.role == "admin"
    }

    var body: some View {
        detailContent
        .background(Color.bgPrimary)
        .navigationTitle(agency.name)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            if isOwner {
                ToolbarItem(placement: .topBarTrailing) {
                    Menu {
                        Button {
                            editName = agency.name
                            showEditName = true
                        } label: {
                            Label("Adı Değiştir", systemImage: "pencil")
                        }

                        Button {
                            activeSheet = .invite
                        } label: {
                            Label("Üye Davet Et", systemImage: "person.badge.plus")
                        }

                        Divider()

                        Button(role: .destructive) {
                            showDeleteConfirm = true
                        } label: {
                            Label("Ajansı Sil", systemImage: "trash")
                        }
                    } label: {
                        Image(systemName: "ellipsis.circle")
                    }
                }
            }
        }
        .toast($toast)
        .task {
            await viewModel.loadDetail(agency: agency)
            await viewModel.loadCampaigns(agencyId: agency.id)
        }
        .sheet(item: $activeSheet) { sheet in
            switch sheet {
            case .invite:
                inviteSheet
            case .bulkLinkCreate:
                BulkLinkCreateSheet(agency: agency, viewModel: viewModel, members: viewModel.members) {
                    toast = Toast(message: "Toplu linkler eklendi, ekip hazır!", type: .success)
                }
            case .editCampaign(let campaign):
                BulkLinkEditSheet(agency: agency, campaign: campaign, viewModel: viewModel) {
                    toast = Toast(message: "Kampanya güncellendi!", type: .success)
                }
            }
        }
        .alert("Kampanyayı Sil", isPresented: $showDeleteCampaignConfirm) {
            Button("Sil", role: .destructive) {
                if let campaign = campaignToDelete {
                    Task {
                        await viewModel.deleteCampaign(agencyId: agency.id, linkIds: campaign.linkIds)
                        toast = Toast(message: "Kampanya silindi", type: .success)
                    }
                }
            }
            Button("İptal", role: .cancel) {}
        } message: {
            Text("Bu kampanya tüm üyelerin profilinden kaldırılacak.")
        }
        .alert("Ajans Adını Değiştir", isPresented: $showEditName) {
            TextField("Ajans Adı", text: $editName)
            Button("Kaydet") {
                Task { await viewModel.updateAgency(id: agency.id, name: editName) }
            }
            Button("İptal", role: .cancel) {}
        }
        .alert("Ajansı Sil", isPresented: $showDeleteConfirm) {
            Button("Sil", role: .destructive) {
                Task {
                    await viewModel.deleteAgency(id: agency.id)
                    dismiss()
                }
            }
            Button("İptal", role: .cancel) {}
        } message: {
            Text("\"\(agency.name)\" ajansı kalıcı olarak silinecek. Tüm üyelikler kaldırılacak.")
        }
    }

    // MARK: - Detail Content

    private var detailContent: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                agencyHeader

                membersSection
                    .padding(.top, Spacing.xxl)

                if isOwner && !viewModel.sentInvites.isEmpty {
                    sentInvitesSection
                        .padding(.top, Spacing.xxl)
                }

                if isOwner || isAdmin {
                    bulkLinksSection
                        .padding(.top, Spacing.xxl)
                }

                if isOwner {
                    quickActionsSection
                        .padding(.top, Spacing.xxl)
                }

                if let error = viewModel.error {
                    Text(error)
                        .font(.bodySmall)
                        .foregroundStyle(Color.error)
                        .padding(.top, Spacing.md)
                }
            }
            .padding(.horizontal, Spacing.lg)
            .padding(.top, Spacing.md)
            .padding(.bottom, Spacing.xl)
        }
    }

    // MARK: - Agency Header

    private var agencyHeader: some View {
        HStack(spacing: Spacing.lg) {
            Image(systemName: "building.2")
                .foregroundStyle(Color.warning)
                .font(.titleLarge)
                .frame(width: 56, height: 56)
                .background(Color.warning.opacity(0.15))
                .clipShape(RoundedRectangle(cornerRadius: Radius.lg))

            VStack(alignment: .leading, spacing: Spacing.xs) {
                Text(agency.name)
                    .font(.titleMedium)
                    .foregroundStyle(Color.textPrimary)

                Text("\(viewModel.members.count) üye")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)
            }

            Spacer()

            if isOwner {
                HStack(spacing: Spacing.xs) {
                    Image(systemName: "crown.fill")
                        .font(.caption)
                    Text("Sahip")
                        .font(.caption)
                }
                .foregroundStyle(Color.warning)
                .padding(.horizontal, Spacing.md)
                .padding(.vertical, 5)
                .background(Color.warning.opacity(0.15))
                .clipShape(Capsule())
            }
        }
        .padding(Spacing.lg)
        .background(Color.bgSecondary)
        .clipShape(RoundedRectangle(cornerRadius: Radius.xl))
    }

    // MARK: - Members

    private var membersSection: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            HStack {
                Text("Üyeler")
                    .font(.sectionHeader)
                    .foregroundStyle(Color.textTertiary)
                    .textCase(.uppercase)
                    .tracking(0.5)

                Spacer()

                Text("\(viewModel.members.count) üye")
                    .font(.bodySmall)
                    .foregroundStyle(Color.textTertiary)
            }

            if viewModel.isLoadingDetail {
                ProgressView()
                    .frame(maxWidth: .infinity, minHeight: 60)
            } else {
                ForEach(viewModel.members) { member in
                    memberRow(member)
                }
            }

            if isOwner {
                Button {
                    activeSheet = .invite
                } label: {
                    HStack(spacing: Spacing.sm) {
                        Image(systemName: "person.badge.plus")
                        Text("Üye Davet Et")
                    }
                    .font(.bodySmall.weight(.medium))
                    .foregroundStyle(Color.brand)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, Spacing.md)
                    .background(Color.brand.opacity(0.08))
                    .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                }
            }
        }
    }

    private func memberRow(_ member: AgencyMember) -> some View {
        HStack(spacing: Spacing.md) {
            // Avatar
            Circle()
                .fill(Color.bgTertiary)
                .frame(width: 40, height: 40)
                .overlay {
                    Text(String((member.displayName ?? member.username ?? "?").prefix(1)).uppercased())
                        .font(.titleSmall)
                        .foregroundStyle(Color.textSecondary)
                }

            VStack(alignment: .leading, spacing: 2) {
                Text(member.displayName ?? member.username ?? "Üye")
                    .font(.titleSmall)
                    .foregroundStyle(Color.textPrimary)

                if let email = member.email {
                    Text(email)
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                        .lineLimit(1)
                }
            }

            Spacer()

            // Role badge
            roleBadge(member.role)

            // Actions (owner can change roles / remove)
            if isOwner && member.role != .owner {
                Menu {
                    // Role change
                    if member.role == .member {
                        Button {
                            Task { await viewModel.updateMemberRole(agencyId: agency.id, memberId: member.id, role: .admin) }
                        } label: {
                            Label("Yönetici Yap", systemImage: "shield")
                        }
                    } else if member.role == .admin {
                        Button {
                            Task { await viewModel.updateMemberRole(agencyId: agency.id, memberId: member.id, role: .member) }
                        } label: {
                            Label("Üye Yap", systemImage: "person")
                        }
                    }

                    Divider()

                    Button(role: .destructive) {
                        Task { await viewModel.removeMember(agencyId: agency.id, memberId: member.id) }
                    } label: {
                        Label("Çıkar", systemImage: "person.badge.minus")
                    }
                } label: {
                    Image(systemName: "ellipsis")
                        .foregroundStyle(Color.textTertiary)
                        .frame(width: 32, height: 32)
                        .frame(minWidth: 44, minHeight: 44)
                        .contentShape(Rectangle())
                        .accessibilityLabel("Üye seçenekleri")
                }
            }
        }
        .padding(Spacing.md)
        .background(Color.bgSecondary)
        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
    }

    private func roleBadge(_ role: AgencyRole) -> some View {
        HStack(spacing: Spacing.xs) {
            Image(systemName: role == .owner ? "crown.fill" : role == .admin ? "shield.fill" : "person.fill")
                .font(.iconSmall)
            Text(role.displayName)
                .font(.caption)
        }
        .foregroundStyle(role == .owner ? Color.warning : role == .admin ? Color.brand : Color.textTertiary)
        .padding(.horizontal, Spacing.sm)
        .padding(.vertical, 3)
        .background(role == .owner ? Color.warning.opacity(0.15) : role == .admin ? Color.brand.opacity(0.1) : Color.bgTertiary)
        .clipShape(Capsule())
    }

    // MARK: - Sent Invites

    private var sentInvitesSection: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            Text("Gönderilen Davetler")
                .font(.sectionHeader)
                .foregroundStyle(Color.textTertiary)
                .textCase(.uppercase)
                .tracking(0.5)

            ForEach(viewModel.sentInvites) { invite in
                HStack(spacing: Spacing.md) {
                    Image(systemName: "envelope")
                        .foregroundStyle(Color.textTertiary)
                        .frame(width: 32)

                    VStack(alignment: .leading, spacing: 2) {
                        Text(invite.email)
                            .font(.bodyMedium)
                            .foregroundStyle(Color.textPrimary)
                        HStack(spacing: Spacing.xs) {
                            roleBadge(invite.role)
                            if invite.isExpired {
                                Text("Süresi dolmuş")
                                    .font(.caption)
                                    .foregroundStyle(Color.error)
                            }
                        }
                    }

                    Spacer()

                    Button {
                        Task { await viewModel.cancelInvite(agencyId: agency.id, inviteId: invite.id) }
                    } label: {
                        Image(systemName: "xmark.circle")
                            .foregroundStyle(Color.error)
                    }
                }
                .padding(Spacing.md)
                .background(Color.bgSecondary)
                .clipShape(RoundedRectangle(cornerRadius: Radius.md))
            }
        }
    }

    // MARK: - Bulk Links

    private var bulkLinksSection: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            HStack {
                Text("Toplu Linkler")
                    .font(.sectionHeader)
                    .foregroundStyle(Color.textTertiary)
                    .textCase(.uppercase)
                    .tracking(0.5)

                Spacer()

                Button {
                    activeSheet = .bulkLinkCreate
                } label: {
                    HStack(spacing: Spacing.xs) {
                        Image(systemName: "plus")
                            .font(.caption)
                        Text("Ekle")
                            .font(.bodySmall.weight(.semibold))
                    }
                    .foregroundStyle(Color.brand)
                }
            }

            if viewModel.isLoadingCampaigns {
                ProgressView()
                    .frame(maxWidth: .infinity, minHeight: 60)
            } else if viewModel.campaigns.isEmpty {
                HStack(spacing: Spacing.md) {
                    Image(systemName: "link.badge.plus")
                        .foregroundStyle(Color.textTertiary)
                        .font(.iconXL)

                    VStack(alignment: .leading, spacing: 2) {
                        Text("Henüz toplu link yok")
                            .font(.titleSmall)
                            .foregroundStyle(Color.textSecondary)
                        Text("Tüm üyelerin profiline aynı anda link ekleyin")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(Spacing.lg)
                .background(Color.bgSecondary)
                .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
            } else {
                ForEach(viewModel.campaigns) { campaign in
                    campaignCard(campaign)
                }
            }
        }
    }

    private func campaignCard(_ campaign: BulkLinkCampaign) -> some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            HStack(spacing: Spacing.md) {
                // Icon
                Image(systemName: "link")
                    .foregroundStyle(Color.brand)
                    .font(.bodyLarge)
                    .frame(width: 36, height: 36)
                    .background(Color.brand.opacity(0.1))
                    .clipShape(RoundedRectangle(cornerRadius: Radius.sm))

                VStack(alignment: .leading, spacing: 2) {
                    Text(campaign.title)
                        .font(.titleSmall)
                        .foregroundStyle(Color.textPrimary)
                        .lineLimit(1)

                    Text(campaign.url)
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                        .lineLimit(1)
                }

                Spacer()

                // Status badge
                HStack(spacing: Spacing.xs) {
                    Circle()
                        .fill(campaign.isActive ? Color.success : Color.textTertiary)
                        .frame(width: 6, height: 6)
                    Text(campaign.isActive ? "Aktif" : "Pasif")
                        .font(.caption)
                        .foregroundStyle(campaign.isActive ? Color.success : Color.textTertiary)
                }
                .padding(.horizontal, Spacing.sm)
                .padding(.vertical, 3)
                .background(campaign.isActive ? Color.success.opacity(0.1) : Color.bgTertiary)
                .clipShape(Capsule())

                // Actions menu
                Menu {
                    Button {
                        activeSheet = .editCampaign(campaign)
                    } label: {
                        Label("Düzenle", systemImage: "pencil")
                    }

                    Button(role: .destructive) {
                        campaignToDelete = campaign
                        showDeleteCampaignConfirm = true
                    } label: {
                        Label("Sil", systemImage: "trash")
                    }
                } label: {
                    Image(systemName: "ellipsis")
                        .foregroundStyle(Color.textTertiary)
                        .frame(width: 28, height: 28)
                        .frame(minWidth: 44, minHeight: 44)
                        .contentShape(Rectangle())
                }
            }

            // Footer info
            HStack(spacing: Spacing.lg) {
                HStack(spacing: Spacing.xs) {
                    Image(systemName: "person.2")
                        .font(.caption)
                    Text("\(campaign.memberCount) üye")
                        .font(.caption)
                }
                .foregroundStyle(Color.textTertiary)

                if campaign.scheduledStart != nil || campaign.scheduledEnd != nil {
                    HStack(spacing: Spacing.xs) {
                        Image(systemName: "clock")
                            .font(.caption)
                        Text("Zamanlanmış")
                            .font(.caption)
                    }
                    .foregroundStyle(Color.warning)
                }
            }
        }
        .padding(Spacing.md)
        .background(Color.bgSecondary)
        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
    }

    // MARK: - Quick Actions

    private var quickActionsSection: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            Text("Hızlı İşlemler")
                .font(.sectionHeader)
                .foregroundStyle(Color.textTertiary)
                .textCase(.uppercase)
                .tracking(0.5)

            VStack(spacing: 0) {
                quickActionRow(icon: "plus.circle", title: "Yeni Ajans Oluştur", subtitle: "Ekibin için bir ajans kur") {
                    // Navigate back and create
                }

                Divider().foregroundStyle(Color.borderDefault)

                quickActionRow(icon: "arrow.clockwise", title: "Verileri Yenile", subtitle: "Ajans bilgilerini güncelle") {
                    Task { await viewModel.loadDetail(agency: agency) }
                }
            }
            .background(Color.bgSecondary)
            .clipShape(RoundedRectangle(cornerRadius: Radius.lg))
        }
    }

    private func quickActionRow(icon: String, title: String, subtitle: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: Spacing.md) {
                Image(systemName: icon)
                    .foregroundStyle(Color.textSecondary)
                    .frame(width: 36, height: 36)
                    .background(Color.bgTertiary)
                    .clipShape(Circle())

                VStack(alignment: .leading, spacing: 2) {
                    Text(title)
                        .font(.titleSmall)
                        .foregroundStyle(Color.textPrimary)
                    Text(subtitle)
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)
                }

                Spacer()
            }
            .padding(Spacing.md)
        }
        .buttonStyle(.plain)
    }

    // MARK: - Invite Sheet

    private var inviteSheet: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: Spacing.lg) {
                VStack(alignment: .leading, spacing: Spacing.sm) {
                    Text("E-posta")
                        .font(.titleSmall)
                        .foregroundStyle(Color.textPrimary)

                    TextField("ornek@email.com", text: $inviteEmail)
                        .font(.bodyMedium)
                        .textInputAutocapitalization(.never)
                        .keyboardType(.emailAddress)
                        .padding(Spacing.md)
                        .background(Color.bgTertiary.opacity(0.5))
                        .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                }

                VStack(alignment: .leading, spacing: Spacing.sm) {
                    Text("Rol")
                        .font(.titleSmall)
                        .foregroundStyle(Color.textPrimary)

                    Picker("Rol", selection: $inviteRole) {
                        Text("Üye").tag(AgencyRole.member)
                        Text("Yönetici").tag(AgencyRole.admin)
                    }
                    .pickerStyle(.segmented)
                }

                VStack(alignment: .leading, spacing: Spacing.sm) {
                    Text("Rol Açıklamaları")
                        .font(.bodySmall)
                        .foregroundStyle(Color.textTertiary)

                    HStack(alignment: .top, spacing: Spacing.sm) {
                        Image(systemName: "person.fill")
                            .font(.caption)
                            .foregroundStyle(Color.textTertiary)
                            .frame(width: 16)
                        Text("Üye: Ajans içindeki linkleri görür, kendi profilini yönetir")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }

                    HStack(alignment: .top, spacing: Spacing.sm) {
                        Image(systemName: "shield.fill")
                            .font(.caption)
                            .foregroundStyle(Color.brand)
                            .frame(width: 16)
                        Text("Yönetici: Üye yetkilerine ek olarak davet gönderebilir ve üyeleri yönetebilir")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }
                }

                Spacer()

                TiklaButton(title: "Davet Gönder", icon: "paperplane") {
                    Task {
                        await viewModel.inviteMember(agencyId: agency.id, email: inviteEmail, role: inviteRole)
                        inviteEmail = ""
                        activeSheet = nil
                    }
                }
                .disabled(inviteEmail.isEmpty || !inviteEmail.contains("@"))
            }
            .padding()
            .background(Color.bgPrimary)
            .navigationTitle("Üye Davet Et")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("İptal") { activeSheet = nil }
                        .buttonStyle(.plain)
                        .foregroundStyle(Color.textSecondary)
                }
            }
        }
        .presentationDetents([.medium])
    }
}

// MARK: - Bulk Link Create Sheet

struct BulkLinkCreateSheet: View {
    let agency: Agency
    @Bindable var viewModel: AgencyViewModel
    let members: [AgencyMember]
    let onSuccess: () -> Void

    @Environment(\.dismiss) private var dismiss
    @State private var title = ""
    @State private var url = ""
    @State private var targetAll = true
    @State private var selectedMemberIds: Set<String> = []
    @State private var isSaving = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Spacing.lg) {
                    // Title field
                    VStack(alignment: .leading, spacing: Spacing.sm) {
                        Text("Link Başlığı")
                            .font(.titleSmall)
                            .foregroundStyle(Color.textPrimary)

                        TextField("Örn: Yeni kampanya linki", text: $title)
                            .font(.bodyMedium)
                            .padding(Spacing.md)
                            .background(Color.bgTertiary.opacity(0.5))
                            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                    }

                    // URL field
                    VStack(alignment: .leading, spacing: Spacing.sm) {
                        Text("URL")
                            .font(.titleSmall)
                            .foregroundStyle(Color.textPrimary)

                        TextField("https://ornek.com", text: $url)
                            .font(.bodyMedium)
                            .textInputAutocapitalization(.never)
                            .keyboardType(.URL)
                            .autocorrectionDisabled()
                            .padding(Spacing.md)
                            .background(Color.bgTertiary.opacity(0.5))
                            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                    }

                    // Target selection
                    VStack(alignment: .leading, spacing: Spacing.md) {
                        Text("Hedef Üyeler")
                            .font(.titleSmall)
                            .foregroundStyle(Color.textPrimary)

                        // All members toggle
                        Button {
                            targetAll = true
                            selectedMemberIds.removeAll()
                        } label: {
                            HStack(spacing: Spacing.md) {
                                Image(systemName: targetAll ? "checkmark.circle.fill" : "circle")
                                    .foregroundStyle(targetAll ? Color.brand : Color.textTertiary)
                                    .font(.iconXL)
                                Text("Tüm Üyeler")
                                    .font(.bodyMedium)
                                    .foregroundStyle(Color.textPrimary)
                                Spacer()
                                Text("\(members.count) kişi")
                                    .font(.bodySmall)
                                    .foregroundStyle(Color.textTertiary)
                            }
                            .padding(Spacing.md)
                            .background(targetAll ? Color.brand.opacity(0.08) : Color.bgSecondary)
                            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                        }
                        .buttonStyle(.plain)

                        // Individual members
                        Button {
                            targetAll = false
                        } label: {
                            HStack(spacing: Spacing.md) {
                                Image(systemName: !targetAll ? "checkmark.circle.fill" : "circle")
                                    .foregroundStyle(!targetAll ? Color.brand : Color.textTertiary)
                                    .font(.iconXL)
                                Text("Seçili Üyeler")
                                    .font(.bodyMedium)
                                    .foregroundStyle(Color.textPrimary)
                                Spacer()
                            }
                            .padding(Spacing.md)
                            .background(!targetAll ? Color.brand.opacity(0.08) : Color.bgSecondary)
                            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                        }
                        .buttonStyle(.plain)

                        if !targetAll {
                            LazyVStack(spacing: 0) {
                                ForEach(members) { member in
                                    Button {
                                        if selectedMemberIds.contains(member.userId) {
                                            selectedMemberIds.remove(member.userId)
                                        } else {
                                            selectedMemberIds.insert(member.userId)
                                        }
                                    } label: {
                                        HStack(spacing: Spacing.md) {
                                            Image(systemName: selectedMemberIds.contains(member.userId) ? "checkmark.square.fill" : "square")
                                                .foregroundStyle(selectedMemberIds.contains(member.userId) ? Color.brand : Color.textTertiary)

                                            Text(member.displayName ?? member.username ?? member.email ?? "Üye")
                                                .font(.bodyMedium)
                                                .foregroundStyle(Color.textPrimary)

                                            Spacer()
                                        }
                                        .padding(.vertical, Spacing.sm)
                                        .padding(.horizontal, Spacing.md)
                                    }
                                    .buttonStyle(.plain)

                                    if member.id != members.last?.id {
                                        Divider().foregroundStyle(Color.borderDefault)
                                    }
                                }
                            }
                            .padding(.vertical, Spacing.sm)
                            .background(Color.bgSecondary)
                            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                        }
                    }

                    // Info
                    HStack(alignment: .top, spacing: Spacing.sm) {
                        Image(systemName: "info.circle")
                            .foregroundStyle(Color.textTertiary)
                            .font(.bodySmall)
                        Text("Link, seçilen üyelerin profillerinin en üstüne sabitlenecek.")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }
                }
                .padding()
            }
            .safeAreaInset(edge: .bottom) {
                VStack {
                    TiklaButton(
                        title: isSaving ? "Ekleniyor..." : "Tümüne Ekle",
                        icon: "link.badge.plus"
                    ) {
                        guard !isSaving else { return }
                        isSaving = true
                        Task {
                            let memberIds = targetAll ? nil : Array(selectedMemberIds)
                            let success = await viewModel.createBulkLink(
                                agencyId: agency.id,
                                title: title,
                                url: ensureProtocol(url),
                                memberIds: memberIds
                            )
                            isSaving = false
                            if success {
                                onSuccess()
                                dismiss()
                            }
                        }
                    }
                    .disabled(title.isEmpty || url.isEmpty || isSaving || (!targetAll && selectedMemberIds.isEmpty))
                }
                .padding()
                .background(Color.bgPrimary)
            }
            .background(Color.bgPrimary)
            .navigationTitle("Toplu Link Ekle")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("İptal") { dismiss() }
                        .buttonStyle(.plain)
                        .foregroundStyle(Color.textSecondary)
                }
            }
        }
    }

    private func ensureProtocol(_ urlString: String) -> String {
        let trimmed = urlString.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.hasPrefix("http://") || trimmed.hasPrefix("https://") {
            return trimmed
        }
        return "https://\(trimmed)"
    }
}

// MARK: - Bulk Link Edit Sheet

struct BulkLinkEditSheet: View {
    let agency: Agency
    let campaign: BulkLinkCampaign
    @Bindable var viewModel: AgencyViewModel
    let onSuccess: () -> Void

    @Environment(\.dismiss) private var dismiss
    @State private var title: String
    @State private var url: String
    @State private var isActive: Bool
    @State private var hasSchedule: Bool
    @State private var scheduledStart: Date
    @State private var scheduledEnd: Date
    @State private var isSaving = false

    init(agency: Agency, campaign: BulkLinkCampaign, viewModel: AgencyViewModel, onSuccess: @escaping () -> Void) {
        self.agency = agency
        self.campaign = campaign
        self.viewModel = viewModel
        self.onSuccess = onSuccess
        _title = State(initialValue: campaign.title)
        _url = State(initialValue: campaign.url)
        _isActive = State(initialValue: campaign.isActive)
        _hasSchedule = State(initialValue: campaign.scheduledStart != nil || campaign.scheduledEnd != nil)
        _scheduledStart = State(initialValue: campaign.scheduledStart ?? Date())
        _scheduledEnd = State(initialValue: campaign.scheduledEnd ?? Date().addingTimeInterval(7 * 24 * 3600))
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Spacing.lg) {
                    // Title
                    VStack(alignment: .leading, spacing: Spacing.sm) {
                        Text("Link Başlığı")
                            .font(.titleSmall)
                            .foregroundStyle(Color.textPrimary)

                        TextField("Başlık", text: $title)
                            .font(.bodyMedium)
                            .padding(Spacing.md)
                            .background(Color.bgTertiary.opacity(0.5))
                            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                    }

                    // URL
                    VStack(alignment: .leading, spacing: Spacing.sm) {
                        Text("URL")
                            .font(.titleSmall)
                            .foregroundStyle(Color.textPrimary)

                        TextField("https://ornek.com", text: $url)
                            .font(.bodyMedium)
                            .textInputAutocapitalization(.never)
                            .keyboardType(.URL)
                            .autocorrectionDisabled()
                            .padding(Spacing.md)
                            .background(Color.bgTertiary.opacity(0.5))
                            .clipShape(RoundedRectangle(cornerRadius: Radius.md))
                    }

                    // Active toggle
                    Toggle(isOn: $isActive) {
                        HStack(spacing: Spacing.sm) {
                            Image(systemName: isActive ? "eye" : "eye.slash")
                                .foregroundStyle(isActive ? Color.success : Color.textTertiary)
                            Text("Aktif")
                                .font(.titleSmall)
                                .foregroundStyle(Color.textPrimary)
                        }
                    }
                    .tint(Color.brand)
                    .padding(Spacing.md)
                    .background(Color.bgSecondary)
                    .clipShape(RoundedRectangle(cornerRadius: Radius.md))

                    // Schedule toggle
                    VStack(alignment: .leading, spacing: Spacing.md) {
                        Toggle(isOn: $hasSchedule) {
                            HStack(spacing: Spacing.sm) {
                                Image(systemName: "clock")
                                    .foregroundStyle(hasSchedule ? Color.warning : Color.textTertiary)
                                Text("Zamanlama")
                                    .font(.titleSmall)
                                    .foregroundStyle(Color.textPrimary)
                            }
                        }
                        .tint(Color.brand)

                        if hasSchedule {
                            VStack(alignment: .leading, spacing: Spacing.md) {
                                DatePicker("Başlangıç", selection: $scheduledStart, displayedComponents: [.date, .hourAndMinute])
                                    .font(.bodyMedium)
                                    .foregroundStyle(Color.textPrimary)

                                DatePicker("Bitiş", selection: $scheduledEnd, displayedComponents: [.date, .hourAndMinute])
                                    .font(.bodyMedium)
                                    .foregroundStyle(Color.textPrimary)
                            }
                        }
                    }
                    .padding(Spacing.md)
                    .background(Color.bgSecondary)
                    .clipShape(RoundedRectangle(cornerRadius: Radius.md))

                    // Info
                    HStack(alignment: .top, spacing: Spacing.sm) {
                        Image(systemName: "info.circle")
                            .foregroundStyle(Color.textTertiary)
                            .font(.bodySmall)
                        Text("\(campaign.memberCount) üyenin profilindeki link güncellenecek.")
                            .font(.bodySmall)
                            .foregroundStyle(Color.textTertiary)
                    }
                }
                .padding()
            }
            .safeAreaInset(edge: .bottom) {
                VStack {
                    TiklaButton(
                        title: isSaving ? "Kaydediliyor..." : "Kaydet",
                        icon: "checkmark"
                    ) {
                        guard !isSaving else { return }
                        isSaving = true
                        Task {
                            let success = await viewModel.updateCampaign(
                                agencyId: agency.id,
                                linkIds: campaign.linkIds,
                                title: title,
                                url: url,
                                isActive: isActive,
                                scheduledStart: hasSchedule ? scheduledStart : nil,
                                scheduledEnd: hasSchedule ? scheduledEnd : nil
                            )
                            isSaving = false
                            if success {
                                onSuccess()
                                dismiss()
                            }
                        }
                    }
                    .disabled(title.isEmpty || url.isEmpty || isSaving)
                }
                .padding()
                .background(Color.bgPrimary)
            }
            .background(Color.bgPrimary)
            .navigationTitle("Kampanyayı Düzenle")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("İptal") { dismiss() }
                        .buttonStyle(.plain)
                        .foregroundStyle(Color.textSecondary)
                }
            }
        }
    }
}
