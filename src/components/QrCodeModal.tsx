import { Check, Copy, Download, Link2, QrCode, X } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

interface QrCodeCardProps {
  url: string;
  label?: string;
  roomCode?: string;
  sublabel?: string;
  size?: number;
  filename?: string;
  compact?: boolean;
}

export function QrCodeCard({
  url,
  label = 'Quét mã QR để tham gia',
  roomCode,
  sublabel,
  size = 200,
  filename,
  compact = false,
}: QrCodeCardProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [error, setError] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setError(false);

    // Render high-resolution QR matrix with crisp quiet zone for fast mobile scanning
    QRCode.toDataURL(url, {
      width: Math.max(512, size * 3),
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0D1827',
        light: '#FFFFFF',
      },
    })
      .then((res) => {
        if (!cancelled) setDataUrl(res);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [url, size]);

  const handleCopyLink = () => {
    try {
      navigator.clipboard?.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard may be restricted in iframe
    }
  };

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download =
      filename || (roomCode ? `mien-duy-san-phong-${roomCode}.png` : 'mien-duy-san-qr.png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className={`rounded-2xl border-2 border-[#DFB659]/65 bg-[#081321] flex flex-col items-center text-center shadow-[0_12px_32px_rgba(0,0,0,0.45)] ${
        compact ? 'p-3 gap-2' : 'p-4 gap-3'
      }`}
    >
      <div className="flex items-center gap-1.5 text-[#FFE89A] font-display font-bold text-sm">
        <QrCode className="w-4 h-4 text-[#FFE066]" />
        <span>{label}</span>
      </div>

      <div
        className="rounded-xl bg-white p-2.5 shadow-inner border-2 border-[#FFE89A]/85 flex items-center justify-center"
        style={{ width: size + 20, height: size + 20 }}
      >
        {error ? (
          <div className="text-xs text-[#831118] font-semibold px-2">
            Không thể tạo mã QR
          </div>
        ) : dataUrl ? (
          <img
            src={dataUrl}
            alt={`Mã QR ${roomCode ? `phòng ${roomCode}` : 'Miền Duy Sản'}`}
            style={{ width: size, height: size }}
            className="block rounded-sm select-none"
          />
        ) : (
          <div className="text-xs text-[#0D1827]/70 font-medium">Đang tạo mã...</div>
        )}
      </div>

      {roomCode && (
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#12243A] border border-[#FFE066]/45">
          <span className="text-[10px] font-semibold text-[#B8C4D4] uppercase tracking-wider">
            Mã phòng
          </span>
          <span className="font-mono text-sm font-black tracking-[0.18em] text-[#FFE066]">
            {roomCode}
          </span>
        </div>
      )}

      {sublabel && (
        <p className="text-[11px] text-[#B8C4D4] max-w-[260px] leading-snug">{sublabel}</p>
      )}

      <div className="w-full flex items-center justify-center gap-2 pt-0.5">
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#182E49] hover:bg-[#223F63] border border-[#58B6FF]/55 text-[#A5D8FF] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-[#3DF5B8]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedLink ? 'Đã sao chép!' : 'Sao chép link'}</span>
        </button>

        <button
          type="button"
          disabled={!dataUrl}
          onClick={handleDownload}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFE066] hover:bg-[#F3DC99] disabled:opacity-45 text-[#0D1827] text-xs font-black transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Tải PNG</span>
        </button>
      </div>
    </div>
  );
}

interface QrCodeModalProps {
  open: boolean;
  onClose: () => void;
  roomCode?: string | null;
}

export function QrCodeModal({ open, onClose, roomCode }: QrCodeModalProps) {
  if (!open) return null;

  const baseUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';
  const targetUrl = roomCode
    ? `${baseUrl}?room=${encodeURIComponent(roomCode.toUpperCase())}`
    : baseUrl;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#050B14]/84 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl border-2 border-[#FFE066]/75 bg-[#0D1A2B] text-[#F4EFE4] shadow-[0_24px_70px_rgba(0,0,0,0.88)] overflow-hidden fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#DFB659]/30 bg-[#081321]">
          <div className="flex items-center gap-2 min-w-0">
            <QrCode className="w-4 h-4 text-[#FFE066] shrink-0" />
            <h2 className="font-display text-lg font-black text-[#FFE89A] truncate">
              {roomCode ? `Mã QR Phòng ${roomCode}` : 'Mã QR Miền Duy Sản'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-[#CBD5E2] hover:text-white cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <QrCodeCard
            url={targetUrl}
            roomCode={roomCode || undefined}
            size={220}
            label={roomCode ? 'Quét để vào thẳng phòng nhóm' : 'Quét để mở trò chơi trên điện thoại'}
            sublabel={
              roomCode
                ? 'Bạn bè dùng camera điện thoại quét mã sẽ tự động mở phòng này và tham gia cùng bạn.'
                : 'Mở camera điện thoại quét mã để vào nhanh trò chơi Miền Duy Sản hoặc chia sẻ cho cả lớp.'
            }
          />

          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#081321] border border-[#DFB659]/25">
            <Link2 className="w-3.5 h-3.5 text-[#58B6FF] shrink-0" />
            <span className="font-mono text-[10px] text-[#CBD5E2] truncate select-all">
              {targetUrl}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
