import { usePresentationStore } from "../../stores/presentationStore";

interface ToolbarProps {
  onOpenSongEditor: () => void;
  onOpenDisplayManager: () => void;
}

export function Toolbar({
  onOpenSongEditor,
  onOpenDisplayManager,
}: ToolbarProps) {
  const isBlackout = usePresentationStore((s) => s.isBlackout);
  const setBlackout = usePresentationStore((s) => s.setBlackout);
  const clearOutput = usePresentationStore((s) => s.clearOutput);

  return (
    <div className="h-11 bg-[var(--bg-secondary)] border-b border-[var(--border)] flex items-center px-4 gap-3 select-none shrink-0">
      {/* App title */}
      <span className="font-bold text-sm mr-1 text-[var(--accent)] tracking-tight">
        Vision Presenter
      </span>

      <div className="w-px h-5 bg-[var(--border)]" />

      {/* Quick access */}
      <ToolbarBtn onClick={onOpenSongEditor} label="Song Editor" />
      <ToolbarBtn onClick={onOpenDisplayManager} label="Displays" />

      <div className="flex-1" />

      {/* Live controls */}
      <button
        onClick={() => setBlackout(!isBlackout)}
        className={`px-3 py-1 text-xs font-bold rounded transition-colors uppercase tracking-wide ${
          isBlackout
            ? "bg-red-600 text-white"
            : "bg-[var(--bg-tertiary)] hover:bg-red-600/80 text-[var(--text-secondary)] hover:text-white"
        }`}
      >
        {isBlackout ? "Blackout ON" : "Blackout"}
      </button>

      <button
        onClick={clearOutput}
        className="px-3 py-1 text-xs font-medium rounded bg-[var(--bg-tertiary)] hover:bg-gray-600 text-[var(--text-secondary)] hover:text-white transition-colors"
      >
        Clear
      </button>
    </div>
  );
}

function ToolbarBtn({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className="px-2.5 py-1 text-xs font-medium rounded hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
    >
      {label}
    </button>
  );
}
