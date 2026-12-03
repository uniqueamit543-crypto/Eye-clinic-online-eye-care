import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Send, RotateCcw, Calendar, ShoppingBag, MessageSquare } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface EyeCareChatbotProps {
  compact?: boolean;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hello. Ask me any question about open appointment slots, clinic doctors (including Dr. Jairaj Shah and Dr. Abishek Raut), reading prescription values, or choosing frames and lenses.'
};

const QUICK_PROMPTS = [
  'Which appointment slots are open?',
  'Explain SPH, CYL, and AXIS',
  'Best lenses for computer eye strain',
  'Frames in stock under ₹3,000'
];

export const EyeCareChatbot: React.FC<EyeCareChatbotProps> = ({ compact = false }) => {
  const {
    doctors,
    slots,
    products,
    appointments,
    prescriptions,
    currentUser,
    currentRole,
    setActiveView,
    setActiveModal
  } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  // Ground AI replies in live clinic state
  const clinicContext = useMemo(() => {
    const doctorLines = doctors
      .map(d => `- ${d.name} (${d.shift} Shift, ${d.room}): ${d.specialty}`)
      .join('\n');

    const slotLines = slots
      .map(s => {
        const open = Math.max(0, s.maxCapacity - s.bookedCount);
        return `- ${s.shift} ${s.time}: ${open} of ${s.maxCapacity} slots open`;
      })
      .join('\n');

    const productLines = products
      .slice(0, 12)
      .map(
        p =>
          `- ${p.name} by ${p.brand} (${p.category}, ${p.frameShape}, ${p.frameMaterial}): ₹${p.price} — ${
            p.inStock ? `${p.stockCount} in stock` : 'Out of stock'
          }`
      )
      .join('\n');

    return [
      `Signed-in User: ${currentUser?.name || 'Guest'} (Role: ${currentRole})`,
      `Clinic Stats: ${appointments.length} total appointments, ${prescriptions.length} issued prescriptions`,
      `Doctors:\n${doctorLines}`,
      `Slot Availability:\n${slotLines}`,
      `Eyewear Catalogue:\n${productLines}`,
      `Lens Add-ons: Zero Power Blue-Cut (₹0), Standard Anti-Glare (+₹600), Blue-Light + UV (+₹1,200), Thin High-Index 1.67 (+₹2,200), Progressive Multifocal (+₹3,500)`,
      `Payments: UPI QR / GPay / PhonePe / Paytm / BHIM and Cash on Delivery`
    ].join('\n\n');
  }, [doctors, slots, products, appointments.length, prescriptions.length, currentUser?.name, currentRole]);

  const getStaticClinicReference = (queryText: string): string => {
    const q = queryText.toLowerCase();
    const lines: string[] = [];

    if (
      q.includes('sph') ||
      q.includes('cyl') ||
      q.includes('axis') ||
      q.includes('add') ||
      q.includes('pd') ||
      q.includes('prescription') ||
      q.includes('power') ||
      q.includes('number')
    ) {
      lines.push(
        'Prescription Terms Guide:',
        '• SPH (Sphere): Main lens power in diopters. Minus (-) corrects nearsightedness (myopia); plus (+) corrects farsightedness (hyperopia).',
        '• CYL (Cylinder): Lens power needed to correct astigmatism caused by uneven corneal curvature.',
        '• AXIS: Orientation angle (1° to 180°) showing where the cylinder power is positioned.',
        '• ADD: Extra magnifying power in the lower lens for reading or near work (bifocals/progressives).',
        '• PD (Pupillary Distance): Distance in millimeters between pupil centers so optical centers align accurately.'
      );
    }

    if (q.includes('slot') || q.includes('appoint') || q.includes('book') || q.includes('open') || q.includes('time') || q.includes('today')) {
      const openSlots = slots
        .map(s => ({ ...s, open: Math.max(0, s.maxCapacity - s.bookedCount) }))
        .filter(s => s.open > 0);
      lines.push(
        openSlots.length > 0
          ? `Open Appointment Slots (${openSlots.length} available):\n` +
              openSlots.map(s => `• ${s.shift} — ${s.time} (${s.open} of ${s.maxCapacity} open)`).join('\n')
          : 'All current slots are full. Please check back or call 9540295833.'
      );
    }

    if (q.includes('doctor') || q.includes('jairaj') || q.includes('abishek') || q.includes('shift') || q.includes('room')) {
      lines.push(
        'Clinic Doctors:\n' +
          doctors.map(d => `• ${d.name} (${d.shift} Shift, ${d.room}) — ${d.specialty}`).join('\n')
      );
    }

    if (q.includes('computer') || q.includes('strain') || q.includes('blue') || q.includes('lens') || q.includes('glare') || q.includes('uv') || q.includes('progressive')) {
      lines.push(
        'Recommended Lenses & Coatings:',
        '• Zero Power Blue-Cut (₹0 add-on) or Blue-Light + UV (+₹1,200) to filter harsh screen glare.',
        '• Standard Anti-Glare (+₹600) for clearer contrast under indoor lighting.',
        '• Thin High-Index 1.67 (+₹2,200) for higher powers, or Progressive Multifocal (+₹3,500) for near + distance.'
      );
    }

    if (q.includes('frame') || q.includes('glass') || q.includes('stock') || q.includes('price') || q.includes('3,000') || q.includes('3000') || q.includes('eyewear') || q.includes('buy')) {
      const wantUnder3k = q.includes('3,000') || q.includes('3000') || q.includes('cheap') || q.includes('budget');
      const matching = products.filter(p => p.inStock && (!wantUnder3k || p.price <= 3000));
      lines.push(
        matching.length > 0
          ? `Available Frames${wantUnder3k ? ' Under ₹3,000' : ''}:\n` +
              matching
                .slice(0, 6)
                .map(p => `• ${p.name} (${p.brand}, ${p.frameShape}) — ₹${p.price} (${p.stockCount} in stock)`)
                .join('\n')
          : 'No matching in-stock frames found right now.'
      );
    }

    if (q.includes('pay') || q.includes('upi') || q.includes('cod') || q.includes('cash') || q.includes('address') || q.includes('contact') || q.includes('phone') || q.includes('help')) {
      lines.push(
        'Clinic Location & Payments:',
        '• Address: EyeClinic, Noida Sector 29 · Helpline: 9540295833',
        '• Payments: UPI QR (GPay / PhonePe / Paytm / BHIM) and Cash on Delivery (COD).'
      );
    }

    if (lines.length === 0) {
      const totalOpen = slots.reduce((sum, s) => sum + Math.max(0, s.maxCapacity - s.bookedCount), 0);
      lines.push(
        `EyeClinic Quick Reference (Noida Sector 29 · Helpline: 9540295833):`,
        `• Doctors: ${doctors.map(d => `${d.name} (${d.shift})`).join(', ')}`,
        `• Open Slots: ${totalOpen} spots currently open across ${slots.length} time windows`,
        `• Eyewear Store: ${products.filter(p => p.inStock).length} frames in stock (UPI QR & Cash on Delivery supported)`,
        'Ask about open slots, doctors, SPH/CYL/AXIS, computer lenses, payment options, or frames under ₹3,000.'
      );
    }

    return lines.join('\n\n');
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError('');
    setLastFailedPrompt(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed
    };

    const assistantId = `assistant-${Date.now()}`;
    const nextHistory = [...messages, userMsg];

    setMessages([...nextHistory, { id: assistantId, role: 'assistant', content: '' }]);
    setInput('');
    setLoading(true);

    const requestBody = JSON.stringify({
      messages: nextHistory
        .filter(m => m.id !== 'welcome')
        .map(m => ({ role: m.role, content: m.content })),
      clinicContext
    });

    try {
      const rawBase = import.meta.env.BASE_URL || '/';
      const apiBase = rawBase.startsWith('/') && rawBase !== '/' ? rawBase : '/';
      const streamUrl = `${apiBase}api/chat/stream`.replace(/\/{2,}/g, '/');
      const chatUrl = `${apiBase}api/chat`.replace(/\/{2,}/g, '/');

      let res = await fetch(streamUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: requestBody
      });

      let contentType = res.headers.get('content-type') || '';

      // If SSE stream endpoint is available, read live token chunks
      if (res.ok && contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split('\n\n');
          buffer = events.pop() || '';

          for (const evt of events) {
            const line = evt
              .split('\n')
              .find(l => l.startsWith('data:'));
            if (!line) continue;

            const jsonStr = line.slice(5).trim();
            if (!jsonStr) continue;

            try {
              const payload = JSON.parse(jsonStr);
              if (payload.error) {
                throw new Error(String(payload.error));
              }
              if (typeof payload.delta === 'string' && payload.delta.length > 0) {
                accumulated += payload.delta;
                setMessages(prev =>
                  prev.map(m => (m.id === assistantId ? { ...m, content: accumulated } : m))
                );
              }
            } catch (parseErr) {
              if (parseErr instanceof Error && parseErr.message !== 'Unexpected end of JSON input') {
                throw parseErr;
              }
            }
          }
        }

        if (!accumulated.trim()) {
          throw new Error('No response was returned by the assistant.');
        }
        return;
      }

      // If /api/chat/stream returned 404/405 or non-JSON, try /api/chat before failing
      if (res.status === 404 || res.status === 405 || !contentType.includes('application/json')) {
        res = await fetch(chatUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestBody
        });
        contentType = res.headers.get('content-type') || '';
      }

      // If AI Studio preview server is warming up, wait briefly and retry once
      if (!contentType.includes('application/json') && contentType.includes('text/html')) {
        const htmlSnippet = await res.text();
        if (htmlSnippet.includes('Starting Server')) {
          await new Promise(resolve => setTimeout(resolve, 2500));
          res = await fetch(chatUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: requestBody
          });
          contentType = res.headers.get('content-type') || '';
        } else if (
          res.status === 404 ||
          res.status === 405 ||
          window.location.hostname.endsWith('github.io')
        ) {
          const localAnswer = getStaticClinicReference(trimmed);
          setMessages(prev =>
            prev.map(m => (m.id === assistantId ? { ...m, content: localAnswer } : m))
          );
          return;
        }
      }

      // On static hosting (e.g. GitHub Pages) where /api/chat returns 404/405 without HTML body
      if (!contentType.includes('application/json') && (res.status === 404 || res.status === 405)) {
        const localAnswer = getStaticClinicReference(trimmed);
        setMessages(prev =>
          prev.map(m => (m.id === assistantId ? { ...m, content: localAnswer } : m))
        );
        return;
      }

      if (!contentType.includes('application/json')) {
        throw new Error(
          'Live AI chat (/api/chat) is temporarily unreachable. Please retry in a moment.'
        );
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Request failed (${res.status}).`);
      }

      const replyText = typeof data?.reply === 'string' ? data.reply.trim() : '';
      if (!replyText) {
        throw new Error('No response was returned by the assistant.');
      }

      setMessages(prev =>
        prev.map(m => (m.id === assistantId ? { ...m, content: replyText } : m))
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to connect to the AI assistant right now.';
      // Remove empty assistant placeholder if nothing streamed
      setMessages(prev => prev.filter(m => m.id !== assistantId || m.content.trim().length > 0));
      setError(message);
      setLastFailedPrompt(trimmed);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleClear = () => {
    setMessages([INITIAL_MESSAGE]);
    setError('');
    setLastFailedPrompt(null);
  };

  return (
    <div className="space-y-4">
      {!compact && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">AI EyeCare Assistant</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Ask live questions about open slots, doctors, prescription values, or eyewear stock
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('catalogue')}
              className="px-3 min-h-[38px] rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-slate-500" />
              <span>Browse Frames</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('book-appointment')}
              className="px-3 min-h-[38px] rounded-md bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Exam</span>
            </button>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
        {/* Card Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <MessageSquare className="w-4 h-4 text-teal-700 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 truncate">
                {compact ? 'AI EyeCare Chatbot' : 'Clinic & Optical Chat'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {compact && (
              <button
                type="button"
                onClick={() => setActiveView('assistant')}
                className="text-xs font-medium text-teal-700 hover:text-teal-800 cursor-pointer whitespace-nowrap px-2 py-1"
              >
                Full View
              </button>
            )}
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-600 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Quick Prompt Bar */}
        <div className="px-4 sm:px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto">
          {QUICK_PROMPTS.map(prompt => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => sendMessage(prompt)}
              className="px-3 min-h-[34px] rounded-md border border-slate-200 bg-white hover:border-teal-700 hover:text-teal-800 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Messages Area */}
        <div
          ref={scrollRef}
          className={`p-4 sm:p-5 space-y-3 overflow-y-auto ${
            compact ? 'h-72 sm:h-80' : 'h-[400px] sm:h-[460px]'
          }`}
        >
          {messages.map(msg => {
            const isUser = msg.role === 'user';
            if (!isUser && !msg.content && loading) {
              return (
                <div key={msg.id} className="flex justify-start">
                  <div className="bg-slate-50 border border-slate-200 text-slate-500 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm">
                    Thinking...
                  </div>
                </div>
              );
            }
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-800'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}

          {error && (
            <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-700 flex flex-wrap items-center justify-between gap-2">
              <span>{error}</span>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => sendMessage(lastFailedPrompt)}
                  className="px-2.5 py-1 rounded border border-rose-300 bg-white hover:bg-rose-100 text-rose-800 font-semibold cursor-pointer shrink-0"
                >
                  Retry
                </button>
              )}
            </div>
          )}
        </div>

        {/* Composer Form */}
        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 border-t border-slate-200 bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask about open slots, doctors, frames, or eye care..."
            disabled={loading}
            className="flex-1 min-w-0 px-3.5 min-h-[42px] text-xs sm:text-sm rounded-md border border-slate-300 focus:border-teal-700 outline-hidden bg-white disabled:bg-slate-50"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 min-h-[42px] rounded-md bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>

        <div className="px-4 sm:px-5 py-2 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500">
          Informational guidance only — book an in-person exam for clinical diagnosis or power prescriptions.
        </div>
      </div>
    </div>
  );
};
