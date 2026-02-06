import heic2any from 'heic2any';

export type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export interface ConversionOptions {
  format: OutputFormat;
  quality: number; // 0 to 1
  width?: number; // Optional resizing
  scale?: number; // Resize by percentage (e.g., 0.5 for 50%)
}

export const processImage = async (file: File, options: ConversionOptions): Promise<Blob> => {
  let sourceBlob: Blob = file;

  // Handle HEIC
  if (file.type === 'image/heic' || file.name.toLowerCase().endsWith('.heic')) {
      try {
        const converted = await heic2any({ 
            blob: file, 
            toType: 'image/jpeg',
            quality: 1 // Keep max quality for intermediate
        });
        sourceBlob = Array.isArray(converted) ? converted[0] : converted;
      } catch (error) {
          console.error("HEIC conversion failed:", error);
          throw new Error("Failed to process HEIC file");
      }
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let targetWidth = img.width;
      let targetHeight = img.height;

      if (options.width) {
          const scale = options.width / img.width;
          targetWidth = options.width;
          targetHeight = img.height * scale;
      } else if (options.scale) {
          targetWidth = img.width * options.scale;
          targetHeight = img.height * options.scale;
      }

      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context not available'));
        return;
      }

      // Smooth resizing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Fill background for JPEGs (remove transparency)
      if (options.format === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetWidth, targetHeight);
      }

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Conversion failed'));
        },
        options.format,
        options.quality
      );
    };
    img.onerror = (e) => reject(e);
    img.src = URL.createObjectURL(sourceBlob);
  });
};
