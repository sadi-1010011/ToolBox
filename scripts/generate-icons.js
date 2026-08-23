const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const inputImagePath = '/Users/sadiq/.gemini/antigravity-ide/brain/27cad7d1-0160-4251-8f56-33a214ee3cb9/.user_uploaded/media_1787518330110.jpg';
const outputDir = path.join(__dirname, 'public');

// Ensure output directory exists
if (!fs.existsSync(outputDir)){
    fs.mkdirSync(outputDir, { recursive: true });
}

// Function to create a rounded corner mask
const createRoundedMask = (size, radius) => {
    return Buffer.from(
        `<svg><rect x="0" y="0" width="${size}" height="${size}" rx="${radius}" ry="${radius}" fill="white" /></svg>`
    );
};

const processImage = async (size, filename, radius) => {
    try {
        const mask = createRoundedMask(size, radius);
        
        await sharp(inputImagePath)
            .resize(size, size, { fit: 'cover' })
            .composite([{
                input: mask,
                blend: 'dest-in'
            }])
            .png()
            .toFile(path.join(outputDir, filename));
            
        console.log(`Generated ${filename}`);
    } catch (error) {
        console.error(`Error generating ${filename}:`, error);
    }
};

const main = async () => {
    // Generate icon-192x192.png (radius 32)
    await processImage(192, 'icon-192x192.png', 32);
    
    // Generate icon-512x512.png (radius 85)
    await processImage(512, 'icon-512x512.png', 85);
    
    // Generate apple-touch-icon.png (radius 40)
    await processImage(180, 'apple-touch-icon.png', 40);
    
    // Generate favicon.ico (just a 32x32 png saved as .ico)
    try {
        await sharp(inputImagePath)
            .resize(32, 32, { fit: 'cover' })
            .png()
            .toFile(path.join(outputDir, 'favicon.ico'));
        console.log(`Generated favicon.ico`);
    } catch (err) {
        console.error('Error favicon', err);
    }
    
    // Generate a logo.png for general use (radius 40)
    await processImage(256, 'logo.png', 40);
};

main();
