import React, { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Copy,
  Link2,
  Loader2,
  Radio,
  Sparkles,
  UserPlus,
  Users,
  Wifi,
  WifiOff,
  AlertTriangle,
} from 'lucide-react';
import type { KundliResult, LaptopBiodata, RoomData } from '@/types/rishta';
import { MATCH_PROFILES } from '@/data/matchProfiles';
import { computeKundli } from '@/lib/kundli';
import {
  createSyncRoom,
  getSyncModeLabel,
  isFirebaseConfigured,
  joinSyncRoom,
  saveRoomResult,
  subscribeToRoom,
} from '@/lib/firebase';
import { encodePartnerQuickPayload } from '@/lib/sharePayload';
import { sfx } from '@/lib/audio';
import { Win98Window } from '@/components/ui/Win98Window';

interface RoomLobbyProps {
  userBiodata: LaptopBiodata;
  initialRoomCode?: string;
  initialHostPayload?: LaptopBiodata | null;
  onRoomReady: (result: KundliResult) => void;
}

export const RoomLobby: React.FC<RoomLobbyProps> = ({
  userBiodata,
  initialRoomCode,
  initialHostPayload,
  onRoomReady,
}) => {
  const [tab, setTab] = useState<'host' | 'join'>(initialRoomCode ? 'join' : 'host');
  const [hostRoom, setHostRoom] = useState<RoomData | null>(null);
  const [joinCode, setJoinCode] = useState<string>((initialRoomCode ?? '').toUpperCase().slice(0, 6));
  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);
  const [partnerJoinedName, setPartnerJoinedName] = useState<string | null>(null);

  const resolvedCodeRef = useRef<string | null>(null);
  const onRoomReadyRef = useRef(onRoomReady);
  onRoomReadyRef.current = onRoomReady;

  const firebaseLive = isFirebaseConfigured();
  const syncLabel = getSyncModeLabel();

  useEffect(() => {
    if (initialRoomCode) {
      setTab('join');
      setJoinCode(initialRoomCode.toUpperCase().slice(0, 6));
    }
  }, [initialRoomCode]);

  // Subscribe to hosted room updates so joining from another laptop/phone triggers match live
  useEffect(() => {
    if (!hostRoom?.code) return;
    const code = hostRoom.code;

    const unsubscribe = subscribeToRoom(code, (updated) => {
      if (!updated) return;
      if (updated.guest && resolvedCodeRef.current !== code) {
        resolvedCodeRef.current = code;
        setPartnerJoinedName(updated.guest.name);
        sfx.playTempleBell();
        const result = updated.result ?? computeKundli(updated.host, updated.guest, code);
        void saveRoomResult(code, result);
        onRoomReadyRef.current(result);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [hostRoom?.code]);

  const buildShareUrl = (code: string): string => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const payload = encodePartnerQuickPayload(userBiodata);
    return `${origin}/kundli?room=${encodeURIComponent(code)}&p=${encodeURIComponent(payload)}`;
  };

  const handleCreateRoom = async () => {
    sfx.unlock();
    sfx.playClick();
    setError(null);
    setPartnerJoinedName(null);
    resolvedCodeRef.current = null;
    setBusy(true);

    try {
      const room = await createSyncRoom(userBiodata);
      setHostRoom(room);
      sfx.playWin98Ding();
    } catch (err) {
      sfx.playWin98Error();
      setError(err instanceof Error ? err.message : 'Could not create rishta room. Please retry!');
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async (text: string, type: 'code' | 'link') => {
    sfx.playClick();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      window.setTimeout(() => setCopiedType(null), 1800);
    } catch {
      setError('Clipboard blocked — please select and copy manually.');
    }
  };

  const handleSimulateJoin = async () => {
    if (!hostRoom) return;
    sfx.unlock();
    sfx.playClick();
    setBusy(true);
    setError(null);

    try {
      const guest = MATCH_PROFILES[Math.floor(Math.random() * MATCH_PROFILES.length)];
      const joined = await joinSyncRoom(hostRoom.code, guest);
      const guestProfile = joined?.guest ?? guest;
      const result = computeKundli(hostRoom.host, guestProfile, hostRoom.code);

      if (resolvedCodeRef.current !== hostRoom.code) {
        resolvedCodeRef.current = hostRoom.code;
        setPartnerJoinedName(guestProfile.name);
        await saveRoomResult(hostRoom.code, result);
        sfx.playTempleBell();
        onRoomReadyRef.current(result);
      }
    } catch {
      const fallbackGuest = MATCH_PROFILES[0];
      const result = computeKundli(userBiodata, fallbackGuest, hostRoom.code);
      resolvedCodeRef.current = hostRoom.code;
      setPartnerJoinedName(fallbackGuest.name);
      sfx.playTempleBell();
      onRoomReadyRef.current(result);
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (code.length < 4) {
      sfx.unlock();
      sfx.playWin98Error();
      setError('Please enter a valid 6-character Rishta Room code.');
      return;
    }

    sfx.unlock();
    sfx.playClick();
    setBusy(true);
    setError(null);

    try {
      const joined = await joinSyncRoom(code, userBiodata);
      if (joined?.host) {
        const result = computeKundli(joined.host, userBiodata, code);
        await saveRoomResult(code, result);
        sfx.playTempleBell();
        onRoomReadyRef.current(result);
        return;
      }

      // Seamless cross-device fallback when someone scanned a host QR snapshot without Firebase
      if (initialHostPayload) {
        const result = computeKundli(initialHostPayload, userBiodata, code);
        sfx.playTempleBell();
        onRoomReadyRef.current(result);
        return;
      }

      sfx.playWin98Error();
      setError(
        `Room "${code}" not found in ${syncLabel}. Ask host to share the QR link or use the same browser tab/device.`
      );
    } catch {
      if (initialHostPayload) {
        const result = computeKundli(initialHostPayload, userBiodata, code);
        sfx.playTempleBell();
        onRoomReadyRef.current(result);
        return;
      }
      sfx.playWin98Error();
      setError('Unable to join room right now. Please try scanning the QR link again.');
    } finally {
      setBusy(false);
    }
  };

  const shareUrl = hostRoom ? buildShareUrl(hostRoom.code) : '';

  return (
    <Win98Window
      title="MANDAP_SYNC_LOBBY.EXE — Two-Laptop Live Match"
      variant="teal"
      badge={firebaseLive ? 'LIVE SYNC' : 'DEMO SYNC'}
      icon={<Users className="h-4 w-4 text-gold" />}
      className="w-full"
      bodyClassName="p-0"
    >
      <div className="patrika-card patrika-grain rounded-none border-0 shadow-none p-4 sm:p-6 space-y-5">
        {/* Subtle Sync Mode Status Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b-2 border-dashed border-gold-antique/40">
          <div>
            <h3 className="font-display text-2xl sm:text-3xl text-maroon leading-tight">
              Two-Laptop Rishta Room
            </h3>
            <p className="text-xs sm:text-sm text-maroon-soft">
              Scan the QR on a second laptop/phone or share the 6-character room code.
            </p>
          </div>
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-exe border self-start sm:self-center shrink-0 ${
              firebaseLive
                ? 'bg-emerald-100 text-emerald-950 border-emerald-600'
                : 'bg-amber-100 text-amber-950 border-amber-600'
            }`}
          >
            {firebaseLive ? (
              <Wifi className="h-3.5 w-3.5 text-emerald-700" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-amber-700" />
            )}
            <span>{syncLabel}</span>
          </div>
        </div>

        {/* Host / Join Tabs */}
        <div className="grid grid-cols-2 gap-2 max-w-md">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setTab('host');
              setError(null);
            }}
            className={`min-h-[44px] px-3 py-2 font-exe text-base sm:text-lg border-2 flex items-center justify-center gap-2 transition-all ${
              tab === 'host'
                ? 'bg-maroon text-gold border-gold shadow-sm'
                : 'win98-button border-win98-shadow text-maroon'
            }`}
          >
            <Radio className="h-4 w-4" />
            <span>Host Room</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setTab('join');
              setError(null);
            }}
            className={`min-h-[44px] px-3 py-2 font-exe text-base sm:text-lg border-2 flex items-center justify-center gap-2 transition-all ${
              tab === 'join'
                ? 'bg-maroon text-gold border-gold shadow-sm'
                : 'win98-button border-win98-shadow text-maroon'
            }`}
          >
            <UserPlus className="h-4 w-4" />
            <span>Join Room</span>
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 bg-red-100 border-2 border-red-600 text-red-900 px-3 py-2.5 text-xs sm:text-sm font-medium">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* HOST TAB */}
        {tab === 'host' && (
          <div className="space-y-4">
            {!hostRoom ? (
              <div className="patrika-inner-border p-5 sm:p-8 text-center space-y-4 bg-cream-warm/60">
                <div className="mx-auto w-14 h-14 rounded-full bg-maroon border-2 border-gold flex items-center justify-center text-gold shadow-md">
                  <Radio className="h-7 w-7" />
                </div>
                <div className="space-y-1 max-w-md mx-auto">
                  <p className="font-display text-xl sm:text-2xl text-maroon">
                    Ready to host as &ldquo;{userBiodata.name}&rdquo;?
                  </p>
                  <p className="text-xs sm:text-sm text-maroon-soft">
                    We&apos;ll generate a scannable QR code carrying your laptop&apos;s snapshot so any phone or judge&apos;s laptop can enter the mandap instantly.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCreateRoom}
                  className="btn-shaadi px-6 py-3 text-base sm:text-lg min-h-[48px] inline-flex items-center gap-2"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Opening Mandap...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 text-gold" />
                      <span>Create Rishta Room</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="patrika-inner-border p-4 sm:p-6 bg-cream/95 grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 items-center">
                {/* Scannable QR Code */}
                <div className="flex flex-col items-center">
                  <div className="p-3 bg-[#FFF4E0] border-4 border-gold shadow-patrika">
                    <QRCodeSVG
                      value={shareUrl}
                      size={188}
                      level="L"
                      bgColor="#FFF4E0"
                      fgColor="#3D0513"
                      includeMargin={false}
                    />
                  </div>
                  <span className="mt-2 font-exe text-xs text-maroon-soft uppercase tracking-wider">
                    Scan with partner phone / laptop
                  </span>
                </div>

                {/* Room Code + Radar + Actions */}
                <div className="space-y-4 text-center md:text-left min-w-0">
                  <div>
                    <p className="font-exe text-xs uppercase tracking-widest text-rani-deep">
                      Active Room Code
                    </p>
                    <div className="mt-1 inline-flex items-center gap-3 bg-maroon text-gold border-2 border-gold px-4 py-2 font-exe text-3xl sm:text-4xl tracking-[0.28em] shadow-md">
                      {hostRoom.code}
                    </div>
                  </div>

                  {/* Copy Buttons */}
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(hostRoom.code, 'code')}
                      className="win98-button px-3 py-1.5 text-sm sm:text-base flex items-center gap-1.5 min-h-[40px]"
                    >
                      {copiedType === 'code' ? (
                        <Check className="h-4 w-4 text-emerald-700" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      <span>{copiedType === 'code' ? 'Code Copied!' : 'Copy Code'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy(shareUrl, 'link')}
                      className="win98-button px-3 py-1.5 text-sm sm:text-base flex items-center gap-1.5 min-h-[40px]"
                    >
                      {copiedType === 'link' ? (
                        <Check className="h-4 w-4 text-emerald-700" />
                      ) : (
                        <Link2 className="h-4 w-4" />
                      )}
                      <span>{copiedType === 'link' ? 'Link Copied!' : 'Copy Invite Link'}</span>
                    </button>
                  </div>

                  {/* Pulsing Waiting Radar */}
                  <div className="flex items-center gap-3 bg-cream-warm border border-gold-antique/40 p-3">
                    <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
                      <span className="absolute inset-0 rounded-full bg-rani/30 animate-ping" />
                      <span className="relative w-4 h-4 rounded-full bg-rani border-2 border-gold" />
                    </div>
                    <div className="text-left min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-maroon leading-snug">
                        {partnerJoinedName
                          ? `${partnerJoinedName} entered the mandap! Launching Kundli...`
                          : 'Waiting for partner laptop to enter the mandap...'}
                      </p>
                      <p className="font-aunty text-[11px] text-maroon-soft">
                        QR link embeds your biodata so even offline phones can join instantly!
                      </p>
                    </div>
                  </div>

                  {/* Solo Demo Helper */}
                  <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleSimulateJoin}
                      className="btn-gold px-4 py-2 text-xs sm:text-sm min-h-[42px] inline-flex items-center gap-1.5"
                    >
                      <Users className="h-4 w-4" />
                      <span>Simulate Partner Join (Test)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        setHostRoom(null);
                        resolvedCodeRef.current = null;
                        setPartnerJoinedName(null);
                      }}
                      className="text-xs underline text-maroon-soft hover:text-maroon"
                    >
                      New Code
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* JOIN TAB */}
        {tab === 'join' && (
          <form onSubmit={handleJoinRoom} className="patrika-inner-border p-4 sm:p-6 bg-cream/95 space-y-4">
            {initialHostPayload && (
              <div className="flex items-start gap-3 bg-emerald-50 border-2 border-emerald-600 p-3 text-emerald-950">
                <Sparkles className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm">
                  <p className="font-bold">QR Snapshot Loaded!</p>
                  <p>
                    <strong>{initialHostPayload.name}</strong> ({initialHostPayload.gotra},{' '}
                    {initialHostPayload.ramGb}GB RAM) is waiting at the mandap for{' '}
                    <strong>{userBiodata.name}</strong>!
                  </p>
                </div>
              </div>
            )}

            <div className="max-w-md mx-auto text-center space-y-3">
              <label className="block space-y-2">
                <span className="block font-exe text-sm sm:text-base uppercase tracking-widest text-maroon-soft">
                  Enter 6-Character Room Code
                </span>
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
                  placeholder="A7B2K9"
                  maxLength={6}
                  autoCapitalize="characters"
                  className="win98-inset w-full px-4 py-3 text-center font-exe text-3xl sm:text-4xl tracking-[0.3em] uppercase text-maroon focus:outline-none focus:ring-2 focus:ring-rani"
                />
              </label>

              <button
                type="submit"
                disabled={busy}
                className="btn-shaadi w-full px-5 py-3 text-base sm:text-lg min-h-[48px] flex items-center justify-center gap-2"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Entering Mandap...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-5 w-5 text-gold" />
                    <span>Join Room</span>
                  </>
                )}
              </button>

              <p className="text-[11px] sm:text-xs text-maroon-soft font-aunty">
                Tip: Open the Host QR link directly on any phone — no Firebase setup needed for quick demos!
              </p>
            </div>
          </form>
        )}
      </div>
    </Win98Window>
  );
};
