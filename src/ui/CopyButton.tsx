import { useEffect, useState } from 'react';
import { useI18n } from '@/i18n';

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // The offline file has no clipboard access in some browsers, so fall back to a selection.
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const done = document.execCommand('copy');
    area.remove();
    return done;
  }
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const { t } = useI18n();
  const [result, setResult] = useState<'copied' | 'copy_failed' | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => {
      setResult(null);
    }, 1800);
    return () => {
      clearTimeout(timer);
    };
  }, [result]);

  return (
    <button
      type="button"
      className="button small"
      title={label}
      onClick={() =>
        void copy(text).then((done) => {
          setResult(done ? 'copied' : 'copy_failed');
        })
      }
    >
      <span className="sr-only">{label}: </span>
      <span aria-live="polite">{result ? t(result) : text}</span>
    </button>
  );
}
