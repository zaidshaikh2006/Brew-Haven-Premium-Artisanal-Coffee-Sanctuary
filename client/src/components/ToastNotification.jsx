import { AlertCircle, Bell, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function ToastNotification() {
  const { toast, hideToast } = useToast();
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 bg-coffee-900 px-5 py-4 rounded-xl shadow-2xl flex items-center gap-3.5 max-w-sm border ${
        isError ? 'border-red-500/70' : 'border-primary'
      }`}
    >
      <span
        className={`p-1.5 rounded-lg ${
          isError ? 'bg-red-950 text-red-300' : 'bg-primary/15 text-primary'
        }`}
      >
        {isError ? <AlertCircle className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
      </span>
      <div className="flex-1">
        <p
          className={`text-xs font-bold uppercase tracking-wider leading-none ${
            isError ? 'text-red-300' : 'text-primary'
          }`}
        >
          {isError ? 'Notice' : 'Roast & Hearth'}
        </p>
        <p className="text-xs text-stone-200 mt-1">{toast.message}</p>
      </div>
      <button
        type="button"
        onClick={hideToast}
        className="text-stone-500 hover:text-stone-200"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
