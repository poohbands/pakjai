/**
 * Client-side image resize & compression utility
 * Resizes images to maxWidth (default 800px) and compresses to JPEG Data URL
 * to keep localStorage usage small and fast on mobile devices.
 */

export function compressImageToDataUrl(file, maxWidth = 800, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('กรุณาเลือกไฟล์รูปภาพที่ถูกต้อง'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));

    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์รูปภาพเสียหายหรือไม่รองรับ'));

      img.onload = () => {
        let targetWidth = img.width;
        let targetHeight = img.height;

        if (targetWidth > maxWidth) {
          const ratio = maxWidth / targetWidth;
          targetWidth = maxWidth;
          targetHeight = Math.round(img.height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('เบราว์เซอร์ไม่รองรับการย่อรูปภาพ'));
          return;
        }

        ctx.fillStyle = '#FBF9F5';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const approxBytes = Math.round((dataUrl.length * 3) / 4);

        resolve({
          dataUrl,
          width: targetWidth,
          height: targetHeight,
          sizeKb: Math.max(1, Math.round(approxBytes / 1024)),
        });
      };

      img.src = event.target?.result;
    };

    reader.readAsDataURL(file);
  });
}
