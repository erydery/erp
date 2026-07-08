import { AlertTriangle } from 'lucide-react';

type Props = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning';
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmer',
  cancelLabel  = 'Annuler',
  variant      = 'danger',
  onConfirm,
  onCancel,
}: Props) {
  if (!open) return null;

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className={`p-2.5 rounded-xl ${variant === 'danger' ? 'bg-error/10 text-error' : 'bg-warning/10 text-warning'}`}>
            <AlertTriangle size={20} />
          </div>
          <h3 className="font-bold text-lg">{title}</h3>
        </div>

        <p className="text-sm opacity-70 leading-relaxed mb-6">{message}</p>

        <div className="flex gap-3 justify-end">
          <button className="btn btn-ghost btn-sm" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            className={`btn btn-sm ${variant === 'danger' ? 'btn-error' : 'btn-warning'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
      <div className="modal-backdrop" onClick={onCancel} />
    </div>
  );
}
