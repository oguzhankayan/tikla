import Foundation
import ClerkKit

/// Central API client for all tikla.to backend calls.
/// Handles Clerk token injection and automatic 401 retry.
actor APIClient {
    static let shared = APIClient()

    private let session: URLSession
    private let decoder: JSONDecoder
    private let encoder: JSONEncoder

    // Cached date formatters (expensive to create)
    private static let isoFractional: ISO8601DateFormatter = {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        return f
    }()
    private static let isoBasic: ISO8601DateFormatter = {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime]
        return f
    }()

    private init() {
        let config = URLSessionConfiguration.default
        config.timeoutIntervalForRequest = 30
        config.timeoutIntervalForResource = 60
        config.waitsForConnectivity = true
        self.session = URLSession(configuration: config)

        self.decoder = JSONDecoder()
        decoder.keyDecodingStrategy = .convertFromSnakeCase
        decoder.dateDecodingStrategy = .custom { decoder in
            let container = try decoder.singleValueContainer()
            let dateStr = try container.decode(String.self)

            if let date = Self.isoFractional.date(from: dateStr) { return date }
            if let date = Self.isoBasic.date(from: dateStr) { return date }

            throw DecodingError.dataCorruptedError(in: container, debugDescription: "Invalid date: \(dateStr)")
        }

        self.encoder = JSONEncoder()
        // Backend (Next.js) expects camelCase keys — do NOT convert to snake_case.
        encoder.dateEncodingStrategy = .iso8601
    }

    // MARK: - Public API

    func get<T: Decodable>(_ endpoint: APIEndpoint, query: [String: String]? = nil) async throws -> T {
        let request = try await buildRequest(endpoint: endpoint, method: "GET", query: query)
        return try await perform(request)
    }

    func post<T: Decodable>(_ endpoint: APIEndpoint, body: some Encodable) async throws -> T {
        let request = try await buildRequest(endpoint: endpoint, method: "POST", body: body)
        return try await perform(request)
    }

    func post(_ endpoint: APIEndpoint, body: some Encodable) async throws {
        let request = try await buildRequest(endpoint: endpoint, method: "POST", body: body)
        try await performVoid(request)
    }

    func patch<T: Decodable>(_ endpoint: APIEndpoint, body: some Encodable) async throws -> T {
        let request = try await buildRequest(endpoint: endpoint, method: "PATCH", body: body)
        return try await perform(request)
    }

    func put<T: Decodable>(_ endpoint: APIEndpoint, body: some Encodable) async throws -> T {
        let request = try await buildRequest(endpoint: endpoint, method: "PUT", body: body)
        return try await perform(request)
    }

    func put(_ endpoint: APIEndpoint, body: some Encodable) async throws {
        let request = try await buildRequest(endpoint: endpoint, method: "PUT", body: body)
        try await performVoid(request)
    }

    func delete(_ endpoint: APIEndpoint, body: (some Encodable)? = Optional<EmptyBody>.none) async throws {
        let request = try await buildRequest(endpoint: endpoint, method: "DELETE", body: body)
        try await performVoid(request)
    }

    func delete<T: Decodable>(_ endpoint: APIEndpoint, body: some Encodable) async throws -> T {
        let request = try await buildRequest(endpoint: endpoint, method: "DELETE", body: body)
        return try await perform(request)
    }

    /// POST with raw JSON data (for dynamic dictionaries like link metadata)
    func postRaw<T: Decodable>(_ endpoint: APIEndpoint, data: Data) async throws -> T {
        var request = try await buildRequest(endpoint: endpoint, method: "POST")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = data
        return try await perform(request)
    }

    /// PATCH with raw JSON data
    func patchRaw<T: Decodable>(_ endpoint: APIEndpoint, data: Data) async throws -> T {
        var request = try await buildRequest(endpoint: endpoint, method: "PATCH")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = data
        return try await perform(request)
    }

    /// Upload file data (avatar, thumbnail, etc.)
    func upload(data: Data, filename: String, type: String, mimeType: String) async throws -> UploadResponse {
        var request = try await buildRequest(endpoint: .upload, method: "POST")

        let boundary = UUID().uuidString
        request.setValue("multipart/form-data; boundary=\(boundary)", forHTTPHeaderField: "Content-Type")

        var body = Data()
        // File field
        body.appendString("--\(boundary)\r\n")
        body.appendString("Content-Disposition: form-data; name=\"file\"; filename=\"\(filename)\"\r\n")
        body.appendString("Content-Type: \(mimeType)\r\n\r\n")
        body.append(data)
        body.appendString("\r\n")
        // Type field
        body.appendString("--\(boundary)\r\n")
        body.appendString("Content-Disposition: form-data; name=\"type\"\r\n\r\n")
        body.appendString("\(type)\r\n")
        body.appendString("--\(boundary)--\r\n")

        request.httpBody = body
        return try await perform(request)
    }

    // MARK: - Private

    private func buildRequest(
        endpoint: APIEndpoint,
        method: String,
        query: [String: String]? = nil,
        body: (some Encodable)? = Optional<EmptyBody>.none
    ) async throws -> URLRequest {
        var url = endpoint.url

        if let query, !query.isEmpty {
            guard var components = URLComponents(url: url, resolvingAgainstBaseURL: false) else {
                throw APIError.unknown
            }
            components.queryItems = query.map { URLQueryItem(name: $0.key, value: $0.value) }
            guard let queryURL = components.url else {
                throw APIError.unknown
            }
            url = queryURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = method

        // Inject Clerk bearer token
        if let token = try? await Clerk.shared.session?.getToken() {
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }

        request.setValue("application/json", forHTTPHeaderField: "Accept")

        if let body {
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            request.httpBody = try encoder.encode(body)
        }

        return request
    }

    private func perform<T: Decodable>(_ request: URLRequest, isRetry: Bool = false) async throws -> T {
        let (data, response) = try await executeRequest(request)

        guard let http = response as? HTTPURLResponse else {
            throw APIError.unknown
        }

        // Handle 401 with one retry after token refresh
        if http.statusCode == 401, !isRetry {
            try? await Clerk.shared.session?.getToken(.init(skipCache: true))
            var retryRequest = request
            if let token = try? await Clerk.shared.session?.getToken() {
                retryRequest.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
            }
            return try await perform(retryRequest, isRetry: true)
        }

        try validateResponse(http, data: data)
        return try decoder.decode(T.self, from: data)
    }

    private func performVoid(_ request: URLRequest, isRetry: Bool = false) async throws {
        let (data, response) = try await executeRequest(request)

        guard let http = response as? HTTPURLResponse else {
            throw APIError.unknown
        }

        if http.statusCode == 401, !isRetry {
            try? await Clerk.shared.session?.getToken(.init(skipCache: true))
            var retryRequest = request
            if let token = try? await Clerk.shared.session?.getToken() {
                retryRequest.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
            }
            try await performVoid(retryRequest, isRetry: true)
            return
        }

        try validateResponse(http, data: data)
    }

    private func executeRequest(_ request: URLRequest) async throws -> (Data, URLResponse) {
        do {
            return try await session.data(for: request)
        } catch {
            throw APIError.networkError(error)
        }
    }

    private func validateResponse(_ response: HTTPURLResponse, data: Data) throws {
        switch response.statusCode {
        case 200...299:
            return
        case 401:
            throw APIError.unauthorized
        case 403:
            throw APIError.forbidden
        case 404:
            throw APIError.notFound
        default:
            var message: String?
            do {
                message = try decoder.decode(ErrorResponse.self, from: data).error
            } catch {
                #if DEBUG
                print("[APIClient] Failed to decode error response (status \(response.statusCode)): \(error)")
                #endif
            }
            throw APIError.serverError(statusCode: response.statusCode, message: message)
        }
    }
}

// MARK: - Helper Types

struct EmptyBody: Encodable {}

struct UploadResponse: Codable {
    let url: String
}

private struct ErrorResponse: Codable {
    let error: String?
}

private extension Data {
    mutating func appendString(_ string: String) {
        if let data = string.data(using: .utf8) {
            append(data)
        }
    }
}
