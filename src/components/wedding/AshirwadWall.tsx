import { useEffect, useState, type FormEvent } from 'react';
import { Bell, Gift, Heart, MessageCircleHeart, Send, Sparkles } from 'lucide-react';
import type { BlessingEntry } from '@/types/rishta';
import { SHAGUN_GIFTS } from '@/lib/constants';
import { addBlessing, getSyncModeLabel, subscribeToBlessings } from '@/lib/firebase';
import { sfx } from '@/lib/audio';
import { Win98Window } from '@/components/ui/Win98Window';

export interface AshirwadWallProps {
  weddingId: string;
  onShowerPetals: () => void;
}

export function AshirwadWall({ weddingId, onShowerPetals }: AshirwadWallProps) {
  const [entries, setEntries] = useState<BlessingEntry[]>([]);
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [selectedGift, setSelectedGift] = useState<string>(SHAGUN_GIFTS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [bellCount, setBellCount] = useState(0);
  const [bellRinging, setBellRinging] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const syncLabel = getSyncModeLabel();

  useEffect(() => {
    const unsubscribe = subscribeToBlessings(weddingId, (list) => {
      setEntries(Array.isArray(list) ? list : []);
    });
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [weddingId]);

  const showTempFeedback = (text: string) => {
    setFeedback(text);
    window.setTimeout(() => {
      setFeedback((prev) => (prev === text ? null : prev));
    }, 3200);
  };

  const handleRingBell = () => {
    sfx.playTempleBell();
    setBellCount((c) => c + 1);
    setBellRinging(true);
    window.setTimeout(() => setBellRinging(false), 600);
  };

  const handleShower = () => {
    sfx.playClick();
    onShowerPetals();
    showTempFeedback('Marigold petals showered on the mandap!');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanAuthor = author.trim() || 'Anonymous Relative';
    const cleanMessage = message.trim();
    if (!cleanMessage) {
      setErrorMsg('Please write a blessing before dropping the shagun envelope!');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await addBlessing(weddingId, {
        author: cleanAuthor,
        message: cleanMessage,
        shagunGift: selectedGift,
      });
      setEntries((prev) =>
        prev.some((item) => item.id === saved.id) ? prev : [saved, ...prev]
      );
      sfx.playWin98Ding();
      setMessage('');
      setAuthor('');
      showTempFeedback(`Ashirwad & "${selectedGift}" added to the wall!`);
    } catch {
      setErrorMsg('Could not save blessing right now. Please try again!');
    } finally {
      setSubmitting(false);
    }
  };

  const sortedEntries = [...entries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <Win98Window
      title="ASHIRWAD_WALL.EXE — Public Guestbook & Shagun Desk"
      variant="maroon"
      badge={syncLabel}
      className="w-full"
      bodyClassName="p-3 sm:p-5 space-y-5"
    >
      {/* Celebratory Action Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#5B0A1E] text-[#FFF4E0] border-2 border-[#FFC83D] rounded-sm p-3.5">
        <div>
          <h3 className="font-display text-2xl text-[#FFC83D] flex items-center gap-2">
            <MessageCircleHeart className="w-5 h-5 text-[#FF2E88] shrink-0" aria-hidden="true" />
            <span>Bless This Digital Union</span>
          </h3>
          <p className="text-xs sm:text-sm text-[#FCE7C4]">
            Shower marigold petals, ring the shaadi bell, and drop a hilarious shagun gift!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleShower}
            className="btn-gold rounded-sm px-3.5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Shower Petals</span>
          </button>

          <button
            type="button"
            onClick={handleRingBell}
            className="btn-shaadi rounded-sm px-3.5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
          >
            <Bell
              className={`w-4 h-4 shrink-0 transition-transform ${
                bellRinging ? 'rotate-12 scale-125' : ''
              }`}
              aria-hidden="true"
            />
            <span>
              Ring Shaadi Bell{bellCount > 0 ? ` (${bellCount})` : ''}
            </span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className="bg-[#E8F5E9] border-2 border-[#2E7D32] text-[#1B5E20] px-3 py-2 text-xs sm:text-sm font-semibold rounded-sm"
          role="status"
        >
          {feedback}
        </div>
      )}

      {/* Blessing Submission Form */}
      <form
        onSubmit={handleSubmit}
        className="patrika-card p-4 sm:p-5 space-y-4 rounded-sm"
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h4 className="font-display text-xl text-[#5B0A1E] flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#D99B16] shrink-0" aria-hidden="true" />
            <span>Leave a Blessing &amp; Shagun Envelope</span>
          </h4>
          <span className="text-[11px] font-exe text-[#7A142D]">
            SYNC: {syncLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="block text-xs font-bold uppercase tracking-wider text-[#5B0A1E] mb-1">
              Your Name / Relative Title
            </span>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              maxLength={60}
              placeholder="e.g., Mausaji from Bhopal"
              className="win98-inset w-full px-3 py-2 text-sm text-[#111] focus:outline-none focus:ring-2 focus:ring-[#FF2E88]"
            />
          </label>

          <div className="block">
            <span className="block text-xs font-bold uppercase tracking-wider text-[#5B0A1E] mb-1">
              Selected Shagun Gift
            </span>
            <div className="win98-inset px-3 py-2 text-sm font-semibold text-[#5B0A1E] bg-[#FFF9EE] truncate">
              {selectedGift}
            </div>
          </div>
        </div>

        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-[#5B0A1E] mb-1.5">
            Pick a Shagun Gift
          </span>
          <div className="flex flex-wrap gap-2">
            {SHAGUN_GIFTS.map((gift) => {
              const active = selectedGift === gift;
              return (
                <button
                  key={gift}
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setSelectedGift(gift);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[#5B0A1E] text-[#FFC83D] border-[#FFC83D] shadow-sm'
                      : 'bg-[#FFF9EE] text-[#4A1220] border-[#D99B16]/70 hover:bg-[#FCE7C4]'
                  }`}
                >
                  {gift}
                </button>
              );
            })}
          </div>
        </div>

        <label className="block">
          <span className="block text-xs font-bold uppercase tracking-wider text-[#5B0A1E] mb-1">
            Ashirwad Message
          </span>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            maxLength={320}
            placeholder="May their batteries never hit 14% during viva..."
            className="win98-inset w-full px-3 py-2 text-sm text-[#111] resize-y focus:outline-none focus:ring-2 focus:ring-[#FF2E88]"
          />
        </label>

        {errorMsg && (
          <p className="text-xs font-semibold text-[#C62828]" role="alert">
            {errorMsg}
          </p>
        )}

        <div className="flex items-center justify-between flex-wrap gap-3">
          <span className="text-[11px] text-[#7A142D]">
            {message.length}/320 characters
          </span>
          <button
            type="submit"
            disabled={submitting}
            className="btn-shaadi rounded-sm px-5 py-2 text-sm inline-flex items-center gap-2"
          >
            <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{submitting ? 'Dropping Envelope...' : 'Send Ashirwad'}</span>
          </button>
        </div>
      </form>

      {/* Live Blessings List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-exe text-xl text-[#5B0A1E] tracking-wide">
            BLESSINGS RECEIVED ({sortedEntries.length})
          </h4>
        </div>

        {sortedEntries.length === 0 ? (
          <div className="win98-inset p-6 text-center bg-[#FFF9EE]">
            <Heart className="w-7 h-7 text-[#FF2E88]/60 mx-auto mb-2" aria-hidden="true" />
            <p className="font-aunty text-base text-[#5B0A1E]">
              No blessings yet! Be the first relative to drop a shagun envelope.
            </p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {sortedEntries.map((entry) => {
              const formattedDate = (() => {
                try {
                  return new Date(entry.createdAt).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                } catch {
                  return '';
                }
              })();
              return (
                <li
                  key={entry.id}
                  className="bg-[#FFF9EE] border-2 border-[#D99B16]/70 rounded-sm p-3.5 shadow-sm flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span className="font-bold text-sm text-[#5B0A1E] break-words">
                        {entry.author}
                      </span>
                      <span className="text-[10px] font-exe text-[#7A142D] shrink-0">
                        {formattedDate}
                      </span>
                    </div>
                    <p className="font-aunty text-sm text-[#3D0513] leading-relaxed break-words">
                      “{entry.message}”
                    </p>
                  </div>
                  <div className="pt-1 border-t border-dotted border-[#D99B16]/50">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE7C4] border border-[#D99B16] px-2.5 py-0.5 text-[11px] font-semibold text-[#5B0A1E]">
                      <Gift className="w-3 h-3 text-[#CC1666] shrink-0" aria-hidden="true" />
                      <span>{entry.shagunGift}</span>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Win98Window>
  );
}

export default AshirwadWall;
