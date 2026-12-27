import React, { useState } from 'react';
import { Crown, Cpu, HardDrive, BatteryCharging, Sparkles, Zap, AlertTriangle } from 'lucide-react';
import type { DeviceFormFactor, GotraOS, LaptopBiodata } from '@/types/rishta';
import { FLAW_OPTIONS, GOTRA_OPTIONS } from '@/lib/constants';
import { createId } from '@/lib/storage';
import { sfx } from '@/lib/audio';
import { Win98Window } from '@/components/ui/Win98Window';

interface JudgeLaptopFormProps {
  onSubmitPartner: (partner: LaptopBiodata) => void;
}

interface JudgePreset {
  label: string;
  name: string;
  judgeTitle: string;
  gotra: GotraOS;
  formFactor: DeviceFormFactor;
  ageYears: number;
  cpuCores: number;
  ramGb: number;
  storageGb: number;
  batteryLevel: number;
  biggestFlaw: string;
}

const JUDGE_PRESETS: JudgePreset[] = [
  {
    label: "Judge's MacBook",
    name: "Judge's Space Grey MacBook",
    judgeTitle: 'Chief Logic Inquisitor',
    gotra: 'macOS',
    formFactor: 'Ultrabook',
    ageYears: 2,
    cpuCores: 12,
    ramGb: 18,
    storageGb: 512,
    batteryLevel: 88,
    biggestFlaw: 'Refuses to share dongle even with close relatives',
  },
  {
    label: 'Mentor Gaming Rig',
    name: "Mentor's RGB Tuf Beast",
    judgeTitle: 'Head of Chai & Debugging',
    gotra: 'Windows',
    formFactor: 'Gaming Rig',
    ageYears: 3,
    cpuCores: 16,
    ramGb: 32,
    storageGb: 1024,
    batteryLevel: 42,
    biggestFlaw: FLAW_OPTIONS[0],
  },
  {
    label: 'Linux ThinkPad',
    name: "Panelist's Arch ThinkPad",
    judgeTitle: 'Supreme Terminal Pandit',
    gotra: 'Linux',
    formFactor: 'Laptop',
    ageYears: 6,
    cpuCores: 8,
    ramGb: 16,
    storageGb: 512,
    batteryLevel: 61,
    biggestFlaw: 'Tells everyone in the mandap "I use Arch btw"',
  },
];

const JUDGE_FORM_FACTORS: DeviceFormFactor[] = ['Laptop', 'Ultrabook', 'Gaming Rig', 'Desktop', 'Tablet', 'Phone'];

function getBatteryVibe(level: number): { label: string; color: string } {
  if (level <= 20) return { label: 'ICU Mode', color: 'text-red-700 bg-red-100 border-red-400' };
  if (level <= 50) return { label: 'Needs Chai', color: 'text-amber-800 bg-amber-100 border-amber-400' };
  if (level <= 80) return { label: 'Sanskaari Charge', color: 'text-teal-800 bg-teal-100 border-teal-400' };
  return { label: 'Full Baraat Josh', color: 'text-emerald-800 bg-emerald-100 border-emerald-400' };
}

export const JudgeLaptopForm: React.FC<JudgeLaptopFormProps> = ({ onSubmitPartner }) => {
  const [name, setName] = useState("Judge's Space Grey MacBook");
  const [judgeTitle, setJudgeTitle] = useState('Grand Hackathon Judge');
  const [gotra, setGotra] = useState<GotraOS>('macOS');
  const [formFactor, setFormFactor] = useState<DeviceFormFactor>('Ultrabook');
  const [ageYears, setAgeYears] = useState(2);
  const [cpuCores, setCpuCores] = useState(10);
  const [ramGb, setRamGb] = useState(16);
  const [storageGb, setStorageGb] = useState(512);
  const [batteryLevel, setBatteryLevel] = useState(82);
  const [biggestFlaw, setBiggestFlaw] = useState('Zero USB-A ports, 100% attitude');
  const [error, setError] = useState<string | null>(null);

  const batteryVibe = getBatteryVibe(batteryLevel);

  const applyPreset = (preset: JudgePreset) => {
    sfx.unlock();
    sfx.playClick();
    setName(preset.name);
    setJudgeTitle(preset.judgeTitle);
    setGotra(preset.gotra);
    setFormFactor(preset.formFactor);
    setAgeYears(preset.ageYears);
    setCpuCores(preset.cpuCores);
    setRamGb(preset.ramGb);
    setStorageGb(preset.storageGb);
    setBatteryLevel(preset.batteryLevel);
    setBiggestFlaw(preset.biggestFlaw);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      sfx.unlock();
      sfx.playWin98Error();
      setError('Arre beta, judge ke laptop ka naam toh likho!');
      return;
    }

    sfx.unlock();
    sfx.playTempleBell();
    setError(null);

    const cleanTitle = judgeTitle.trim() || 'VIP Stage Judge';
    const cleanFlaw = biggestFlaw.trim() || 'Judges silently during live demos';

    const partner: LaptopBiodata = {
      id: createId('judge'),
      name: trimmedName,
      gotra,
      formFactor,
      ageYears: Math.max(0, Math.min(20, Number(ageYears) || 0)),
      hobbies: [
        'Evaluating hackathon pitches',
        'Judging open Chrome tabs',
        'Sipping stage chai while nodding thoughtfully',
      ],
      biggestFlaw: cleanFlaw,
      expectation: `Respects ${cleanTitle} energy and passes live demo without freezing`,
      dowryNote: '1x USB-C Multiport Hub + Instant First Prize Consideration',
      tagline: `${cleanTitle} • ${ramGb}GB RAM • ${gotra} Khandaan`,
      cpuCores: Math.max(1, Math.min(64, Number(cpuCores) || 4)),
      ramGb: Math.max(2, Math.min(256, Number(ramGb) || 8)),
      storageGb: Math.max(64, Math.min(8192, Number(storageGb) || 256)),
      screenSize: 'VIP Stage Display',
      batteryLevel: Math.max(0, Math.min(100, Number(batteryLevel) || 50)),
      batteryCharging: batteryLevel < 25,
      batterySupported: true,
      photoDataUrl: null,
      photoPreset: 'judge',
      photoIsLiveCapture: false,
      photoConsentPublic: false,
      frameSticker: 'shades',
      createdAt: new Date().toISOString(),
      source: 'judge',
    };

    onSubmitPartner(partner);
  };

  return (
    <Win98Window
      title="JUDGE_RISHTA_EXPRESS.EXE — 20-Second VIP Entry"
      badge="STAGE DEMO"
      icon={<Crown className="h-4 w-4 text-gold" />}
      className="w-full"
      bodyClassName="p-0"
    >
      <form onSubmit={handleSubmit} className="patrika-card patrika-grain rounded-none border-0 shadow-none p-4 sm:p-6">
        <div className="patrika-inner-border p-3 sm:p-5 space-y-5">
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b-2 border-dashed border-gold-antique/40 pb-4">
            <div>
              <p className="font-exe text-sm sm:text-base tracking-widest text-rani-deep uppercase">
                ★ Live Hackathon Showstopper ★
              </p>
              <h3 className="font-display text-2xl sm:text-3xl text-maroon leading-tight">
                Match Your Laptop with a Judge!
              </h3>
              <p className="text-xs sm:text-sm text-maroon-soft mt-1">
                20 seconds to enter any judge&apos;s or friend&apos;s laptop and compute instant Ashtakoota destiny.
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-maroon text-gold px-3 py-1.5 border border-gold font-exe text-sm shrink-0 self-start sm:self-center">
              <Zap className="h-4 w-4" />
              <span>ZERO SIGNUP</span>
            </div>
          </div>

          {/* One-Click Presets */}
          <div className="space-y-2">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-maroon-soft">
              Quick Demo Presets:
            </span>
            <div className="flex flex-wrap gap-2">
              {JUDGE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="win98-button text-sm sm:text-base px-2.5 py-1 hover:bg-gold-pale/70 flex items-center gap-1.5"
                >
                  <Sparkles className="h-3.5 w-3.5 text-rani-deep" />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-100 border-2 border-red-600 text-red-900 px-3 py-2 text-sm font-medium">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Core Identity Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-bold uppercase tracking-wide text-maroon">
                Judge&apos;s Laptop Name *
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Judge's Space Grey MacBook"
                maxLength={60}
                className="win98-inset w-full px-3 py-2.5 text-sm text-maroon font-medium focus:outline-none focus:ring-2 focus:ring-rani"
                required
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold uppercase tracking-wide text-maroon">
                Funny Judge Title (Optional)
              </span>
              <input
                type="text"
                value={judgeTitle}
                onChange={(e) => setJudgeTitle(e.target.value)}
                placeholder="e.g. Lord of the Rubrics"
                maxLength={45}
                className="win98-inset w-full px-3 py-2.5 text-sm text-maroon font-medium focus:outline-none focus:ring-2 focus:ring-rani"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold uppercase tracking-wide text-maroon">
                Gotra (OS Khandaan)
              </span>
              <select
                value={gotra}
                onChange={(e) => setGotra(e.target.value as GotraOS)}
                className="win98-inset w-full px-3 py-2.5 text-sm text-maroon font-medium focus:outline-none focus:ring-2 focus:ring-rani"
              >
                {GOTRA_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold uppercase tracking-wide text-maroon">
                Form Factor
              </span>
              <select
                value={formFactor}
                onChange={(e) => setFormFactor(e.target.value as DeviceFormFactor)}
                className="win98-inset w-full px-3 py-2.5 text-sm text-maroon font-medium focus:outline-none focus:ring-2 focus:ring-rani"
              >
                {JUDGE_FORM_FACTORS.map((ff) => (
                  <option key={ff} value={ff}>
                    {ff}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Hardware Spec Sliders & Inputs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-cream-warm/80 border border-gold-antique/30 p-3">
            <label className="block space-y-1">
              <span className="flex items-center gap-1 text-[11px] font-bold uppercase text-maroon-soft">
                Age (yrs)
              </span>
              <input
                type="number"
                min={0}
                max={20}
                value={ageYears}
                onChange={(e) => setAgeYears(Number(e.target.value))}
                className="win98-inset w-full px-2.5 py-2 text-sm font-exe text-lg text-maroon"
              />
            </label>

            <label className="block space-y-1">
              <span className="flex items-center gap-1 text-[11px] font-bold uppercase text-maroon-soft">
                <Cpu className="h-3 w-3" /> Cores
              </span>
              <input
                type="number"
                min={1}
                max={64}
                value={cpuCores}
                onChange={(e) => setCpuCores(Number(e.target.value))}
                className="win98-inset w-full px-2.5 py-2 text-sm font-exe text-lg text-maroon"
              />
            </label>

            <label className="block space-y-1">
              <span className="flex items-center gap-1 text-[11px] font-bold uppercase text-maroon-soft">
                RAM (GB)
              </span>
              <input
                type="number"
                min={2}
                max={256}
                step={2}
                value={ramGb}
                onChange={(e) => setRamGb(Number(e.target.value))}
                className="win98-inset w-full px-2.5 py-2 text-sm font-exe text-lg text-maroon"
              />
            </label>

            <label className="block space-y-1">
              <span className="flex items-center gap-1 text-[11px] font-bold uppercase text-maroon-soft">
                <HardDrive className="h-3 w-3" /> SSD (GB)
              </span>
              <input
                type="number"
                min={64}
                max={8192}
                step={64}
                value={storageGb}
                onChange={(e) => setStorageGb(Number(e.target.value))}
                className="win98-inset w-full px-2.5 py-2 text-sm font-exe text-lg text-maroon"
              />
            </label>
          </div>

          {/* Battery Slider */}
          <div className="space-y-2 bg-cream/90 border border-gold-antique/30 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-maroon">
                <BatteryCharging className="h-4 w-4 text-winteal" />
                Current Battery Level: <strong className="font-exe text-lg">{batteryLevel}%</strong>
              </span>
              <span className={`text-xs font-semibold px-2 py-0.5 border ${batteryVibe.color}`}>
                {batteryVibe.label}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={batteryLevel}
              onChange={(e) => setBatteryLevel(Number(e.target.value))}
              className="w-full accent-rani cursor-pointer h-2.5"
              aria-label="Judge laptop battery percentage"
            />
          </div>

          {/* Biggest Flaw */}
          <div className="space-y-2">
            <label className="block space-y-1">
              <span className="text-xs font-bold uppercase tracking-wide text-maroon">
                Biggest Flaw (Be Honest, Panditji Knows)
              </span>
              <input
                type="text"
                value={biggestFlaw}
                onChange={(e) => setBiggestFlaw(e.target.value)}
                placeholder="e.g. Zero ports, fan sounds like Bhopal Express"
                maxLength={120}
                className="win98-inset w-full px-3 py-2.5 text-sm text-maroon font-medium focus:outline-none focus:ring-2 focus:ring-rani"
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {FLAW_OPTIONS.slice(0, 4).map((flaw) => (
                <button
                  key={flaw}
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setBiggestFlaw(flaw);
                  }}
                  className="text-[11px] bg-cream-aged/80 hover:bg-gold-pale border border-gold-antique/40 text-maroon px-2 py-1 transition-colors text-left"
                >
                  + {flaw}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t-2 border-dashed border-gold-antique/40">
            <div className="text-xs text-maroon-soft font-aunty">
              &ldquo;Judge sahab ka laptop bhi shaadi layak hai — bas kundli dekh lein!&rdquo;
            </div>
            <button
              type="submit"
              className="btn-shaadi px-5 py-3 text-base sm:text-lg min-h-[48px] flex items-center justify-center gap-2 shrink-0"
            >
              <Crown className="h-5 w-5 text-gold" />
              <span>Match Kundli with Judge!</span>
            </button>
          </div>
        </div>
      </form>
    </Win98Window>
  );
};
