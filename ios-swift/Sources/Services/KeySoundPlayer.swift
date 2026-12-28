import AVFoundation
import AudioToolbox
import Foundation
import UIKit

@MainActor
final class KeySoundPlayer {
    static let shared = KeySoundPlayer()

    private let poolSize = 6
    private var normalPlayers: [AVAudioPlayer] = []
    private var heavyPlayers: [AVAudioPlayer] = []
    private var normalIndex = 0
    private var heavyIndex = 0
    private var sessionNeedsReactivation = true
    private var isPrepared = false

    private let normalWavData: Data
    private let heavyWavData: Data

    private init() {
        self.normalWavData = Self.makeClickWavData(
            duration: 0.018,
            startFreq: 1350,
            endFreq: 460,
            amplitude: 0.35
        )
        self.heavyWavData = Self.makeClickWavData(
            duration: 0.022,
            startFreq: 980,
            endFreq: 320,
            amplitude: 0.40
        )
        registerNotifications()
        prepare()
    }

    private func registerNotifications() {
        let center = NotificationCenter.default

        center.addObserver(
            forName: AVAudioSession.interruptionNotification,
            object: AVAudioSession.sharedInstance(),
            queue: .main
        ) { [weak self] notification in
            let typeValue = notification.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt
            let type = typeValue.flatMap(AVAudioSession.InterruptionType.init)
            Task { @MainActor [weak self] in
                guard let self = self else { return }
                self.sessionNeedsReactivation = true
                if type == .ended {
                    self.prepare()
                }
            }
        }

        center.addObserver(
            forName: AVAudioSession.routeChangeNotification,
            object: AVAudioSession.sharedInstance(),
            queue: .main
        ) { [weak self] _ in
            Task { @MainActor [weak self] in
                guard let self = self else { return }
                self.sessionNeedsReactivation = true
                self.prepare()
            }
        }

        center.addObserver(
            forName: AVAudioSession.mediaServicesWereResetNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            Task { @MainActor [weak self] in
                guard let self = self else { return }
                self.sessionNeedsReactivation = true
                self.rebuildPools()
                self.prepare()
            }
        }

        center.addObserver(
            forName: UIApplication.didBecomeActiveNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            Task { @MainActor [weak self] in
                guard let self = self else { return }
                self.sessionNeedsReactivation = true
                self.prepare()
            }
        }
    }

    func prepare() {
        activateSessionIfNeeded()
        if !isPrepared || normalPlayers.isEmpty || heavyPlayers.isEmpty {
            rebuildPools()
        }
        for player in normalPlayers {
            player.prepareToPlay()
        }
        for player in heavyPlayers {
            player.prepareToPlay()
        }
        isPrepared = true
    }

    private func activateSessionIfNeeded() {
        guard sessionNeedsReactivation else { return }
        let session = AVAudioSession.sharedInstance()
        do {
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try session.setActive(true)
            sessionNeedsReactivation = false
        } catch {
            sessionNeedsReactivation = true
        }
    }

    private func rebuildPools() {
        normalPlayers = (0..<poolSize).compactMap { _ in
            makePlayer(data: normalWavData, volume: 0.42)
        }
        heavyPlayers = (0..<poolSize).compactMap { _ in
            makePlayer(data: heavyWavData, volume: 0.50)
        }
        normalIndex = 0
        heavyIndex = 0
    }

    private func makePlayer(data: Data, volume: Float) -> AVAudioPlayer? {
        guard let player = try? AVAudioPlayer(data: data, fileTypeHint: AVFileType.wav.rawValue) else {
            return nil
        }
        player.volume = volume
        player.numberOfLoops = 0
        player.prepareToPlay()
        return player
    }

    func play(heavy: Bool = false) {
        if sessionNeedsReactivation || !isPrepared {
            prepare()
        }

        let played: Bool
        if heavy {
            played = triggerNext(in: &heavyPlayers, index: &heavyIndex)
        } else {
            played = triggerNext(in: &normalPlayers, index: &normalIndex)
        }

        if !played {
            sessionNeedsReactivation = true
            rebuildPools()
            prepare()
            let retried = heavy
                ? triggerNext(in: &heavyPlayers, index: &heavyIndex)
                : triggerNext(in: &normalPlayers, index: &normalIndex)
            if !retried {
                AudioServicesPlaySystemSound(1104)
            }
        }
    }

    private func triggerNext(in pool: inout [AVAudioPlayer], index: inout Int) -> Bool {
        guard !pool.isEmpty else { return false }
        let player = pool[index % pool.count]
        index = (index + 1) % pool.count
        if player.isPlaying {
            player.stop()
        }
        player.currentTime = 0
        return player.play()
    }

    private static func makeClickWavData(
        duration: Double,
        startFreq: Double,
        endFreq: Double,
        amplitude: Double
    ) -> Data {
        let sampleRate: UInt32 = 44100
        let channels: UInt16 = 1
        let bitsPerSample: UInt16 = 16
        let frameCount = max(1, Int(Double(sampleRate) * duration))
        let bytesPerSample = Int(bitsPerSample / 8)
        let dataSize = UInt32(frameCount * Int(channels) * bytesPerSample)
        let byteRate = sampleRate * UInt32(channels) * UInt32(bytesPerSample)
        let blockAlign = channels * UInt16(bytesPerSample)

        var data = Data(capacity: 44 + Int(dataSize))
        data.append(contentsOf: "RIFF".utf8)
        appendLE(&data, UInt32(36) + dataSize)
        data.append(contentsOf: "WAVE".utf8)

        data.append(contentsOf: "fmt ".utf8)
        appendLE(&data, UInt32(16))
        appendLE(&data, UInt16(1)) // PCM
        appendLE(&data, channels)
        appendLE(&data, sampleRate)
        appendLE(&data, byteRate)
        appendLE(&data, blockAlign)
        appendLE(&data, bitsPerSample)

        data.append(contentsOf: "data".utf8)
        appendLE(&data, dataSize)

        var phase = 0.0
        let attackFrames = Double(sampleRate) * 0.0012
        let denom = Double(max(1, frameCount - 1))

        for i in 0..<frameCount {
            let progress = Double(i) / denom
            let freq = startFreq + (endFreq - startFreq) * progress
            phase += 2.0 * .pi * freq / Double(sampleRate)
            let attack = min(1.0, Double(i) / max(1.0, attackFrames))
            let decay = exp(-progress * 5.2)
            let sample = max(-1.0, min(1.0, sin(phase) * attack * decay * amplitude))
            let pcm = Int16((sample * 32767.0).rounded())
            appendLE(&data, pcm)
        }

        return data
    }

    private static func appendLE<T: FixedWidthInteger>(_ data: inout Data, _ value: T) {
        var le = value.littleEndian
        withUnsafeBytes(of: &le) { data.append(contentsOf: $0) }
    }
}
