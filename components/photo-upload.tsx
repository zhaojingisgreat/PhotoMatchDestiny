'use client';

import { useState, useCallback } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import Image from 'next/image';
import imageCompression from 'browser-image-compression';
import { useI18n } from '@/lib/i18n/context';

interface PhotoUploadProps {
  onPhotoChange: (file: File | null) => void;
  error?: string;
}

export function PhotoUpload({ onPhotoChange, error }: PhotoUploadProps) {
  const { t } = useI18n();
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);

  const handleFile = useCallback(async (file: File) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert(t('photoUpload.alertInvalidType'));
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert(t('photoUpload.alertTooLarge'));
      return;
    }

    // Compress in the browser BEFORE upload.
    // Vercel serverless functions reject request bodies larger than 4.5MB,
    // so we shrink the image to stay well under that limit (and speed uploads).
    setIsCompressing(true);
    let uploadFile = file;
    try {
      uploadFile = await imageCompression(file, {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
        fileType: 'image/jpeg',
      });
    } catch (err) {
      console.error('Image compression failed, falling back to original:', err);
      // If compression fails and the original is too large for the server, warn the user.
      if (file.size > 4 * 1024 * 1024) {
        alert(t('photoUpload.alertCompressFailed'));
        setIsCompressing(false);
        return;
      }
      uploadFile = file;
    }
    setIsCompressing(false);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(uploadFile);

    // Notify parent component
    onPhotoChange(uploadFile);
  }, [onPhotoChange, t]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleRemove = useCallback(() => {
    setPreview(null);
    onPhotoChange(null);
  }, [onPhotoChange]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-lg font-medium text-foreground mb-2">
          {t('photoUpload.title')} <span className="text-primary">*</span>
        </label>
        <p className="text-sm text-muted-foreground">
          {t('photoUpload.subtitle')}
        </p>
      </div>

      <div
        className={`relative overflow-hidden rounded-2xl transition-all border-2 ${
          isDragging ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-border'
        } ${error ? 'border-red-500' : ''}`}
      >
        {preview ? (
          // Preview area - Airbnb style
          <div className="relative aspect-video w-full bg-muted/30">
            <Image
              src={preview}
              alt="Preview"
              fill
              className="object-contain"
            />
            <button
              type="button"
              onClick={handleRemove}
              className="absolute right-4 top-4 rounded-full bg-white/90 p-3 text-foreground shadow-lg
                         hover:bg-white hover:scale-110 transition-all duration-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        ) : (
          // Upload area - Airbnb style
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className="flex min-h-[280px] cursor-pointer flex-col items-center justify-center gap-6 p-12 text-center
                       hover:bg-muted/20 transition-colors duration-200"
          >
            <div className="rounded-full bg-primary/10 p-6 transition-transform duration-200 hover:scale-110">
              {isCompressing ? (
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
              ) : isDragging ? (
                <Upload className="h-10 w-10 text-primary animate-bounce" />
              ) : (
                <ImageIcon className="h-10 w-10 text-primary" />
              )}
            </div>

            <div>
              <p className="text-xl font-medium text-foreground mb-2">
                {isCompressing ? t('photoUpload.optimizing') : isDragging ? t('photoUpload.dropHere') : t('photoUpload.dragHere')}
              </p>
              <p className="text-base text-muted-foreground">
                {t('photoUpload.orClick')}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                {t('photoUpload.formats')}
              </p>
            </div>

            <input
              type="file"
              accept="image/*"
              onChange={handleChange}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </div>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600 font-medium">{error}</p>
      )}
    </div>
  );
}
