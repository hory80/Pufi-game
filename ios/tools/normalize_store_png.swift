import AppKit
import CoreText
import ImageIO

// Input is always the original simulator frame. Never normalise a previous export.
let root = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
let fm = FileManager.default
let captionURL = root.appendingPathComponent("captions.json")
let fontURL = root.appendingPathComponent("Baloo.ttf")
let designDate =
  try [captionURL, fontURL].compactMap {
    try $0.resourceValues(forKeys: [.contentModificationDateKey]).contentModificationDate
  }.max() ?? .distantPast
let captions = try JSONDecoder().decode([String: [String]].self, from: Data(contentsOf: captionURL))
let newGallery = captions.values.first?.count == 8
let order = newGallery ? Array(1...8) : [1, 3, 4, 5, 6, 7, 8, 9, 2]
precondition(captions.values.allSatisfy { $0.count == order.count })
let colors = newGallery ? [
  (0x1354BF, 0x32BFDF), (0x8D384F, 0xFFA644), (0x1A4180, 0x528FCA),
  (0x046663, 0x5AD195), (0x4A2F90, 0xA28BE8), (0x854319, 0xFFBE48),
  (0x006774, 0x39C5D2), (0x283C82, 0x6D97E6),
] : [
  (0x1354BF, 0x32BFDF), (0x572B99, 0x4994DF), (0x046663, 0x5AD195),
  (0x1449A3, 0x27B4E1), (0x4A2F90, 0xA28BE8), (0x854319, 0xFFBE48),
  (0x0C598D, 0x31BFBE), (0xAD3151, 0xFFB83D), (0x283C82, 0x6D97E6),
]
let colorSpace = CGColorSpace(name: CGColorSpace.sRGB)!
let face = CGFont(CGDataProvider(url: fontURL as CFURL)!)!
func color(_ n: Int, _ alpha: CGFloat = 1) -> CGColor {
  CGColor(
    srgbRed: CGFloat(n >> 16) / 255, green: CGFloat(n >> 8 & 255) / 255,
    blue: CGFloat(n & 255) / 255, alpha: alpha)
}
func read(_ url: URL) -> CGImage {
  guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
    let image = CGImageSourceCreateImageAtIndex(src, 0, nil)
  else { fatalError(url.path) }
  return image
}
func canvas(_ w: Int, _ h: Int) -> CGContext {
  let ctx = CGContext(
    data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
    space: colorSpace, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
  ctx.interpolationQuality = .high
  return ctx
}
func save(_ ctx: CGContext, to url: URL) throws {
  try fm.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
  let encoded = NSMutableData()
  let dest = CGImageDestinationCreateWithData(encoded, "public.png" as CFString, 1, nil)!
  CGImageDestinationAddImage(dest, ctx.makeImage()!, nil)
  precondition(CGImageDestinationFinalize(dest))
  let check = CGImageSourceCreateWithData(encoded, nil)!
  let p = CGImageSourceCopyPropertiesAtIndex(check, 0, nil)! as NSDictionary
  precondition((p[kCGImagePropertyHasAlpha] as? Bool) != true)
  try (encoded as Data).write(to: url, options: .atomic)
}
func title(_ ctx: CGContext, _ text: String, _ box: CGRect, _ rounded: Bool, _ ink: Int = 0xFFFFFF)
{
  func line(_ size: CGFloat) -> CTLine {
    let font: CTFont
    if rounded {
      let sys = NSFont.systemFont(ofSize: size, weight: .heavy)
      font = NSFont(descriptor: sys.fontDescriptor.withDesign(.rounded)!, size: size)! as CTFont
    } else {
      font = CTFontCreateWithGraphicsFont(face, size, nil, nil)
    }
    return CTLineCreateWithAttributedString(
      NSAttributedString(
        string: text,
        attributes: [
          .font: font, .foregroundColor: NSColor(cgColor: color(ink))!,
        ]))
  }
  let measure = CTLineGetBoundsWithOptions(line(100), .useGlyphPathBounds)
  var size = 100 * min(box.width / measure.width, box.height / measure.height)
  var value = line(size)
  var r = CTLineGetBoundsWithOptions(value, .useGlyphPathBounds)
  // SF Rounded uses optical sizing. Measure the actual glyphs at the final size.
  while (r.width > box.width || r.height > box.height) && size > 12 {
    size *= 0.99 * min(box.width / r.width, box.height / r.height)
    value = line(size)
    r = CTLineGetBoundsWithOptions(value, .useGlyphPathBounds)
  }
  precondition(r.width <= box.width + 2 && r.height <= box.height + 2, text)
  ctx.textPosition = CGPoint(x: box.midX - r.midX, y: box.midY - r.midY)
  CTLineDraw(value, ctx)
}
func star(_ ctx: CGContext, _ x: CGFloat, _ y: CGFloat, _ size: CGFloat, _ tint: Int) {
  ctx.saveGState()
  ctx.translateBy(x: x, y: y)
  ctx.scaleBy(x: size, y: size)
  ctx.move(to: CGPoint(x: 0, y: 1.17))
  for _ in 0..<4 {
    ctx.addCurve(
      to: CGPoint(x: 1.17, y: 0), control1: CGPoint(x: 0.16, y: 0.36),
      control2: CGPoint(x: 0.24, y: 0.2))
    ctx.rotate(by: -.pi / 2)
  }
  ctx.closePath()
  ctx.setFillColor(color(tint))
  ctx.fillPath()
  ctx.restoreGState()
}
func compose(_ src: URL, _ dest: URL, _ lang: String, _ scene: Int, _ expected: (Int, Int)) throws {
  let image = read(src)
  precondition((image.width, image.height) == expected, src.path)
  let width = CGFloat(image.width)
  let height = CGFloat(image.height)
  let pad = width * 0.019
  let ctx = canvas(image.width, image.height)
  let theme = colors[scene - 1]
  let gradient = CGGradient(
    colorsSpace: colorSpace, colors: [color(theme.0), color(theme.1)] as CFArray, locations: nil)!
  ctx.drawLinearGradient(
    gradient, start: CGPoint(x: width * 0.18, y: height), end: CGPoint(x: width * 0.82, y: 0),
    options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])
  let head = min(width * 0.123, height * 0.093)
  let fh = height - head - pad
  let fw = fh * width / height
  let rect = CGRect(x: (width - fw) / 2, y: pad, width: fw, height: fh)
  let border = width * 0.004
  let path = CGPath(
    roundedRect: rect.insetBy(dx: -border, dy: -border), cornerWidth: width * 0.027,
    cornerHeight: width * 0.027, transform: nil)
  ctx.saveGState()
  ctx.setShadow(offset: CGSize(width: 0, height: -pad / 2), blur: pad, color: color(0x0D204C, 0.28))
  ctx.setFillColor(color(0xFFFFFF))
  ctx.addPath(path)
  ctx.fillPath()
  ctx.restoreGState()
  ctx.saveGState()
  ctx.addPath(
    CGPath(
      roundedRect: rect, cornerWidth: width * 0.023, cornerHeight: width * 0.023, transform: nil))
  ctx.clip()
  ctx.draw(image, in: rect)
  ctx.restoreGState()
  let cy = height - head * 0.49
  for side in [CGFloat(1), -1] {
    let x = width * (0.5 - side * 0.449)
    star(ctx, x, cy - head * 0.025, head * 0.125, 0xFFDA55)
    star(ctx, x + side * head * 0.145, cy + head * 0.108, head * 0.056, 0xFFFFFF)
  }
  ctx.setShadow(
    offset: CGSize(width: 0, height: -head * 0.02), blur: 3, color: color(0x071648, 0.3))
  title(
    ctx, captions[lang]![scene - 1],
    CGRect(x: width * 0.085, y: cy - head * 0.204, width: width * 0.83, height: head * 0.408),
    ["ru", "uk"].contains(lang))
  try save(ctx, to: dest)
}
let requested = Array(CommandLine.arguments.dropFirst(2))
for lang in requested.isEmpty ? captions.keys.sorted() : requested {
  var pages = [[URL]]()
  for device in ["iphone", "ipad", "landscape"] {
    let name = device == "landscape" ? "ipad/landscape" : device + "/screenshots"
    let input = root.appendingPathComponent("originals/\(lang)/\(name)")
    if device == "landscape" && !fm.fileExists(atPath: input.path) { continue }
    let dims = device == "iphone" ? (1320, 2868) : device == "ipad" ? (2064, 2752) : (2752, 2064)
    let files = try fm.contentsOfDirectory(atPath: input.path).filter { $0.hasSuffix(".png") }
      .sorted()
    precondition(files.count == (device == "landscape" ? 3 : order.count), input.path)
    var outputs = [URL]()
    for file in files {
      try autoreleasepool {
        let src = input.appendingPathComponent(file)
        let dest = root.appendingPathComponent("upload/\(lang)/\(name)/\(file)")
        let scene = order[Int(file.prefix(2))! - 1]
        let modified = try src.resourceValues(forKeys: [.contentModificationDateKey])
          .contentModificationDate
        let exported = try? dest.resourceValues(forKeys: [.contentModificationDateKey])
          .contentModificationDate
        if exported == nil
          || max(designDate, modified ?? .distantFuture) > (exported ?? .distantPast)
        {
          try compose(src, dest, lang, scene, dims)
        }
        outputs.append(dest)
      }
    }
    pages.append(outputs)
  }
  let extra = pages.count == 3 ? 510 : 0
  let columns = newGallery ? 2 : 3
  let ctx = canvas(24 + columns * 692, 88 + 564 * ((order.count + columns - 1) / columns) + extra)
  ctx.setFillColor(color(0xEDF4FF))
  ctx.fill(CGRect(x: 0, y: 0, width: 2100, height: CGFloat(ctx.height)))
  title(
    ctx, "PUFI     /     " + lang.uppercased() + "     •     iPhone 6.9″   +   iPad 13″",
    CGRect(x: 55, y: CGFloat(ctx.height - 61), width: CGFloat(ctx.width - 110), height: 31), true, 0x213466)
  for (k, files) in pages.enumerated() {
    for (index, file) in files.enumerated() {
      autoreleasepool {
        let pic = read(file)
        let h: CGFloat = k == 2 ? 486 : 540
        let w = h * CGFloat(pic.width) / CGFloat(pic.height)
        let x = CGFloat(index % columns * 692) + (k == 1 ? 280 : 22)
        let y = k == 2 ? CGFloat(20) : CGFloat(ctx.height - 620 - index / columns * 564)
        ctx.draw(pic, in: CGRect(x: x, y: y, width: w, height: h))
      }
    }
  }
  try save(ctx, to: root.appendingPathComponent("review/\(lang).png"))
  print(lang, "verified")
}
