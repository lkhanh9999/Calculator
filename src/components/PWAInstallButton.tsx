import React, {useState} from 'react';
import {Download, PlusSquare, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface IOSInstallModalProps {
  open: boolean;
  onClose: () => void;
}

export const IOSInstallModal: React.FC<IOSInstallModalProps> = ({open, onClose}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#1C1C1E] border-t sm:border border-zinc-200 dark:border-zinc-800 p-6 pb-8 sm:pb-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="ios-install-title"
              className="text-lg font-bold text-zinc-950 dark:text-white tracking-tight"
            >
              Cài đặt lên iPhone / iPad
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Mở ứng dụng trực tiếp từ Màn hình chính và dùng ngoại tuyến không cần mạng.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ol className="mt-5 space-y-4 text-sm text-zinc-800 dark:text-zinc-200">
          <li className="flex items-start gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EA7600]/15 text-xs font-bold text-[#EA7600]">
              1
            </span>
            <div className="pt-0.5">
              Mở liên kết này bằng trình duyệt <strong>Safari</strong> trên iPhone hoặc iPad.
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EA7600]/15 text-xs font-bold text-[#EA7600]">
              2
            </span>
            <div className="pt-0.5 flex flex-wrap items-center gap-1.5">
              <span>Nhấn biểu tượng</span>
              <span className="inline-flex items-center gap-1 font-semibold text-zinc-950 dark:text-white">
                <Share className="h-4 w-4 text-[#EA7600]" aria-hidden="true" />
                Chia sẻ (Share)
              </span>
              <span>ở thanh công cụ bên dưới.</span>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EA7600]/15 text-xs font-bold text-[#EA7600]">
              3
            </span>
            <div className="pt-0.5 flex flex-wrap items-center gap-1.5">
              <span>Cuộn xuống và chọn</span>
              <span className="inline-flex items-center gap-1 font-semibold text-zinc-950 dark:text-white">
                <PlusSquare className="h-4 w-4 text-[#EA7600]" aria-hidden="true" />
                Thêm vào Màn hình chính
              </span>
              <span>rồi nhấn <strong>Thêm</strong>.</span>
            </div>
          </li>
        </ol>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full min-h-[44px] rounded-2xl bg-zinc-950 dark:bg-white py-3 text-sm font-semibold text-white dark:text-zinc-950 transition-transform active:scale-[0.98] cursor-pointer"
        >
          Đã hiểu
        </button>
      </div>
    </div>
  );
};

export const PWAInstallButton: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      {isInstallable ? (
        <button
          type="button"
          onClick={() => void install()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#EA7600] px-3.5 py-2 text-xs font-semibold text-white transition-transform active:scale-[0.97] hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Cài đặt App</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/80 px-3 py-2 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="h-4 w-4 text-[#EA7600]" aria-hidden="true" />
          <span>{isIOS ? 'Thêm vào iPhone' : 'Cài lên iOS'}</span>
        </button>
      )}

      <IOSInstallModal open={showIOSGuide} onClose={() => setShowIOSGuide(false)} />
    </>
  );
};
