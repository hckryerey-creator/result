'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

const serverIp = process.env.NEXT_PUBLIC_SERVER_IP || 'play.zerraland.net';

export function CopyIpButton() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(serverIp);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button type="button" onClick={handleCopy} className="sand-button min-w-[180px]">
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {copied ? 'Скопировано' : 'Копировать IP'}
    </button>
  );
}
