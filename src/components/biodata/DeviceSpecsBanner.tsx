import { Cpu, HardDrive, Monitor, Battery, BatteryCharging, RefreshCw, Info, Laptop } from 'lucide-react';
import { Win98Window } from '@/components/ui/Win98Window';
import { sfx } from '@/lib/audio';

export interface DeviceSpecsBannerProps {
  cpuCores: number;
  ramGb: number;
  screenSize: string;
  batteryLevel: number;
  batteryCharging: boolean;
  batterySupported: boolean;
  platformLabel: string;
  scanning: boolean;
  onRescan: () => void;
}

export function DeviceSpecsBanner({
  cpuCores,
  ramGb,
  screenSize,
  batteryLevel,
  batteryCharging,
  batterySupported,
  platformLabel,
  scanning,
  onRescan,
}: DeviceSpecsBannerProps) {
  const clampedBattery = Math.max(0, Math.min(100, Math.round(batteryLevel)));
  const batteryColor =
    clampedBattery >= 60 ? 'bg-emerald-600' : clampedBattery >= 25 ? 'bg-amber-500' : 'bg-red-600';

  const handleRescan = () => {
    sfx.unlock();
    sfx.playClick();
    onRescan();
  };

  return (
    <Win98Window
      title="SYSTEM.CPL — Auto-Detected Hardware Kundli"
      icon={<Laptop className="w-4 h-4" />}
      variant="teal"
      badge={scanning ? 'Scanning...' : 'Browser Scan'}
      className="w-full"
      bodyClassName="p-3 sm:p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-win98-dark/40">
        <div>
          <p className="font-exe text-lg leading-none text-win98-navy">
            Windows 98 Hardware Properties
          </p>
          <p className="text-xs text-neutral-700 mt-0.5">
            Live read from your browser. Override any spec manually below if needed.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRescan}
          disabled={scanning}
          className="win98-button min-h-[44px] px-3 inline-flex items-center gap-2 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
          <span>{scanning ? 'Scanning...' : 'Re-scan Machine'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        <div className="win98-inset px-2.5 py-2 flex items-start gap-2 min-w-0">
          <Cpu className="w-4 h-4 text-win98-navy shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="font-exe text-xs uppercase tracking-wide text-neutral-600">
              CPU Cores
            </div>
            <div className="font-bold text-sm text-neutral-900 truncate">
              {cpuCores} Threads
            </div>
          </div>
        </div>

        <div className="win98-inset px-2.5 py-2 flex items-start gap-2 min-w-0">
          <HardDrive className="w-4 h-4 text-winteal-dark shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="font-exe text-xs uppercase tracking-wide text-neutral-600">
              RAM Wealth
            </div>
            <div className="font-bold text-sm text-neutral-900 truncate">
              {ramGb} GB
            </div>
          </div>
        </div>

        <div className="win98-inset px-2.5 py-2 flex items-start gap-2 min-w-0">
          <Monitor className="w-4 h-4 text-maroon shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="font-exe text-xs uppercase tracking-wide text-neutral-600">
              Screen Size
            </div>
            <div className="font-bold text-xs text-neutral-900 break-words leading-snug">
              {screenSize || 'Unknown'}
            </div>
          </div>
        </div>

        <div className="win98-inset px-2.5 py-2 flex items-start gap-2 min-w-0">
          {batteryCharging ? (
            <BatteryCharging className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          ) : (
            <Battery className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          )}
          <div className="min-w-0 flex-1">
            <div className="font-exe text-xs uppercase tracking-wide text-neutral-600">
              Battery {batteryCharging ? '(Charging)' : '(Unplugged)'}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-bold text-sm text-neutral-900">
                {clampedBattery}%
              </span>
              <div className="flex-1 h-2.5 bg-neutral-200 border border-neutral-500 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${batteryColor}`}
                  style={{ width: `${clampedBattery}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="win98-inset px-2.5 py-2 flex items-start gap-2 min-w-0">
          <Laptop className="w-4 h-4 text-purple-800 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="font-exe text-xs uppercase tracking-wide text-neutral-600">
              Detected OS
            </div>
            <div className="font-bold text-xs text-neutral-900 truncate">
              {platformLabel || 'Mystery OS'}
            </div>
          </div>
        </div>
      </div>

      {!batterySupported && (
        <div className="bg-amber-100 border-2 border-amber-700 px-3 py-2 flex items-start gap-2 text-amber-950 text-xs sm:text-sm">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-800" />
          <p className="font-medium leading-snug">
            Firefox/Safari blocked battery sensor — set manually below! (Relatives take battery
            percentage very seriously.)
          </p>
        </div>
      )}
    </Win98Window>
  );
}
