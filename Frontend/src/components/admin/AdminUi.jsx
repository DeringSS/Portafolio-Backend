import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, Upload, X } from 'lucide-react';
import { uploadCvPdf, uploadImagen } from '../../lib/api.js';

export const inputClass =
  'w-full rounded-lg border border-[#2C2C2C] bg-[#131313] px-3.5 py-2 text-sm text-[#F3F0EA] placeholder-[#6F6A62] transition focus:border-[#E6B766] focus:outline-none';

export const selectClass =
  'w-full rounded-lg border border-[#2C2C2C] bg-[#131313] px-3.5 py-2 text-sm text-[#F3F0EA] transition focus:border-[#E6B766] focus:outline-none';

export const textareaClass =
  'w-full resize-y rounded-lg border border-[#2C2C2C] bg-[#131313] px-3.5 py-2.5 text-sm text-[#F3F0EA] placeholder-[#6F6A62] transition focus:border-[#E6B766] focus:outline-none';

export function FormField({ label, required, hint, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium tracking-wide text-[#E6B766]">
        {label} {required && <span className="text-[#D33636]">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-[#8E887E]">{hint}</p>}
    </div>
  );
}

export function FeedbackBanner({ type = 'success', message, onClose }) {
  if (!message) return null;
  const isError = type === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
        isError
          ? 'border-[#D33636]/50 bg-[#1F1414] text-[#F3F0EA]'
          : 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isError ? (
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D33636]" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        )}
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar notificación"
          className="text-[#B5AFA4] hover:text-[#F3F0EA]"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function ConfirmDeleteModal({
  open,
  title = 'Confirmar eliminación',
  description = 'Esta acción no se puede deshacer.',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#2C2C2C] bg-[#181818] p-6 shadow-2xl">
        <div className="flex items-center gap-3 text-[#D33636]">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <h3
            id="confirm-delete-title"
            className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#F3F0EA]"
          >
            {title}
          </h3>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#B5AFA4]">{description}</p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-lg border border-[#2E2E2E] bg-[#131313] px-4 py-2 text-sm text-[#CFC9BE] transition hover:border-[#E6B766]/50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="rounded-lg bg-[#D33636] px-4 py-2 text-sm font-medium text-[#F3F0EA] transition hover:bg-[#b82b2b] disabled:opacity-60"
          >
            {loading ? 'Eliminando...' : 'Sí, eliminar'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FileUploadField({
  label,
  value,
  onChange,
  token,
  carpeta = 'general',
  isPdf = false,
  required = false,
  placeholder = 'https://...',
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    try {
      const res = isPdf
        ? await uploadCvPdf(token, file)
        : await uploadImagen(token, file, carpeta);
      onChange(res.url);
    } catch (err) {
      setUploadError(err.message || 'No se pudo subir el archivo');
    } finally {
      setUploading(false);
    }
  };

  return (
    <FormField label={label} required={required}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="url"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={inputClass}
        />
        <input
          ref={inputRef}
          type="file"
          accept={isPdf ? 'application/pdf,.pdf' : 'image/jpeg,image/png,image/webp,image/gif'}
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#E6B766]/60 bg-[#1B1712] px-3.5 py-2 text-xs font-medium text-[#E6B766] transition hover:bg-[#E6B766] hover:text-[#131313] disabled:opacity-60"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>{uploading ? 'Subiendo...' : isPdf ? 'Subir PDF' : 'Subir imagen'}</span>
        </button>
      </div>

      {uploadError && <p className="mt-1.5 text-xs text-[#D33636]">{uploadError}</p>}

      {!isPdf && value && (
        <div className="mt-2 flex items-center gap-3">
          <img
            src={value}
            alt="Vista previa"
            className="h-12 w-12 rounded-md border border-[#2A2A2A] bg-[#131313] object-cover"
          />
          <span className="truncate text-xs text-[#8E887E]">{value}</span>
        </div>
      )}
    </FormField>
  );
}
