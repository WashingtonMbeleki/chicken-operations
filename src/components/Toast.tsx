import { CheckCircle2, AlertCircle } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  const isSuccess = toast.tone === 'success';
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed left-1/2 top-20 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2"
    >
      <div
        className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-bold shadow-lg ${
          isSuccess
            ? 'bg-slate-900 text-white'
            : 'bg-red-700 text-white'
        }`}
      >
        {isSuccess ? (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-green-400" />
        ) : (
          <AlertCircle className="h-5 w-5 shrink-0 text-red-200" />
        )}
        <span>{toast.text}</span>
      </div>
    </div>
  );
}
