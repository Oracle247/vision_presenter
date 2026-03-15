import { useState, useCallback, useMemo } from 'react';
import { convertFileSrc } from '@tauri-apps/api/core';
import { useThemeStore } from '../../stores/themeStore';
import { useLibraryStore } from '../../stores/libraryStore';
import type { Theme, ThemeCategory, MediaAsset } from '../../types';

type EditingTheme = Omit<Theme, 'id' | 'createdAt' | 'updatedAt'>;

const defaultNew: EditingTheme = {
  name: '',
  category: 'general',
  backgroundType: 'solid',
  backgroundColor: '#000000',
  backgroundAssetId: null,
  fontFamily: 'Arial',
  fontSize: 72,
  fontColor: '#ffffff',
  textAlign: 'center',
  lineHeight: 90,
  verticalAlign: 'center',
  padding: 80,
  dropShadow: true,
  shadowColor: '#000000',
  shadowBlur: 8,
};

interface ThemeEditorModalProps {
  onClose: () => void;
  editTheme?: Theme;
  defaultCategory?: ThemeCategory;
  defaultBackgroundAssetId?: string;
}

export function ThemeEditorModal({ onClose, editTheme, defaultCategory, defaultBackgroundAssetId }: ThemeEditorModalProps) {
  const { createTheme, updateTheme } = useThemeStore();
  const media = useLibraryStore((s) => s.media);
  const backgrounds = media.filter((m) => m.mediaType === 'image');

  const isEditing = !!editTheme;

  const [theme, setTheme] = useState<EditingTheme>(() => {
    if (editTheme) {
      const { id, createdAt, updatedAt, ...rest } = editTheme;
      return rest;
    }
    return {
      ...defaultNew,
      ...(defaultCategory ? { category: defaultCategory } : {}),
      ...(defaultBackgroundAssetId ? { backgroundType: 'image' as const, backgroundAssetId: defaultBackgroundAssetId } : {}),
    };
  });

  const update = useCallback((updates: Partial<EditingTheme>) => {
    setTheme((prev) => ({ ...prev, ...updates }));
  }, []);

  const handleSave = useCallback(async () => {
    if (!theme.name.trim()) return;
    if (isEditing && editTheme) {
      await updateTheme(editTheme.id, theme);
    } else {
      await createTheme(theme);
    }
    onClose();
  }, [theme, isEditing, editTheme, createTheme, updateTheme, onClose]);

  const bgAsset = useMemo(
    () => (theme.backgroundAssetId ? backgrounds.find((b) => b.id === theme.backgroundAssetId) : null),
    [theme.backgroundAssetId, backgrounds]
  );

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] w-[1000px] max-w-[95vw] h-[700px] max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border)]">
          <h3 className="text-base font-semibold">
            {isEditing ? 'Edit Theme' : 'New Theme'}
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-xs rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!theme.name.trim()}
              className="px-4 py-1.5 text-xs rounded-lg bg-[var(--accent)] text-white hover:opacity-90 font-medium disabled:opacity-40 transition-opacity"
            >
              {isEditing ? 'Save Changes' : 'Create Theme'}
            </button>
          </div>
        </div>

        {/* Body: Preview left, Controls right */}
        <div className="flex flex-1 min-h-0">
          {/* Left: Large live preview */}
          <div className="flex-1 flex flex-col p-5 min-w-0 justify-center">
            <span className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-widest mb-2">
              Preview
            </span>
            <div className="relative rounded-xl overflow-hidden border border-[var(--border)] aspect-video w-full">
              {/* Background */}
              {bgAsset ? (
                <img
                  src={convertFileSrc(bgAsset.filePath)}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0" style={{ backgroundColor: theme.backgroundColor }} />
              )}
              {/* Text preview */}
              <div
                className="absolute inset-0 flex"
                style={{
                  padding: `${theme.padding * 0.06}%`,
                  alignItems: theme.verticalAlign === 'top' ? 'flex-start' : theme.verticalAlign === 'bottom' ? 'flex-end' : 'center',
                  justifyContent: theme.textAlign === 'left' ? 'flex-start' : theme.textAlign === 'right' ? 'flex-end' : 'center',
                }}
              >
                <div
                  style={{
                    fontFamily: theme.fontFamily,
                    fontSize: `clamp(14px, ${theme.fontSize * 0.04}vw, ${theme.fontSize * 0.45}px)`,
                    lineHeight: `${theme.lineHeight / theme.fontSize}`,
                    color: theme.fontColor,
                    textAlign: theme.textAlign,
                    textShadow: theme.dropShadow
                      ? `2px 2px ${theme.shadowBlur}px ${theme.shadowColor}`
                      : 'none',
                    whiteSpace: 'pre-wrap',
                    maxWidth: '90%',
                  }}
                >
                  For God so loved the world,{'\n'}that he gave his only{'\n'}begotten Son
                </div>
              </div>
              {/* Reference preview */}
              <div className="absolute bottom-3 left-0 right-0 text-center">
                <span
                  style={{
                    fontFamily: theme.fontFamily,
                    fontSize: `clamp(10px, ${theme.fontSize * 0.02}vw, ${theme.fontSize * 0.2}px)`,
                    color: theme.fontColor,
                    fontStyle: 'italic',
                    opacity: 0.7,
                    textShadow: theme.dropShadow
                      ? `1px 1px ${theme.shadowBlur * 0.5}px ${theme.shadowColor}`
                      : 'none',
                  }}
                >
                  John 3:16 (KJV)
                </span>
              </div>
            </div>
          </div>

          {/* Right: Controls panel */}
          <div className="w-[340px] shrink-0 border-l border-[var(--border)] overflow-y-auto p-4 space-y-5">
            {/* Name + Category */}
            <Section title="Basic">
              <div className="space-y-2">
                <Field label="Theme Name">
                  <input
                    type="text"
                    value={theme.name}
                    onChange={(e) => update({ name: e.target.value })}
                    placeholder="My Theme..."
                    className="input-field"
                    autoFocus
                  />
                </Field>
                <Field label="Category">
                  <div className="flex gap-1">
                    {(['scripture', 'song', 'general'] as const).map((c) => (
                      <button
                        key={c}
                        onClick={() => update({ category: c })}
                        className={`flex-1 px-2 py-1.5 text-xs rounded-lg font-medium capitalize transition-colors ${
                          theme.category === c
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-white'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
            </Section>

            {/* Background */}
            <Section title="Background">
              <div className="space-y-2">
                <div className="flex gap-1">
                  <button
                    onClick={() => update({ backgroundType: 'solid', backgroundAssetId: null })}
                    className={`flex-1 px-2 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                      theme.backgroundType === 'solid'
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-white'
                    }`}
                  >
                    Solid Color
                  </button>
                  <button
                    onClick={() => update({ backgroundType: 'image' })}
                    className={`flex-1 px-2 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                      theme.backgroundType === 'image'
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-white'
                    }`}
                  >
                    Image
                  </button>
                </div>
                {theme.backgroundType === 'solid' ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme.backgroundColor}
                      onChange={(e) => update({ backgroundColor: e.target.value })}
                      className="w-10 h-10 rounded-lg border border-[var(--border)] cursor-pointer"
                    />
                    <input
                      type="text"
                      value={theme.backgroundColor}
                      onChange={(e) => update({ backgroundColor: e.target.value })}
                      className="input-field flex-1 font-mono"
                    />
                  </div>
                ) : (
                  <BackgroundPicker
                    backgrounds={backgrounds}
                    selected={theme.backgroundAssetId}
                    onSelect={(id) => update({ backgroundAssetId: id })}
                  />
                )}
              </div>
            </Section>

            {/* Typography */}
            <Section title="Typography">
              <div className="space-y-2">
                <Field label="Font Family">
                  <select
                    value={theme.fontFamily}
                    onChange={(e) => update({ fontFamily: e.target.value })}
                    className="input-field"
                  >
                    {['Arial', 'Georgia', 'Times New Roman', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Impact', 'Segoe UI', 'Calibri', 'Cambria'].map(
                      (f) => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>
                    )}
                  </select>
                </Field>
                <div className="flex gap-2">
                  <Field label="Font Size" className="flex-1">
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={24}
                        max={120}
                        value={theme.fontSize}
                        onChange={(e) => update({ fontSize: parseInt(e.target.value) })}
                        className="flex-1"
                      />
                      <span className="text-xs text-[var(--text-secondary)] w-8 text-right font-mono">{theme.fontSize}</span>
                    </div>
                  </Field>
                </div>
                <Field label="Text Color">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={theme.fontColor}
                      onChange={(e) => update({ fontColor: e.target.value })}
                      className="w-8 h-8 rounded border border-[var(--border)] cursor-pointer"
                    />
                    <input
                      type="text"
                      value={theme.fontColor}
                      onChange={(e) => update({ fontColor: e.target.value })}
                      className="input-field flex-1 font-mono"
                    />
                  </div>
                </Field>
                <Field label="Line Height">
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={40}
                      max={160}
                      value={theme.lineHeight}
                      onChange={(e) => update({ lineHeight: parseInt(e.target.value) })}
                      className="flex-1"
                    />
                    <span className="text-xs text-[var(--text-secondary)] w-8 text-right font-mono">{theme.lineHeight}</span>
                  </div>
                </Field>
              </div>
            </Section>

            {/* Layout */}
            <Section title="Layout">
              <div className="space-y-2">
                <Field label="Horizontal Align">
                  <div className="flex gap-1">
                    {(['left', 'center', 'right'] as const).map((a) => (
                      <button
                        key={a}
                        onClick={() => update({ textAlign: a })}
                        className={`flex-1 px-2 py-1.5 text-xs rounded-lg font-medium capitalize transition-colors ${
                          theme.textAlign === a
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-white'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Vertical Align">
                  <div className="flex gap-1">
                    {(['top', 'center', 'bottom'] as const).map((a) => (
                      <button
                        key={a}
                        onClick={() => update({ verticalAlign: a })}
                        className={`flex-1 px-2 py-1.5 text-xs rounded-lg font-medium capitalize transition-colors ${
                          theme.verticalAlign === a
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-white'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Padding">
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={20}
                      max={150}
                      value={theme.padding}
                      onChange={(e) => update({ padding: parseInt(e.target.value) })}
                      className="flex-1"
                    />
                    <span className="text-xs text-[var(--text-secondary)] w-8 text-right font-mono">{theme.padding}</span>
                  </div>
                </Field>
              </div>
            </Section>

            {/* Shadow */}
            <Section title="Drop Shadow">
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={theme.dropShadow}
                    onChange={(e) => update({ dropShadow: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-xs">Enable Drop Shadow</span>
                </label>
                {theme.dropShadow && (
                  <>
                    <Field label="Shadow Color">
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={theme.shadowColor}
                          onChange={(e) => update({ shadowColor: e.target.value })}
                          className="w-8 h-8 rounded border border-[var(--border)] cursor-pointer"
                        />
                        <input
                          type="text"
                          value={theme.shadowColor}
                          onChange={(e) => update({ shadowColor: e.target.value })}
                          className="input-field flex-1 font-mono"
                        />
                      </div>
                    </Field>
                    <Field label="Shadow Blur">
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={20}
                          value={theme.shadowBlur}
                          onChange={(e) => update({ shadowBlur: parseInt(e.target.value) })}
                          className="flex-1"
                        />
                        <span className="text-xs text-[var(--text-secondary)] w-8 text-right font-mono">{theme.shadowBlur}</span>
                      </div>
                    </Field>
                  </>
                )}
              </div>
            </Section>
          </div>
        </div>
      </div>

      <style>{`
        .input-field {
          width: 100%;
          padding: 6px 10px;
          font-size: 12px;
          background: var(--bg-primary);
          border: 1px solid var(--border);
          border-radius: 6px;
          color: var(--text-primary);
          outline: none;
          transition: border-color 0.15s;
        }
        .input-field:focus {
          border-color: var(--accent);
        }
      `}</style>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-widest mb-2">
        {title}
      </h4>
      {children}
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="text-[10px] text-[var(--text-secondary)] block mb-1">{label}</label>
      {children}
    </div>
  );
}

function BackgroundPicker({
  backgrounds,
  selected,
  onSelect,
}: {
  backgrounds: MediaAsset[];
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  if (backgrounds.length === 0) {
    return (
      <p className="text-xs text-[var(--text-secondary)]">
        No images imported. Import backgrounds in the Media tab first.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-1.5 max-h-40 overflow-y-auto">
      {backgrounds.map((bg) => (
        <div
          key={bg.id}
          onClick={() => onSelect(selected === bg.id ? null : bg.id)}
          className={`relative aspect-video rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
            selected === bg.id
              ? 'border-[var(--accent)] shadow-md'
              : 'border-transparent hover:border-[var(--accent)]/40'
          }`}
        >
          <img
            src={convertFileSrc(bg.filePath)}
            alt={bg.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
          {selected === bg.id && (
            <div className="absolute inset-0 bg-[var(--accent)]/20 flex items-center justify-center">
              <span className="text-white text-lg font-bold">&#10003;</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
