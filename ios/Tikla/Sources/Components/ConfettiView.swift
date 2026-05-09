import SwiftUI

/// Lightweight Canvas-based confetti burst.
/// Triggers once when `isActive` becomes true, then auto-resets.
struct ConfettiView: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Binding var isActive: Bool
    @State private var particles: [Particle] = []
    @State private var startTime: Date?

    private let colors: [Color] = [.brand, .brand400, .success, .warning, Color.white.opacity(0.8)]
    private let particleCount = 40
    private let duration: TimeInterval = 1.8

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 60.0, paused: !isActive && particles.isEmpty)) { timeline in
            Canvas { context, size in
                let elapsed = startTime.map { timeline.date.timeIntervalSince($0) } ?? 0

                for particle in particles {
                    let progress = elapsed / duration
                    guard progress <= 1.0 else { continue }

                    let gravity: CGFloat = 600
                    let x = size.width / 2 + particle.velocityX * CGFloat(elapsed)
                    let y = size.height / 2 + particle.velocityY * CGFloat(elapsed) + 0.5 * gravity * CGFloat(elapsed * elapsed)
                    let opacity = max(0, 1.0 - progress * 1.2)
                    let rotation = Angle.degrees(particle.spin * elapsed * 360)
                    let scale = max(0.3, 1.0 - progress * 0.5)

                    context.opacity = opacity
                    context.translateBy(x: x, y: y)
                    context.rotate(by: rotation)
                    context.scaleBy(x: scale, y: scale)

                    let rect = CGRect(x: -particle.size / 2, y: -particle.size / 2, width: particle.size, height: particle.size)

                    if particle.isCircle {
                        context.fill(Circle().path(in: rect), with: .color(particle.color))
                    } else {
                        context.fill(
                            RoundedRectangle(cornerRadius: 1).path(in: CGRect(x: -particle.size / 2, y: -particle.size / 4, width: particle.size, height: particle.size / 2)),
                            with: .color(particle.color)
                        )
                    }

                    // Reset transform
                    context.scaleBy(x: 1 / scale, y: 1 / scale)
                    context.rotate(by: -rotation)
                    context.translateBy(x: -x, y: -y)
                }
            }
            .onChange(of: timeline.date) { _, _ in
                if let start = startTime, timeline.date.timeIntervalSince(start) > duration {
                    particles = []
                    startTime = nil
                    isActive = false
                }
            }
        }
        .allowsHitTesting(false)
        .onChange(of: isActive) { _, newValue in
            if newValue {
                if reduceMotion {
                    // Skip particle animation; just reset the flag
                    isActive = false
                } else {
                    spawn()
                }
            }
        }
    }

    private func spawn() {
        startTime = .now
        particles = (0..<particleCount).map { _ in
            let angle = Double.random(in: -Double.pi * 0.8 ... -Double.pi * 0.2)
            let speed = CGFloat.random(in: 200...500)
            return Particle(
                velocityX: cos(angle) * speed * CGFloat.random(in: 0.6...1.4),
                velocityY: sin(angle) * speed,
                color: colors.randomElement() ?? .brand,
                size: CGFloat.random(in: 4...8),
                spin: Double.random(in: 0.5...2.5) * (Bool.random() ? 1 : -1),
                isCircle: Bool.random()
            )
        }
    }

    private struct Particle {
        let velocityX: CGFloat
        let velocityY: CGFloat
        let color: Color
        let size: CGFloat
        let spin: Double
        let isCircle: Bool
    }
}
