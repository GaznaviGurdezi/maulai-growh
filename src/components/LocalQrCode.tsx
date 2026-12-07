import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export function useLocalQrDataUrl(value: string, width = 220): string {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    const trimmed = value.trim();
    if (!trimmed) {
      setDataUrl('');
      return;
    }

    QRCode.toDataURL(trimmed, {
      width,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [value, width]);

  return dataUrl;
}

interface LocalQrImageProps {
  value: string;
  alt: string;
  size?: number;
  className?: string;
}

export function LocalQrImage({
  value,
  alt,
  size = 180,
  className = 'w-full h-full object-contain',
}: LocalQrImageProps) {
  const dataUrl = useLocalQrDataUrl(value, size);

  if (!dataUrl) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex items-center justify-center bg-white text-[10px] font-mono text-gray-500 uppercase tracking-wider"
      >
        UPI QR
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      width={size}
      height={size}
      decoding="async"
      className={className}
    />
  );
}
