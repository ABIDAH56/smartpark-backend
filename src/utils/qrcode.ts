import QRCode from 'qrcode';

export const generateQRCode = async (data: string): Promise<string> => {
  try {
    // Generate sebagai base64 string
    const qrCodeBase64 = await QRCode.toDataURL(data, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      width: 300,
      margin: 2,
      color: {
        dark:  '#111827',
        light: '#FFFFFF',
      },
    });
    return qrCodeBase64;
  } catch (error) {
    throw new Error('Gagal generate QR Code');
  }
};

export const generateQRCodeData = (bookingCode: string): string => {
  return JSON.stringify({
    bookingCode,
    app: 'SmartPark',
    timestamp: new Date().toISOString(),
  });
};