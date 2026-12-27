import { useEffect, useState } from 'react';
import { Dices, Plus, X, ArrowRight, AlertCircle, Zap, BatteryCharging, Battery, Sparkles } from 'lucide-react';
import type { DeviceFormFactor, FrameSticker, GotraOS, LaptopBiodata } from '@/types/rishta';
import {
  EXPECTATION_OPTIONS,
  FLAW_OPTIONS,
  FORM_FACTOR_OPTIONS,
  GOTRA_OPTIONS,
  HOBBY_CHIPS,
} from '@/lib/constants';
import { detectDeviceInfo } from '@/lib/deviceInfo';
import { createId } from '@/lib/storage';
import { sfx } from '@/lib/audio';
import { DeviceSpecsBanner } from './DeviceSpecsBanner';
import { WebcamFrame } from './WebcamFrame';

export interface BiodataFormProps {
  initialBiodata: LaptopBiodata | null;
  onSubmit: (biodata: LaptopBiodata) => void;
}

const RANDOM_NAMES: { name: string; tagline: string }[] = [
  { name: 'Chintu Dell Inspiron', tagline: 'Simple sanskari boy. Needs charger after dinner.' },
  { name: 'Rani MacBook Air', tagline: 'Minimalist aesthetic, high maintenance adapters.' },
  { name: 'Bablu ThinkPad', tagline: 'Built like a tank. Loyal since 2018.' },
  { name: 'Raju Legion', tagline: 'Runs hot in love and Cyberpunk.' },
  { name: 'Pinky HP Pavilion', tagline: 'Bhopal topper in Chrome tab hoarding.' },
  { name: 'Munna Acer Nitro', tagline: 'Fan sounds like Baraat band, heart is gold.' },
  { name: 'Guddi Surface Pro', tagline: 'Detachable when relatives ask too many questions.' },
  { name: 'Pappu Chromebook', tagline: 'Lives on Wi-Fi and family blessings.' },
  { name: 'Tinku Asus ROG', tagline: 'RGB lighting matches the wedding mandap.' },
  { name: 'Bittu Ubuntu Box', tagline: 'Open-source dil, zero proprietary drama.' },
  { name: 'Sweetie IdeaPad', tagline: 'Quiet sleeper hit of the engineering hostel.' },
  { name: 'Bunty Latitude', tagline: 'Corporate kul, ready for settled battery life.' },
];

const CUSTOM_FLAW_VALUE = '__CUSTOM__';

function getAgeCommentary(age: number): string {
  if (age <= 1) return `${age} yr — Fresh out of box! Still smells like warranty.`;
  if (age <= 3) return `${age} yrs — Prime youth! Parents already checking biodatas.`;
  if (age <= 5) return `${age} yrs — Log kya kahenge? Urgent rishta season!`;
  if (age <= 7) return `${age} yrs — Settled veteran. Thermal paste check recommended.`;
  return `${age} yrs — Vintage Royal Heritage. Museum bhi rishta bhej raha hai.`;
}

export function BiodataForm({ initialBiodata, onSubmit }: BiodataFormProps) {
  const [name, setName] = useState(initialBiodata?.name ?? '');
  const [gotra, setGotra] = useState<GotraOS>(initialBiodata?.gotra ?? 'Windows');
  const [formFactor, setFormFactor] = useState<DeviceFormFactor>(
    initialBiodata?.formFactor ?? 'Laptop',
  );
  const [ageYears, setAgeYears] = useState<number>(initialBiodata?.ageYears ?? 4);
  const [tagline, setTagline] = useState(
    initialBiodata?.tagline ?? 'Loyal machine seeking stable Wi-Fi & warm power outlet.',
  );

  const [hobbies, setHobbies] = useState<string[]>(
    initialBiodata?.hobbies?.length ? initialBiodata.hobbies : [HOBBY_CHIPS[0], HOBBY_CHIPS[1]],
  );
  const [customHobby, setCustomHobby] = useState('');

  const initialFlawIsPreset =
    initialBiodata?.biggestFlaw ? FLAW_OPTIONS.includes(initialBiodata.biggestFlaw) : true;
  const [flawSelect, setFlawSelect] = useState<string>(
    initialBiodata?.biggestFlaw
      ? initialFlawIsPreset
        ? initialBiodata.biggestFlaw
        : CUSTOM_FLAW_VALUE
      : FLAW_OPTIONS[0],
  );
  const [customFlaw, setCustomFlaw] = useState(
    initialBiodata?.biggestFlaw && !initialFlawIsPreset ? initialBiodata.biggestFlaw : '',
  );

  const [expectation, setExpectation] = useState(
    initialBiodata?.expectation ?? EXPECTATION_OPTIONS[0],
  );
  const [dowryNote, setDowryNote] = useState(initialBiodata?.dowryNote ?? '');

  // Hardware specs
  const [cpuCores, setCpuCores] = useState<number>(initialBiodata?.cpuCores ?? 8);
  const [ramGb, setRamGb] = useState<number>(initialBiodata?.ramGb ?? 8);
  const [storageGb, setStorageGb] = useState<number>(initialBiodata?.storageGb ?? 512);
  const [screenSize, setScreenSize] = useState<string>(
    initialBiodata?.screenSize ?? '1536 × 864 (1.25x DPR)',
  );
  const [batteryLevel, setBatteryLevel] = useState<number>(initialBiodata?.batteryLevel ?? 72);
  const [batteryCharging, setBatteryCharging] = useState<boolean>(
    initialBiodata?.batteryCharging ?? false,
  );
  const [batterySupported, setBatterySupported] = useState<boolean>(
    initialBiodata?.batterySupported ?? true,
  );
  const [platformLabel, setPlatformLabel] = useState<string>(initialBiodata?.gotra ?? 'Windows');
  const [scanning, setScanning] = useState(false);

  // Visual identity
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(
    initialBiodata?.photoDataUrl ?? null,
  );
  const [photoPreset, setPhotoPreset] = useState<string>(
    initialBiodata?.photoPreset ?? 'classic-laptop',
  );
  const [photoIsLiveCapture, setPhotoIsLiveCapture] = useState<boolean>(
    initialBiodata?.photoIsLiveCapture ?? false,
  );
  const [photoConsentPublic, setPhotoConsentPublic] = useState<boolean>(
    initialBiodata?.photoConsentPublic ?? false,
  );
  const [frameSticker, setFrameSticker] = useState<FrameSticker>(
    initialBiodata?.frameSticker ?? 'garland',
  );

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const runDeviceScan = async (applySuggestions: boolean) => {
    setScanning(true);
    try {
      const info = await detectDeviceInfo();
      setCpuCores(info.cpuCores);
      setRamGb(info.ramGb);
      setScreenSize(info.screenSize);
      setBatteryLevel(info.batteryLevel);
      setBatteryCharging(info.batteryCharging);
      setBatterySupported(info.batterySupported);
      setPlatformLabel(info.platformLabel);
      if (applySuggestions) {
        setGotra(info.gotraSuggestion);
        setFormFactor(info.formFactorSuggestion);
      }
    } finally {
      setScanning(false);
    }
  };

  useEffect(() => {
    if (!initialBiodata) {
      void runDeviceScan(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRandomName = () => {
    sfx.unlock();
    sfx.playClick();
    const pick = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
    setName(pick.name);
    setTagline(pick.tagline);
    setErrorMessage(null);
  };

  const toggleHobby = (hobby: string) => {
    sfx.unlock();
    sfx.playClick();
    setHobbies((prev) =>
      prev.includes(hobby) ? prev.filter((item) => item !== hobby) : [...prev, hobby],
    );
  };

  const addCustomHobby = () => {
    const trimmed = customHobby.trim();
    if (!trimmed) return;
    sfx.unlock();
    sfx.playClick();
    if (!hobbies.includes(trimmed)) {
      setHobbies((prev) => [...prev, trimmed]);
    }
    setCustomHobby('');
  };

  const handlePhotoChange = (
    patch: Partial<
      Pick<
        LaptopBiodata,
        'photoDataUrl' | 'photoPreset' | 'photoIsLiveCapture' | 'photoConsentPublic' | 'frameSticker'
      >
    >,
  ) => {
    if ('photoDataUrl' in patch) setPhotoDataUrl(patch.photoDataUrl ?? null);
    if (patch.photoPreset !== undefined) setPhotoPreset(patch.photoPreset);
    if (patch.photoIsLiveCapture !== undefined) setPhotoIsLiveCapture(patch.photoIsLiveCapture);
    if (patch.photoConsentPublic !== undefined) setPhotoConsentPublic(patch.photoConsentPublic);
    if (patch.frameSticker !== undefined) setFrameSticker(patch.frameSticker);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sfx.unlock();

    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMessage('Bina naam ka rishta? Please give your laptop a cute name (or click Dice!).');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (hobbies.length === 0) {
      setErrorMessage('Pick at least 1 hobby so Sharmaji Aunty has something to judge!');
      return;
    }

    const resolvedFlaw = flawSelect === CUSTOM_FLAW_VALUE ? customFlaw.trim() : flawSelect;
    if (!resolvedFlaw) {
      setErrorMessage('Please confess your laptop’s biggest flaw — no biodata is flawless!');
      return;
    }

    const resolvedExpectation = expectation.trim() || EXPECTATION_OPTIONS[0];
    const resolvedTagline =
      tagline.trim() || 'Seeking stable Wi-Fi, clean fans, and lifelong charger support.';

    setErrorMessage(null);
    sfx.playClick();

    const payload: LaptopBiodata = {
      id: initialBiodata?.id ?? createId('bio'),
      name: trimmedName,
      gotra,
      formFactor,
      ageYears: Math.max(0, Math.min(15, Math.round(ageYears))),
      hobbies,
      biggestFlaw: resolvedFlaw,
      expectation: resolvedExpectation,
      dowryNote: dowryNote.trim() || undefined,
      tagline: resolvedTagline,
      cpuCores: Math.max(1, Math.min(256, Math.round(cpuCores) || 4)),
      ramGb: Math.max(1, Math.min(512, Math.round(ramGb) || 8)),
      storageGb: Math.max(16, Math.min(16384, Math.round(storageGb) || 256)),
      screenSize: screenSize.trim() || 'Unknown display',
      batteryLevel: Math.max(0, Math.min(100, Math.round(batteryLevel))),
      batteryCharging,
      batterySupported,
      photoDataUrl,
      photoPreset,
      photoIsLiveCapture,
      photoConsentPublic,
      frameSticker,
      createdAt: initialBiodata?.createdAt ?? new Date().toISOString(),
      source: 'user',
    };

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 w-full max-w-5xl mx-auto">
      {errorMessage && (
        <div
          role="alert"
          className="bg-rose-100 border-2 border-sindoor text-sindoor rounded-xl px-4 py-3 flex items-start gap-2.5 shadow-md"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="text-sm font-semibold">{errorMessage}</p>
        </div>
      )}

      {/* CHAPTER 1: Identity & Khandaan */}
      <section className="patrika-card patrika-grain rounded-2xl p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-gold-antique/50 pb-3">
          <div>
            <span className="font-exe text-sm tracking-widest uppercase text-rani-deep">
              Chapter 01 • Parichay
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-maroon leading-tight">
              Khandaan &amp; Identity
            </h2>
          </div>
          <button
            type="button"
            onClick={handleRandomName}
            className="btn-gold min-h-[44px] px-3.5 py-2 rounded-lg text-sm inline-flex items-center gap-2 shrink-0"
          >
            <Dices className="w-4 h-4" />
            <span>Random Desi Name</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="laptop-name" className="block text-sm font-bold text-maroon">
              Laptop Name *
            </label>
            <input
              id="laptop-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Chintu Dell Inspiron"
              className="win98-inset w-full min-h-[46px] px-3 text-base rounded-sm focus:outline-none focus:ring-2 focus:ring-rani"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="laptop-tagline" className="block text-sm font-bold text-maroon">
              Patrika One-Liner / Tagline
            </label>
            <input
              id="laptop-tagline"
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Simple, loyal, slightly overheated."
              className="win98-inset w-full min-h-[46px] px-3 text-sm sm:text-base rounded-sm focus:outline-none focus:ring-2 focus:ring-rani"
            />
          </div>
        </div>

        {/* Gotra Selection Cards */}
        <div className="space-y-2">
          <label className="block text-sm font-bold text-maroon">
            OS Gotra (Family Lineage)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {GOTRA_OPTIONS.map((opt) => {
              const selected = gotra === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    sfx.unlock();
                    sfx.playClick();
                    setGotra(opt.value);
                  }}
                  className={`min-h-[64px] text-left px-3 py-2.5 rounded-xl border-2 transition-all ${
                    selected
                      ? 'bg-maroon text-cream border-gold shadow-md scale-[1.01]'
                      : 'bg-cream/90 text-maroon-deep border-gold-antique/45 hover:border-rani hover:bg-cream-warm'
                  }`}
                >
                  <div className="font-bold text-sm leading-tight">{opt.value}</div>
                  <div
                    className={`text-[11px] leading-snug mt-0.5 ${
                      selected ? 'text-gold-pale' : 'text-maroon/70'
                    }`}
                  >
                    {opt.vibe}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Factor + Age Slider */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-maroon">Form Factor</label>
            <div className="flex flex-wrap gap-2">
              {FORM_FACTOR_OPTIONS.map((ff) => {
                const active = formFactor === ff;
                return (
                  <button
                    key={ff}
                    type="button"
                    onClick={() => {
                      sfx.unlock();
                      sfx.playClick();
                      setFormFactor(ff);
                    }}
                    className={`min-h-[44px] px-3.5 py-1.5 rounded-lg border-2 text-sm font-semibold transition-all ${
                      active
                        ? 'bg-rani text-cream border-gold shadow-sm'
                        : 'bg-cream text-maroon border-gold-antique/45 hover:bg-cream-warm'
                    }`}
                  >
                    {ff}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="laptop-age" className="text-sm font-bold text-maroon">
                Machine Age (Years)
              </label>
              <span className="px-2.5 py-0.5 rounded-full bg-maroon text-gold font-exe text-base">
                {ageYears} {ageYears === 1 ? 'yr' : 'yrs'}
              </span>
            </div>
            <input
              id="laptop-age"
              type="range"
              min={0}
              max={15}
              step={1}
              value={ageYears}
              onChange={(e) => setAgeYears(Number(e.target.value))}
              className="w-full h-3 accent-rani cursor-pointer"
            />
            <p className="font-aunty text-sm text-rani-deep leading-snug">
              &ldquo;{getAgeCommentary(ageYears)}&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* CHAPTER 2: Hardware Kundli */}
      <section className="space-y-4">
        <DeviceSpecsBanner
          cpuCores={cpuCores}
          ramGb={ramGb}
          screenSize={screenSize}
          batteryLevel={batteryLevel}
          batteryCharging={batteryCharging}
          batterySupported={batterySupported}
          platformLabel={platformLabel}
          scanning={scanning}
          onRescan={() => void runDeviceScan(false)}
        />

        <div className="patrika-card patrika-grain rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="border-b-2 border-dashed border-gold-antique/50 pb-2">
            <span className="font-exe text-sm tracking-widest uppercase text-rani-deep">
              Chapter 02 • Manual Override
            </span>
            <h2 className="font-display text-xl sm:text-2xl text-maroon leading-tight">
              Fine-Tune Hardware Specs (Relatives Will Verify!)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="space-y-1">
              <label htmlFor="spec-cpu" className="block text-xs font-bold uppercase text-maroon">
                CPU Cores
              </label>
              <input
                id="spec-cpu"
                type="number"
                min={1}
                max={256}
                value={cpuCores}
                onChange={(e) => setCpuCores(Number(e.target.value))}
                className="win98-inset w-full min-h-[44px] px-3 text-base rounded-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="spec-ram" className="block text-xs font-bold uppercase text-maroon">
                RAM (GB)
              </label>
              <input
                id="spec-ram"
                type="number"
                min={1}
                max={512}
                value={ramGb}
                onChange={(e) => setRamGb(Number(e.target.value))}
                className="win98-inset w-full min-h-[44px] px-3 text-base rounded-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="spec-storage" className="block text-xs font-bold uppercase text-maroon">
                Storage (GB)
              </label>
              <input
                id="spec-storage"
                type="number"
                min={16}
                max={16384}
                value={storageGb}
                onChange={(e) => setStorageGb(Number(e.target.value))}
                className="win98-inset w-full min-h-[44px] px-3 text-base rounded-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="spec-screen" className="block text-xs font-bold uppercase text-maroon">
                Screen Size
              </label>
              <input
                id="spec-screen"
                type="text"
                value={screenSize}
                onChange={(e) => setScreenSize(e.target.value)}
                className="win98-inset w-full min-h-[44px] px-3 text-sm rounded-sm"
              />
            </div>
          </div>

          <div
            className={`grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-4 items-center p-3.5 rounded-xl border-2 ${
              !batterySupported
                ? 'bg-amber-100/90 border-marigold-deep ring-2 ring-marigold/60'
                : 'bg-cream-warm/80 border-gold-antique/40'
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="spec-battery"
                  className="text-xs sm:text-sm font-bold text-maroon flex items-center gap-1.5"
                >
                  {batteryCharging ? (
                    <BatteryCharging className="w-4 h-4 text-emerald-700" />
                  ) : (
                    <Battery className="w-4 h-4 text-amber-700" />
                  )}
                  <span>
                    Battery Health / Level {!batterySupported && '(Please set manually!)'}
                  </span>
                </label>
                <span className="font-exe text-xl text-maroon">{batteryLevel}%</span>
              </div>
              <input
                id="spec-battery"
                type="range"
                min={0}
                max={100}
                value={batteryLevel}
                onChange={(e) => setBatteryLevel(Number(e.target.value))}
                className="w-full h-3 accent-winteal cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                sfx.unlock();
                sfx.playClick();
                setBatteryCharging((c) => !c);
              }}
              className={`min-h-[46px] px-4 rounded-xl border-2 text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-all ${
                batteryCharging
                  ? 'bg-emerald-700 text-cream border-gold shadow-sm'
                  : 'bg-cream text-maroon border-gold-antique/60 hover:bg-cream-aged'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>{batteryCharging ? 'Charging: YES' : 'On Battery Only'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* CHAPTER 3: Hobbies, Flaws & Expectations */}
      <section className="patrika-card patrika-grain rounded-2xl p-4 sm:p-6 space-y-5">
        <div className="border-b-2 border-dashed border-gold-antique/50 pb-3">
          <span className="font-exe text-sm tracking-widest uppercase text-rani-deep">
            Chapter 03 • Sanskar &amp; Red Flags
          </span>
          <h2 className="font-display text-2xl sm:text-3xl text-maroon leading-tight">
            Hobbies, Biggest Flaw &amp; Expectations
          </h2>
        </div>

        {/* Multi-select hobby chips */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-bold text-maroon">
              Hobbies &amp; Daily Habits * ({hobbies.length} selected)
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {HOBBY_CHIPS.map((hobby) => {
              const active = hobbies.includes(hobby);
              return (
                <button
                  key={hobby}
                  type="button"
                  onClick={() => toggleHobby(hobby)}
                  className={`min-h-[44px] px-3 py-1.5 rounded-full border-2 text-xs sm:text-sm font-medium transition-all ${
                    active
                      ? 'bg-maroon text-gold border-gold shadow-sm'
                      : 'bg-cream text-maroon-deep border-gold-antique/40 hover:bg-cream-warm'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {hobby}
                </button>
              );
            })}
          </div>

          {/* Custom hobby pills */}
          {hobbies.some((h) => !HOBBY_CHIPS.includes(h)) && (
            <div className="flex flex-wrap gap-2 pt-1">
              {hobbies
                .filter((h) => !HOBBY_CHIPS.includes(h))
                .map((custom) => (
                  <span
                    key={custom}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rani text-cream text-xs sm:text-sm font-semibold border border-gold"
                  >
                    <span>{custom}</span>
                    <button
                      type="button"
                      onClick={() => toggleHobby(custom)}
                      aria-label={`Remove ${custom}`}
                      className="hover:text-gold p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
            </div>
          )}

          {/* Custom hobby input */}
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <input
              type="text"
              value={customHobby}
              onChange={(e) => setCustomHobby(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomHobby();
                }
              }}
              placeholder="Add custom habit (e.g. Opening incognito at 3 AM)"
              className="win98-inset flex-1 min-h-[44px] px-3 text-sm rounded-sm"
            />
            <button
              type="button"
              onClick={addCustomHobby}
              className="win98-button min-h-[44px] px-4 inline-flex items-center justify-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Hobby</span>
            </button>
          </div>
        </div>

        {/* Biggest Flaw */}
        <div className="space-y-2">
          <label htmlFor="biggest-flaw" className="block text-sm font-bold text-maroon">
            Biggest Flaw (Be Honest, Aunty Knows Already) *
          </label>
          <select
            id="biggest-flaw"
            value={flawSelect}
            onChange={(e) => setFlawSelect(e.target.value)}
            className="win98-inset w-full min-h-[46px] px-3 text-sm sm:text-base rounded-sm"
          >
            {FLAW_OPTIONS.map((flaw) => (
              <option key={flaw} value={flaw}>
                {flaw}
              </option>
            ))}
            <option value={CUSTOM_FLAW_VALUE}>✍️ Write my own custom flaw...</option>
          </select>

          {flawSelect === CUSTOM_FLAW_VALUE && (
            <input
              type="text"
              value={customFlaw}
              onChange={(e) => setCustomFlaw(e.target.value)}
              placeholder="e.g. Spacebar pops out whenever I type 'shaadi'"
              className="win98-inset w-full min-h-[44px] px-3 text-sm rounded-sm"
            />
          )}
        </div>

        {/* Expectation + Dowry Note */}
        <div className="space-y-2">
          <label htmlFor="expectation" className="block text-sm font-bold text-maroon">
            Partner Expectation
          </label>
          <input
            id="expectation"
            type="text"
            value={expectation}
            onChange={(e) => setExpectation(e.target.value)}
            placeholder="What kind of partner laptop are you looking for?"
            className="win98-inset w-full min-h-[46px] px-3 text-sm sm:text-base rounded-sm"
          />
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {EXPECTATION_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  sfx.unlock();
                  sfx.playClick();
                  setExpectation(opt);
                }}
                className="min-h-[38px] px-2.5 py-1 rounded-md bg-cream-warm border border-gold-antique/40 text-maroon text-[11px] sm:text-xs font-medium hover:bg-gold/30 transition-colors"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="dowry-note" className="block text-sm font-bold text-maroon">
            Shagun / Dowry Note <span className="font-normal text-maroon/70">(Optional joke)</span>
          </label>
          <input
            id="dowry-note"
            type="text"
            value={dowryNote}
            onChange={(e) => setDowryNote(e.target.value)}
            placeholder="e.g. No dowry — just bring a 100W GaN charger & clean microfiber cloth!"
            className="win98-inset w-full min-h-[44px] px-3 text-sm rounded-sm"
          />
        </div>
      </section>

      {/* CHAPTER 4: Webcam Golden Frame */}
      <section className="patrika-card patrika-grain rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="border-b-2 border-dashed border-gold-antique/50 pb-3">
          <span className="font-exe text-sm tracking-widest uppercase text-rani-deep">
            Chapter 04 • Photo Studio
          </span>
          <h2 className="font-display text-2xl sm:text-3xl text-maroon leading-tight">
            Golden Frame Portrait &amp; Stickers
          </h2>
        </div>

        <WebcamFrame
          photoDataUrl={photoDataUrl}
          photoPreset={photoPreset}
          photoIsLiveCapture={photoIsLiveCapture}
          photoConsentPublic={photoConsentPublic}
          frameSticker={frameSticker}
          gotra={gotra}
          name={name}
          onChange={handlePhotoChange}
        />
      </section>

      {/* Submit CTA */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1 pb-4">
        <p className="font-aunty text-sm sm:text-base text-gold-pale text-center sm:text-left">
          <Sparkles className="w-4 h-4 inline mr-1 text-gold" />
          Warning: Submitting sends biodata to 14 opinionated relatives.
        </p>

        <button
          type="submit"
          className="btn-shaadi w-full sm:w-auto min-h-[56px] px-8 py-3 rounded-2xl text-lg inline-flex items-center justify-center gap-2.5 animate-wobble"
        >
          <span>Submit to 14 Relatives</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </form>
  );
}
