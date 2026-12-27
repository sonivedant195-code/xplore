import type { DeviceFormFactor, GotraOS } from '@/types/rishta';

export interface DetectedDeviceInfo {
  cpuCores: number;
  ramGb: number;
  screenSize: string;
  batteryLevel: number;
  batteryCharging: boolean;
  batterySupported: boolean;
  gotraSuggestion: GotraOS;
  formFactorSuggestion: DeviceFormFactor;
  platformLabel: string;
}

interface NavigatorBatteryManager {
  level: number;
  charging: boolean;
}

interface NavigatorWithExtras extends Navigator {
  deviceMemory?: number;
  getBattery?: () => Promise<NavigatorBatteryManager>;
  userAgentData?: {
    platform?: string;
    mobile?: boolean;
  };
}

function getNavigatorSafe(): NavigatorWithExtras | null {
  if (typeof navigator === 'undefined') {
    return null;
  }
  return navigator as NavigatorWithExtras;
}

function getPlatformSource(): string {
  const nav = getNavigatorSafe();
  if (!nav) {
    return '';
  }
  const uaDataPlatform = nav.userAgentData?.platform ?? '';
  const ua = nav.userAgent ?? '';
  const legacyPlatform = nav.platform ?? '';
  return `${uaDataPlatform} ${legacyPlatform} ${ua}`;
}

export function detectGotraSuggestion(): GotraOS {
  const raw = getPlatformSource().toLowerCase();
  if (!raw) {
    return 'Windows';
  }
  if (raw.includes('cros') || raw.includes('chrome os')) {
    return 'ChromeOS';
  }
  if (raw.includes('android')) {
    return 'Android';
  }
  if (raw.includes('iphone') || raw.includes('ipad') || raw.includes('ipod') || raw.includes('ios')) {
    return 'iOS';
  }
  if (raw.includes('mac os') || raw.includes('macintosh') || raw.includes('macos') || raw.includes('macintel')) {
    return 'macOS';
  }
  if (raw.includes('linux') || raw.includes('ubuntu') || raw.includes('fedora') || raw.includes('arch') || raw.includes('x11')) {
    return 'Linux';
  }
  if (raw.includes('win')) {
    return 'Windows';
  }
  return 'Windows';
}

function detectFormFactorSuggestion(screenWidth: number, screenHeight: number, gotra: GotraOS): DeviceFormFactor {
  const nav = getNavigatorSafe();
  const ua = (nav?.userAgent ?? '').toLowerCase();
  const isMobileHint = Boolean(nav?.userAgentData?.mobile);
  const minDim = Math.min(screenWidth, screenHeight);
  const maxDim = Math.max(screenWidth, screenHeight);

  if (gotra === 'iOS' && (ua.includes('ipad') || minDim >= 740)) {
    return 'Tablet';
  }
  if (ua.includes('ipad') || (ua.includes('tablet') && !ua.includes('mobile'))) {
    return 'Tablet';
  }
  if (gotra === 'Android' && !ua.includes('mobile') && minDim >= 600) {
    return 'Tablet';
  }
  if (isMobileHint || gotra === 'Android' || gotra === 'iOS' || maxDim <= 900) {
    return 'Phone';
  }
  if (screenWidth >= 2200) {
    return 'Desktop';
  }
  if (gotra === 'macOS' || (screenWidth >= 1400 && screenWidth <= 1728 && (typeof window !== 'undefined' && window.devicePixelRatio >= 1.5))) {
    return 'Ultrabook';
  }
  return 'Laptop';
}

function buildPlatformLabel(gotra: GotraOS, formFactor: DeviceFormFactor): string {
  const nav = getNavigatorSafe();
  const rawPlatform = nav?.userAgentData?.platform || nav?.platform || gotra;
  return `${rawPlatform} • ${formFactor}`;
}

export function formatScreenInfo(): string {
  if (typeof window === 'undefined' || !window.screen) {
    return '1536 × 864 (1.25x DPR)';
  }
  const width = Math.round(window.screen.width || 1536);
  const height = Math.round(window.screen.height || 864);
  const dpr = Number((window.devicePixelRatio || 1).toFixed(2));
  return `${width} × ${height} (${dpr}x DPR)`;
}

export async function detectDeviceInfo(): Promise<DetectedDeviceInfo> {
  const nav = getNavigatorSafe();
  const gotraSuggestion = detectGotraSuggestion();
  const width = typeof window !== 'undefined' && window.screen ? window.screen.width || 1536 : 1536;
  const height = typeof window !== 'undefined' && window.screen ? window.screen.height || 864 : 864;
  const formFactorSuggestion = detectFormFactorSuggestion(width, height, gotraSuggestion);

  const cpuCoresRaw = nav?.hardwareConcurrency;
  const cpuCores = typeof cpuCoresRaw === 'number' && Number.isFinite(cpuCoresRaw) && cpuCoresRaw > 0
    ? Math.max(1, Math.min(128, Math.round(cpuCoresRaw)))
    : 8;

  const ramRaw = nav?.deviceMemory;
  const ramGb = typeof ramRaw === 'number' && Number.isFinite(ramRaw) && ramRaw > 0
    ? Math.max(2, Math.min(128, Math.round(ramRaw)))
    : 8;

  let batteryLevel = 68;
  let batteryCharging = false;
  let batterySupported = false;

  if (nav && typeof nav.getBattery === 'function') {
    try {
      const battery = await nav.getBattery();
      if (battery && typeof battery.level === 'number' && Number.isFinite(battery.level)) {
        batteryLevel = Math.max(1, Math.min(100, Math.round(battery.level * 100)));
        batteryCharging = Boolean(battery.charging);
        batterySupported = true;
      }
    } catch {
      batterySupported = false;
    }
  }

  return {
    cpuCores,
    ramGb,
    screenSize: formatScreenInfo(),
    batteryLevel,
    batteryCharging,
    batterySupported,
    gotraSuggestion,
    formFactorSuggestion,
    platformLabel: buildPlatformLabel(gotraSuggestion, formFactorSuggestion),
  };
}
