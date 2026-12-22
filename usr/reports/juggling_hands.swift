import AVFoundation
import Foundation
import Vision

private struct Sample: Codable {
    let time: Double
    let left: [Double]?
    let right: [Double]?
}

private struct Report: Codable {
    let source: String
    let aspect: Double
    let samples: [Sample]
}

private struct Subject {
    typealias Joint = VNHumanBodyPoseObservation.JointName
    let joints: [Joint: VNRecognizedPoint]
    let center: CGPoint
    let scale: Double

    init?(_ observation: VNHumanBodyPoseObservation, aspect: Double) {
        guard let joints = try? observation.recognizedPoints(.all),
              let neck = joints[.neck], neck.confidence >= 0.30,
              let hips = joints[.root], hips.confidence >= 0.22 else { return nil }
        self.joints = joints
        center = CGPoint(x: (neck.x + hips.x) / 2, y: (neck.y + hips.y) / 2)
        scale = distance(neck.location, hips.location, aspect)
    }
}

private func distance(_ left: CGPoint, _ right: CGPoint, _ aspect: Double) -> Double {
    hypot((left.x - right.x) * aspect, left.y - right.y)
}

private func orientation(_ transform: CGAffineTransform) -> CGImagePropertyOrientation {
    let rotated = abs(transform.b) > abs(transform.a)
    let mirrored = transform.a * transform.d - transform.b * transform.c < 0
    if rotated {
        if transform.b > 0 { return mirrored ? .leftMirrored : .right }
        return mirrored ? .rightMirrored : .left
    }
    if transform.a < 0 { return mirrored ? .upMirrored : .down }
    return mirrored ? .downMirrored : .up
}

private final class HandTracker {
    let aspect: Double
    let body = VNDetectHumanBodyPoseRequest()
    let hands = VNDetectHumanHandPoseRequest()
    var anchor: CGPoint?
    var scale: Double?
    var lastSeen = -Double.infinity

    init(aspect: Double) {
        self.aspect = aspect
        hands.maximumHandCount = 4
    }

    func sample(_ pixelBuffer: CVPixelBuffer, orientation: CGImagePropertyOrientation, at time: Double) throws -> Sample? {
        try VNImageRequestHandler(cvPixelBuffer: pixelBuffer, orientation: orientation).perform([body, hands])
        let people = (body.results ?? []).compactMap { Subject($0, aspect: aspect) }
        let subject: Subject?
        if let anchor, let scale {
            let recovering = time - lastSeen > 0.35
            let radius = recovering ? max(0.20, scale * 1.55) : max(0.09, scale * 0.85)
            subject = people.filter {
                distance($0.center, anchor, aspect) < radius && $0.scale >= scale * 0.56
            }.min { distance($0.center, anchor, aspect) < distance($1.center, anchor, aspect) }
        } else {
            subject = people.max { $0.scale < $1.scale }
        }
        guard let subject else { return nil }
        anchor = subject.center
        scale = scale.map { $0 * 0.85 + subject.scale * 0.15 } ?? subject.scale
        lastSeen = time
        let visibleHands = (hands.results ?? []).compactMap { observation -> (wrist: CGPoint, palm: CGPoint)? in
            guard let wrist = try? observation.recognizedPoint(.wrist), wrist.confidence >= 0.28,
                  let knuckle = try? observation.recognizedPoint(.middleMCP), knuckle.confidence >= 0.28 else { return nil }
            return (wrist.location, CGPoint(x: (wrist.x + knuckle.x) / 2, y: (wrist.y + knuckle.y) / 2))
        }
        var matched = Set<Int>()

        func wristPosition(_ joint: Subject.Joint) -> [Double]? {
            guard let wrist = subject.joints[joint], wrist.confidence >= 0.35 else { return nil }
            let closest = visibleHands.indices.filter { !matched.contains($0) }.min {
                distance(visibleHands[$0].wrist, wrist.location, aspect) < distance(visibleHands[$1].wrist, wrist.location, aspect)
            }
            if let closest, distance(visibleHands[closest].wrist, wrist.location, aspect) < min(0.06, subject.scale * 0.47) {
                matched.insert(closest)
                let point = visibleHands[closest].palm
                return [point.x, 1 - point.y]
            }
            return [wrist.x, 1 - wrist.y]
        }

        let left = wristPosition(.leftWrist)
        let right = wristPosition(.rightWrist)
        guard left != nil || right != nil else { return nil }
        return Sample(time: time, left: left, right: right)
    }
}

private struct ReportError: LocalizedError {
    let errorDescription: String?
    init(_ message: String) { errorDescription = message }
}

@main
struct JugglingHands {
    static func main() async {
        do {
            let arguments = Array(CommandLine.arguments.dropFirst())
            guard (1...2).contains(arguments.count),
                  let end = Double(arguments.count == 2 ? arguments[1] : "180"),
                  end > 0, end <= 180 else {
                throw ReportError("Usage: juggling-hands VIDEO [END_SECONDS_UP_TO_180]")
            }
            let file = URL(fileURLWithPath: arguments[0])
            let asset = AVURLAsset(url: file)
            guard let video = try await asset.loadTracks(withMediaType: .video).first else {
                throw ReportError("The file has no video track.")
            }
            let transform = try await video.load(.preferredTransform)
            let size = CGRect(origin: .zero, size: try await video.load(.naturalSize)).applying(transform).size
            let aspect = size.width / size.height
            let reader = try AVAssetReader(asset: asset)
            reader.timeRange = CMTimeRange(start: .zero, duration: CMTime(seconds: end, preferredTimescale: 600))
            let output = AVAssetReaderTrackOutput(track: video, outputSettings: [
                kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA
            ])
            output.alwaysCopiesSampleData = false
            guard reader.canAdd(output) else { throw ReportError("The video cannot be read on this Mac.") }
            reader.add(output)
            guard reader.startReading() else { throw reader.error ?? ReportError("Could not start reading the video.") }
            let tracker = HandTracker(aspect: aspect)
            var samples: [Sample] = []
            var nextTime = 0.0
            while let frame = output.copyNextSampleBuffer() {
                let time = CMSampleBufferGetPresentationTimeStamp(frame).seconds
                guard time + 0.001 >= nextTime, let pixels = CMSampleBufferGetImageBuffer(frame) else { continue }
                nextTime += 1.0 / 12.0
                if nextTime < time { nextTime = time + 1.0 / 12.0 }
                if let sample = try autoreleasepool(invoking: { try tracker.sample(pixels, orientation: orientation(transform), at: time) }) {
                    samples.append(sample)
                }
            }
            if reader.status == .failed { throw reader.error ?? ReportError("Video decoding failed.") }
            guard samples.count >= 2 else { throw ReportError("Could not follow the main performer's hands.") }
            let report = Report(source: file.lastPathComponent, aspect: aspect, samples: samples)
            FileHandle.standardOutput.write(try JSONEncoder().encode(report))
            FileHandle.standardOutput.write(Data([10]))
        } catch {
            FileHandle.standardError.write(Data("\(error.localizedDescription)\n".utf8))
            exit(1)
        }
    }
}
