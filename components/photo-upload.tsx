'use client';

import { useState, useCallback, useEffect } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import Image from 'next/image';
import imageCompression from 'browser-image-compression';
import { useI18n } from '@/lib/i18n/context';

export type UploadMode = 'couple' | 'portraits';

/** Current selection, kept by the parent page for form submission. */
export interface PhotoSelection {
  mode: UploadMode;
  couple: File | null;
  portrait1: File | null;
  portrait2: File | null;
}

export const EMPTY_PHOTO_SELECTION: PhotoSelection = {
  mode: 'couple',
  couple: null,
  portrait1: null,
  portrait2: null,
};

interface PhotoUploadProps {
  onChange: (selection: PhotoSelection) => void;
  error?: string;
}

type SlotKey = 'couple' | 'p1' | 'p2';

interface Slot {
  file: File | null;
  preview: string | null;
}

interface UploadState {
  mode: UploadMode;
  couple: Slot;
  p1: Slot;
  p2: Slot;
}

const EMPTY_SLOT: Slot = { file: null, preview: null };

function readAsDataURL(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}

export function PhotoUpload({ onChange, error }: PhotoUploadProps) {
  const { t } = useI18n();
  const [state, setState] = useState<UploadState>({
    mode: 'couple',
    couple: EMPTY_SLOT,
    p1: EMPTY_SLOT,
    p2: EMPTY_SLOT,
  });
  const [busy, setBusy] = useState<Record<SlotKey, boolean>>({
    couple: false,
    p1: false,
    p2: false,
  });
  const [dragging, setDragging] = useState<SlotKey | null>(null);

  // Keep the parent in sync with mode + current files. The parent passes a
  // stable setState function, so this only re-fires when our state changes.
  useEffect(() => {
    onChange({
      mode: state.mode,
      couple: state.couple.file,
      portrait1: state.p1.file,
      portrait2: state.p2.file,
    });
  }, [state, onChange]);

  // Validate + compress a file in the browser BEFORE upload.
  // Vercel serverless functions reject request bodies larger than 4.5MB, so
  // each image is shrunk to fit that budget: the couple photo travels alone
  // (~3.5MB), while in portraits mode two images share one request (~1.9MB
  // each). Compression is automatic — users can pick multi-MB originals.
  const validateAndCompress = useCallback(
    async (file: File, isPortrait: boolean): Promise<File | null> => {
      if (!file.type.startsWith('image/')) {
        alert(t('photoUpload.alertInvalidType'));
        return null;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert(t('photoUpload.alertTooLarge'));
        return null;
      }
      const maxSizeMB = isPortrait ? 1.9 : 3.5;
      try {
        return await imageCompression(file, {
          maxSizeMB,
          maxWidthOrHeight: 2560,
          useWebWorker: true,
          fileType: 'image/jpeg',
        });
      } catch (err) {
        console.error('Image compression failed, falling back to original:', err);
        if (file.size > maxSizeMB * 1024 * 1024) {
          alert(t('photoUpload.alertCompressFailed'));
          return null;
        }
        return file;
      }
    },
    [t]
  );

  const fillSlot = useCallback(
    async (slot: SlotKey, file: File) => {
      setBusy((b) => ({ ...b, [slot]: true }));
      try {
        const uploadFile = await validateAndCompress(file, slot !== 'couple');
        if (!uploadFile) return;
        const preview = await readAsDataURL(uploadFile);
        setState((s) => ({ ...s, [slot]: { file: uploadFile, preview } }));
      } finally {
        setBusy((b) => ({ ...b, [slot]: false }));
      }
    },
    [validateAndCompress]
  );

  const handleFiles = useCallback(
    async (slot: SlotKey, files: File[]) => {
      if (files.length === 0) return;
      // Two files dropped onto the couple uploader → auto-switch to portraits
      // mode and fill both slots.
      if (slot === 'couple' && files.length >= 2) {
        setState((s) => ({ ...s, mode: 'portraits' }));
        await Promise.all([fillSlot('p1', files[0]), fillSlot('p2', files[1])]);
        return;
      }
      await fillSlot(slot, files[0]);
    },
    [fillSlot]
  );

  const clearSlot = useCallback((slot: SlotKey) => {
    setState((s) => ({ ...s, [slot]: EMPTY_SLOT }));
  }, []);

  const dropHandlers = useCallback(
    (slot: SlotKey) => ({
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        setDragging(null);
        handleFiles(slot, Array.from(e.dataTransfer.files));
      },
      onDragOver: (e: React.DragEvent) => {
        e.preventDefault();
        setDragging(slot);
      },
      onDragLeave: () => {
        setDragging(null);
      },
    }),
    [handleFiles]
  );

  const inputChange = useCallback(
    (slot: SlotKey) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      // Reset so re-selecting the same file still fires onChange.
      e.target.value = '';
      handleFiles(slot, files);
    },
    [handleFiles]
  );

  const renderSlot = (
    slot: SlotKey,
    options: { title?: string; aspect: string; minHeight: string; imageFit: string }
  ) => {
    const slotState = state[slot];
    const isBusy = busy[slot];
    const isDragging = dragging === slot;
    const isCouple = slot === 'couple';

    return (
      <div
        className={`relative overflow-hidden rounded-2xl transition-all border-2 ${
          isDragging ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-border'
        } ${error ? 'border-red-500' : ''}`}
      >
        {slotState.preview ? (
          // Preview area - Airbnb style
          <div className={`relative w-full bg-muted/30 ${options.aspect}`}>
            <Image
              src={slotState.preview}
              alt="Preview"
              fill
              className={options.imageFit}
            />
            <button
              type="button"
              onClick={() => clearSlot(slot)}
              className="absolute right-4 top-4 rounded-full bg-white/90 p-3 text-foreground shadow-lg
                         hover:bg-white hover:scale-110 transition-all duration-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        ) : (
          // Upload area - Airbnb style
          <div
            {...dropHandlers(slot)}
            className={`flex ${options.minHeight} cursor-pointer flex-col items-center justify-center gap-4 sm:gap-6 p-6 sm:p-12 text-center
                       hover:bg-muted/20 transition-colors duration-200`}
          >
            <div className="rounded-full bg-primary/10 p-4 sm:p-6 transition-transform duration-200 hover:scale-110">
              {isBusy ? (
                <Loader2 className="h-8 w-8 sm:h-10 sm:w-10 text-primary animate-spin" />
              ) : isDragging ? (
                <Upload className="h-8 w-8 sm:h-10 sm:w-10 text-primary animate-bounce" />
              ) : (
                <ImageIcon className="h-8 w-8 sm:h-10 sm:w-10 text-primary" />
              )}
            </div>

            <div>
              {!isCouple && options.title && (
                <p className="text-base font-semibold text-foreground mb-1">
                  {options.title}
                </p>
              )}
              <p className={`${isCouple ? 'text-xl' : 'text-base'} font-medium text-foreground mb-2`}>
                {isBusy
                  ? t('photoUpload.optimizing')
                  : isDragging
                    ? t('photoUpload.dropHere')
                    : isCouple
                      ? t('photoUpload.dragHere')
                      : t('photoUpload.slotClickOrDrop')}
              </p>
              {isCouple ? (
                <>
                  <p className="text-base text-muted-foreground">
                    {t('photoUpload.orClick')}
                  </p>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {t('photoUpload.formats')}
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {t('photoUpload.slotHint')}
                </p>
              )}
            </div>

            <input
              type="file"
              accept="image/*"
              multiple={isCouple}
              onChange={inputChange(slot)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-lg font-medium text-foreground mb-2">
          {state.mode === 'couple'
            ? t('photoUpload.title')
            : t('photoUpload.titlePortraits')}{' '}
          <span className="text-primary">*</span>
        </label>
        <p className="text-sm text-muted-foreground">
          {state.mode === 'couple'
            ? t('photoUpload.subtitle')
            : t('photoUpload.subtitlePortraits')}
        </p>
      </div>

      {state.mode === 'couple' ? (
        renderSlot('couple', {
          aspect: 'aspect-video',
          minHeight: 'min-h-[280px]',
          imageFit: 'object-contain',
        })
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {renderSlot('p1', {
              title: t('photoUpload.slot1'),
              aspect: 'aspect-square',
              minHeight: 'min-h-[220px] sm:min-h-[260px]',
              imageFit: 'object-cover',
            })}
            {renderSlot('p2', {
              title: t('photoUpload.slot2'),
              aspect: 'aspect-square',
              minHeight: 'min-h-[220px] sm:min-h-[260px]',
              imageFit: 'object-cover',
            })}
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {t('photoUpload.formatsPortraits')}
          </p>
        </>
      )}

      {/* Mode switch: progressive disclosure of the two-portrait alternative */}
      <div className="text-center">
        {state.mode === 'couple' ? (
          <button
            type="button"
            onClick={() => setState((s) => ({ ...s, mode: 'portraits' }))}
            className="text-sm font-medium text-primary hover:underline"
          >
            {t('photoUpload.switchToPortraits')} →
          </button>
        ) : (
          <>
            <p className="text-xs text-muted-foreground mb-1">
              {t('photoUpload.portraitsNote')}
            </p>
            <button
              type="button"
              onClick={() => setState((s) => ({ ...s, mode: 'couple' }))}
              className="text-sm font-medium text-primary hover:underline"
            >
              {t('photoUpload.switchToCouple')}
            </button>
          </>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600 font-medium">{error}</p>
      )}
    </div>
  );
}
