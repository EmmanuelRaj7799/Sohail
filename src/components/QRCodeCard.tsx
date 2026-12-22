import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X } from 'lucide-react';

interface QRCodeImageProps {
  url: string;
  size?: number;
  label: string;
}

export function QRCodeImage({ url, size = 180, label }: QRCodeImageProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(url, {
      width: size * 2,
      margin: 2,
      color: {
        dark: '#013220',
        light: '#FFFDF5',
      },
      errorCorrectionLevel: 'M',
    })
      .then((res) => {
        if (!cancelled) setDataUrl(res);
      })
      .catch(() => {
        if (!cancelled) setDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [url, size]);

  if (!dataUrl) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#FFFDF5] p-4 text-xs text-[#013220]"
        style={{ width: size, height: size }}
      >
        Generating QR…
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`QR code for ${label}`}
      width={size}
      height={size}
      className="rounded-xl border border-[#D4AF37]/60 bg-[#FFFDF5] p-2 shadow-lg"
    />
  );
}

interface QRModalProps {
  open: boolean;
  title: string;
  address: string;
  mapsUrl: string;
  onClose: () => void;
}

export function QRCodeModal({ open, title, address, mapsUrl, onClose }: QRModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#011810]/85 px-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Location QR code for ${title}`}
      onClick={onClose}
    >
      <div
        className="royal-panel relative w-full max-w-sm rounded-3xl p-8 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close QR code dialog"
          className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/30 text-[#E8DCC5] transition-colors hover:border-[#D4AF37] hover:text-[#FFFDF5]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="font-display text-[11px] tracking-[0.24em] text-[#D4AF37] uppercase">
          Scan for Directions
        </p>
        <h3 className="mt-2 font-display text-2xl text-[#FFFDF5]">{title}</h3>
        <p className="mt-1 font-serif-luxury text-sm text-[#E8DCC5]/90">{address}</p>

        <div className="my-6 flex justify-center">
          <QRCodeImage url={mapsUrl} size={210} label={title} />
        </div>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-royal-gold inline-flex min-h-[44px] w-full items-center justify-center rounded-full px-6 py-2.5 font-display text-xs font-semibold tracking-[0.18em] uppercase"
        >
          Open in Google Maps
        </a>
      </div>
    </div>
  );
}
