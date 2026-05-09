import Foundation

enum APIError: LocalizedError, @unchecked Sendable {
    case unauthorized
    case forbidden
    case notFound
    case serverError(statusCode: Int, message: String?)
    case networkError(Error)
    case decodingError(Error)
    case noData
    case unknown

    var errorDescription: String? {
        switch self {
        case .unauthorized:
            "Oturum süreniz doldu. Lütfen tekrar giriş yapın."
        case .forbidden:
            "Bu işlem için yetkiniz yok."
        case .notFound:
            "İstediğiniz kaynak bulunamadı."
        case .serverError(_, let message):
            message ?? "Sunucu hatası oluştu. Lütfen tekrar deneyin."
        case .networkError:
            "İnternet bağlantınızı kontrol edin."
        case .decodingError:
            "Beklenmeyen bir veri formatı alındı."
        case .noData:
            "Sunucudan veri alınamadı."
        case .unknown:
            "Bilinmeyen bir hata oluştu."
        }
    }
}
