import { writeFile } from "node:fs/promises"
import sharp from "sharp"

const SOURCE = "public/brand/dentora-icon.png"
const OFF_WHITE = "#F7FBFA"
const NAVY = "#12263A"

const { data } = await sharp(SOURCE)
  .extract({ left: 512, top: 24, width: 1, height: 1 })
  .raw()
  .toBuffer({ resolveWithObject: true })
const tileColor = { r: data[0], g: data[1], b: data[2], alpha: 1 }

const icon = (size) => sharp(SOURCE).resize(size, size).png()

const onTile = async (size, scale) => {
  const inner = Math.round(size * scale)
  const offset = Math.max(0, Math.round((inner - size) / 2))
  const resized = sharp(SOURCE).resize(inner, inner)
  const glyph = await (
    offset > 0
      ? resized.extract({ left: offset, top: offset, width: size, height: size })
      : resized
  )
    .png()
    .toBuffer()
  return sharp({
    create: { width: size, height: size, channels: 4, background: tileColor },
  })
    .composite([{ input: glyph, gravity: "center" }])
    .png()
}

const toIco = (png) => {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(1, 4)
  const entry = Buffer.alloc(16)
  entry.writeUInt8(32, 0)
  entry.writeUInt8(32, 1)
  entry.writeUInt16LE(1, 4)
  entry.writeUInt16LE(32, 6)
  entry.writeUInt32LE(png.length, 8)
  entry.writeUInt32LE(22, 12)
  return Buffer.concat([header, entry, png])
}

await icon(32).toFile("public/favicon-32x32.png")
await writeFile("public/favicon.ico", toIco(await icon(32).toBuffer()))
await icon(192).toFile("public/icon-192.png")
await icon(512).toFile("public/icon-512.png")
await (await onTile(180, 1.08)).toFile("public/apple-touch-icon.png")
await (await onTile(512, 0.86)).toFile("public/icon-maskable-512.png")

const ogIcon = await sharp(SOURCE).resize(220, 220).png().toBuffer()
const ogText =
  Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <style>.t{font-family:'Plus Jakarta Sans','Helvetica Neue',Helvetica,Arial,sans-serif}</style>
  <text x="440" y="300" class="t" font-size="104" font-weight="800" fill="${NAVY}">Dentora</text>
  <text x="444" y="370" class="t" font-size="38" font-weight="500" fill="#3E556B">Book your dental visit in minutes</text>
  <rect x="0" y="606" width="1200" height="24" fill="rgb(${tileColor.r},${tileColor.g},${tileColor.b})"/>
</svg>`)
await sharp({ create: { width: 1200, height: 630, channels: 4, background: OFF_WHITE } })
  .composite([
    { input: ogText, top: 0, left: 0 },
    { input: ogIcon, top: 190, left: 180 },
  ])
  .png()
  .toFile("public/og-image.png")
