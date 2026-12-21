import { useState } from 'react';
import { Bot, Loader2, MessageCircle, Send, X } from 'lucide-react';
import type { Product } from '../types';
import { buildWhatsAppUrl, formatIdr, getAvailableStock, getDefaultVariant } from '../utils/commerce';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  recommendedIds?: string[];
  isError?: boolean;
}

interface AiAssistantDrawerProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onViewDetail: (productId: string) => void;
}

const QUICK_PROMPTS = [
  'Laptop ASUS untuk kerja & kuliah budget di bawah Rp15 juta?',
  'Rekomendasi laptop gaming RTX 5070 dan monitor OLED?',
  'Perangkat kantor ASUS untuk pengadaan 10 unit?',
];

export function AiAssistantDrawer({
  open,
  products,
  onClose,
  onViewDetail,
}: AiAssistantDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Halo, saya Asisten Belanja Pusat Komputer. Saya hanya merekomendasikan produk dari katalog terverifikasi ASUS kami. Apa kebutuhan atau kisaran budget Anda?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const nextHistory: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const catalogPayload = products.map((p) => {
        const v = getDefaultVariant(p);
        return {
          id: p.id,
          name: p.name,
          family: p.family,
          category: p.category,
          sku: v.sku,
          priceIdr: v.priceIdr,
          stock: getAvailableStock(v),
          shortSpecs: p.shortSpecs,
        };
      });

      const response = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          catalog: catalogPayload,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: data.error || 'Tidak dapat terhubung ke layanan asisten AI saat ini.',
            isError: true,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: data.reply,
            recommendedIds: Array.isArray(data.recommendedIds) ? data.recommendedIds : [],
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Koneksi ke server asisten terputus. Silakan coba lagi beberapa saat.',
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Asisten Belanja AI">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5E5E5] bg-[#111111] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Bot className="h-5 w-5 text-[#FF6B00]" />
            <div>
              <h2 className="text-sm font-semibold">Asisten Belanja AI</h2>
              <p className="text-[11px] text-white/65">Berbasis katalog terverifikasi Pusat Komputer</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup asisten AI"
            className="p-1 text-white/70 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((msg, i) => (
            <div
              key={`${msg.role}-${i}`}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-lg px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#111111] text-white'
                    : msg.isError
                      ? 'border border-[#D92D20]/30 bg-[#D92D20]/10 text-[#991B1B]'
                      : 'bg-[#F5F5F5] text-[#111111]'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>
              </div>
              {msg.recommendedIds && msg.recommendedIds.length > 0 && (
                <div className="mt-2 flex w-full max-w-[90%] flex-col gap-1.5">
                  {msg.recommendedIds.slice(0, 3).map((pid) => {
                    const p = products.find((item) => item.id === pid);
                    if (!p) return null;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onViewDetail(p.id);
                        }}
                        className="flex items-center justify-between rounded-md border border-[#E5E5E5] bg-white px-3 py-2 text-left text-xs transition-colors hover:border-[#FF6B00]"
                      >
                        <span className="truncate font-semibold text-[#111111]">{p.name}</span>
                        <span className="ml-2 shrink-0 font-mono text-[#FF6B00] tabular-nums">
                          {formatIdr(getDefaultVariant(p).priceIdr)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#666666]">
              <Loader2 className="h-4 w-4 animate-spin text-[#FF6B00]" />
              <span>Mencari rekomendasi dari katalog...</span>
            </div>
          )}
        </div>

        <div className="border-t border-[#E5E5E5] bg-white p-4">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(qp)}
                className="rounded-md border border-[#E5E5E5] px-2.5 py-1 text-[11px] text-[#444444] hover:border-[#111111] hover:text-[#111111]"
              >
                {qp}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex gap-2"
          >
            <label htmlFor="ai-prompt" className="sr-only">
              Pertanyaan untuk asisten AI
            </label>
            <input
              id="ai-prompt"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis kebutuhan laptop atau budget..."
              className="h-10 flex-1 rounded-md border border-[#E5E5E5] px-3 text-sm focus:border-[#111111] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Kirim pertanyaan"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#FF6B00] text-white hover:bg-[#E55E00] disabled:bg-[#CCCCCC]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

          <a
            href={buildWhatsAppUrl('Halo Pusat Komputer, saya ingin konsultasi pembelian dengan tim sales.')}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#555555] hover:text-[#16834A]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#16834A]" />
            Lanjutkan konsultasi dengan manusia via WhatsApp
          </a>
        </div>
      </aside>
    </div>
  );
}
