export interface UserGameSettings {
  masterVolume: number; // 0..1
  ambienceVolume: number; // 0..1
  sfxVolume: number; // 0..1
  showMinimap: boolean;
  showControlsHint: boolean;
  lowPowerMode: boolean;
}

const SETTINGS_KEY = 'el_reparto_settings_v1';

export function defaultUserSettings(): UserGameSettings {
  return {
    masterVolume: 0.9,
    ambienceVolume: 0.6,
    sfxVolume: 0.7,
    showMinimap: true,
    showControlsHint: true,
    lowPowerMode: false,
  };
}

export function loadUserSettings(): UserGameSettings {
  const base = defaultUserSettings();
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<UserGameSettings>;
    return {
      masterVolume:
        typeof parsed.masterVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.masterVolume))
          : base.masterVolume,
      ambienceVolume:
        typeof parsed.ambienceVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.ambienceVolume))
          : base.ambienceVolume,
      sfxVolume:
        typeof parsed.sfxVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.sfxVolume))
          : base.sfxVolume,
      showMinimap: typeof parsed.showMinimap === 'boolean' ? parsed.showMinimap : base.showMinimap,
      showControlsHint:
        typeof parsed.showControlsHint === 'boolean'
          ? parsed.showControlsHint
          : base.showControlsHint,
      lowPowerMode:
        typeof parsed.lowPowerMode === 'boolean' ? parsed.lowPowerMode : base.lowPowerMode,
    };
  } catch {
    return base;
  }
}

export function saveUserSettings(settings: UserGameSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors gracefully
  }
}
