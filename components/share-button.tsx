'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Share2, Copy, Check, ImageDown } from 'lucide-react';
import { Analytics } from './analytics';
import { useI18n } from '@/lib/i18n/context';
import {
  getShareHook,
  buildTwitterIntent,
  DEFAULT_APP_URL,
} from '@/lib/share-intent';

interface ShareButtonProps {
  score: number;
  sessionId: string;
}

export function ShareButton({ score, sessionId }: ShareButtonProps) {
  const { t, messages } = useI18n();
  const [copied, setCopied] = useState(false);
  const [downloadingCard, setDownloadingCard] = useState(false);

  const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL || DEFAULT_APP_URL}/result/${sessionId}`;

  const shareText = getShareHook(messages.share.hooks, score);

  const handleDownloadCard = async () => {
    setDownloadingCard(true);
    try {
      Analytics.trackShare('share-card');
      const response = await fetch(`/api/share-card/${sessionId}`);
      if (!response.ok) throw new Error('Failed to generate share card');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `photomatchdestiny-${score}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Download share card failed:', err);
    } finally {
      setDownloadingCard(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  const handleShare = (platform: string) => {
    Analytics.trackShare(platform);

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(shareText);

    let shareLink = '';

    switch (platform) {
      case 'twitter':
        shareLink = buildTwitterIntent(shareText, shareUrl);
        break;

      case 'facebook':
        shareLink = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        break;

      case 'linkedin':
        shareLink = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
        break;

      case 'whatsapp':
        shareLink = `https://wa.me/?text=${encodedText}%20${encodedUrl}`;
        break;

      default:
        return;
    }

    window.open(shareLink, '_blank', 'width=600,height=400');
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: t('share.nativeTitle'),
          text: shareText,
          url: shareUrl,
        });
        Analytics.trackShare('native');
      } catch (err) {
        console.error('Share failed:', err);
      }
    }
  };

  return (
    <Dialog>
      <DialogTrigger>
        <Button variant="outline" className="gap-2">
          <Share2 className="h-4 w-4" />
          {t('share.buttonLabel')}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('share.dialogTitle')}</DialogTitle>
          <DialogDescription>
            {t('share.dialogDesc')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Post to X — primary CTA (main growth channel) */}
          <Button
            variant="default"
            className="w-full gap-2 bg-black text-white hover:bg-gray-800"
            onClick={() => handleShare('twitter')}
          >
            <span className="text-base font-bold">𝕏</span>
            {t('share.postToX')}
          </Button>

          {/* Download share card */}
          <Button
            variant="outline"
            className="w-full gap-2"
            onClick={handleDownloadCard}
            disabled={downloadingCard}
          >
            {downloadingCard ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                {t('share.generatingCard')}
              </>
            ) : (
              <>
                <ImageDown className="h-4 w-4" />
                {t('share.saveCard')}
              </>
            )}
          </Button>

          <p className="text-center text-xs text-gray-400">
            {t('share.cardTip')}
          </p>

          {/* Copy link */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={shareUrl}
              readOnly
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <Button
              size="sm"
              onClick={handleCopyLink}
              variant={copied ? 'default' : 'outline'}
              className="gap-2"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  {t('share.copied')}
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  {t('share.copy')}
                </>
              )}
            </Button>
          </div>

          {/* Other social platforms */}
          <div className="grid grid-cols-2 gap-2">
            {/* Facebook */}
            <Button
              variant="outline"
              className="justify-start gap-2"
              onClick={() => handleShare('facebook')}
            >
              <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-600 text-white">
                f
              </div>
              {t('share.facebook')}
            </Button>

            {/* WhatsApp */}
            <Button
              variant="outline"
              className="justify-start gap-2"
              onClick={() => handleShare('whatsapp')}
            >
              <div className="flex h-6 w-6 items-center justify-center rounded bg-green-500 text-white">
                W
              </div>
              {t('share.whatsapp')}
            </Button>

            {/* LinkedIn */}
            <Button
              variant="outline"
              className="justify-start gap-2"
              onClick={() => handleShare('linkedin')}
            >
              <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-700 text-white">
                in
              </div>
              {t('share.linkedin')}
            </Button>
          </div>

          {/* Native share (mobile) */}
          {typeof window !== 'undefined' && 'share' in navigator && (
            <Button
              variant="default"
              className="w-full gap-2"
              onClick={handleNativeShare}
            >
              <Share2 className="h-4 w-4" />
              {t('share.moreOptions')}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
