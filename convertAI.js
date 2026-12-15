import sharp from "sharp";

await sharp("./images/1back.jpg")
  .rotate() // 👈 auto-apply EXIF orientation
  .resize(512, 512, { fit: "inside", withoutEnlargement: true })
  .webp({
    quality: 1,
    effort: 6,
    smartSubsample: true
  })
  .toFile("./images/xxx.webp");