import React from 'react';
import { X, RotateCcw } from 'lucide-react';
import {
  DEFAULT_MOTION_SETTINGS,
  MOTION_FEATURE_LIST,
  MOTION_PRESETS,
  MotionEffectsConfig,
  MotionPresetName,
  MotionSettings,
} from '../lib/motionConfig';

interface MotionControlCenterProps {
  open: boolean;
  onClose: () => void;
  settings: MotionSettings;
  onChange: (next: MotionSettings) => void;
  reducedMotionOS: boolean;
}

const PRESET_NAMES: Array<Exclude<MotionPresetName, 'custom'>> = [
  'minimal',
  'smooth',
  'premium',
  'expressive',
];

export const MotionControlCenter: React.FC<MotionControlCenterProps> = ({
  open,
  onClose,
  settings,
  onChange,
  reducedMotionOS,
}) => {
  if (!open) return null;

  const applyPreset = (name: Exclude<MotionPresetName, 'custom'>) => {
    onChange({
      preset: name,
      ...MOTION_PRESETS[name],
    });
  };

  const toggleEffect = (key: keyof MotionEffectsConfig) => {
    onChange({
      ...settings,
      preset: 'custom',
      effects: {
        ...settings.effects,
        [key]: !settings.effects[key],
      },
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-label="Motion Control Center"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold">Motion Control Center</h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Real-time physics and 13-feature interaction tuning. Settings persist locally.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Motion Control Center"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {reducedMotionOS && (
          <div className="mt-4 rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
            System preference <strong>prefers-reduced-motion</strong> is active; decorative animations are respectfully minimized.
          </div>
        )}

        {/* Master toggle */}
        <div className="mt-5 flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)]/60 px-4 py-3">
          <div>
            <p className="text-sm font-medium">Master Motion Engine</p>
            <p className="text-xs text-[var(--text-secondary)]">Disable to pause transforms across the site</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.masterEnabled}
            onClick={() => onChange({ ...settings, masterEnabled: !settings.masterEnabled })}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              settings.masterEnabled
                ? 'bg-[#2E7BFF] text-white'
                : 'border border-[var(--border-hairline)] text-[var(--text-secondary)]'
            }`}
          >
            {settings.masterEnabled ? 'Enabled' : 'Paused'}
          </button>
        </div>

        {/* Presets */}
        <div className="mt-5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Presets</p>
          <div className="mt-2 grid grid-cols-4 gap-1.5 rounded-xl bg-[var(--bg-elevated)] p-1">
            {PRESET_NAMES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => applyPreset(p)}
                className={`rounded-lg py-1.5 text-xs font-medium capitalize transition-colors ${
                  settings.preset === p
                    ? 'bg-[#2E7BFF] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div className="mt-5 space-y-4 border-t border-[var(--border-hairline)] pt-5">
          <label className="block">
            <div className="flex justify-between text-xs">
              <span>Global Intensity</span>
              <span className="font-mono-tech text-[var(--text-secondary)]">
                {Math.round(settings.intensity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.intensity}
              onChange={(e) =>
                onChange({ ...settings, preset: 'custom', intensity: parseFloat(e.target.value) })
              }
              className="mt-1.5 w-full accent-[#22D3EE]"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-xs">
              <span>Motion Speed</span>
              <span className="font-mono-tech text-[var(--text-secondary)]">
                {settings.speed.toFixed(2)}x
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={1.8}
              step={0.05}
              value={settings.speed}
              onChange={(e) =>
                onChange({ ...settings, preset: 'custom', speed: parseFloat(e.target.value) })
              }
              className="mt-1.5 w-full accent-[#2E7BFF]"
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <div className="flex justify-between text-xs">
                <span>Spring Stiffness</span>
                <span className="font-mono-tech text-[var(--text-secondary)]">{settings.stiffness}</span>
              </div>
              <input
                type="range"
                min={80}
                max={320}
                step={10}
                value={settings.stiffness}
                onChange={(e) =>
                  onChange({ ...settings, preset: 'custom', stiffness: Number(e.target.value) })
                }
                className="mt-1.5 w-full accent-[#7C5CFA]"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs">
                <span>Spring Damping</span>
                <span className="font-mono-tech text-[var(--text-secondary)]">{settings.damping}</span>
              </div>
              <input
                type="range"
                min={12}
                max={40}
                step={1}
                value={settings.damping}
                onChange={(e) =>
                  onChange({ ...settings, preset: 'custom', damping: Number(e.target.value) })
                }
                className="mt-1.5 w-full accent-[#7C5CFA]"
              />
            </label>
          </div>
        </div>

        {/* Per-effect switches */}
        <div className="mt-5 border-t border-[var(--border-hairline)] pt-5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Individual Motion Features</p>
          <div className="mt-3 space-y-2">
            {MOTION_FEATURE_LIST.map((feat) => {
              const active = settings.effects[feat.key];
              return (
                <button
                  key={feat.key}
                  type="button"
                  onClick={() => toggleEffect(feat.key)}
                  aria-pressed={active}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] px-3.5 py-2.5 text-left transition-colors hover:border-[#2E7BFF]/50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      <span className="font-mono-tech mr-2 text-xs text-[#22D3EE]">{feat.index}</span>
                      {feat.label}
                    </p>
                    <p className="truncate text-xs text-[var(--text-secondary)]">{feat.note}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium ${
                      active
                        ? 'bg-[#22D3EE]/15 text-[#22D3EE]'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {active ? 'On' : 'Off'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 border-t border-[var(--border-hairline)] pt-4">
          <button
            type="button"
            onClick={() => onChange(DEFAULT_MOTION_SETTINGS)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] py-2.5 text-xs font-medium transition-colors hover:border-[#22D3EE]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Defaults
          </button>
        </div>
      </div>
    </div>
  );
};
