import React, { useEffect, useState } from 'react';
import { Search, ArrowRight, Copy, Terminal } from 'lucide-react';

interface CommandAction {
  id: string;
  label: string;
  group: string;
  run: () => void;
  icon: React.ReactNode;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onJump: (sectionId: string) => void;
  onCopyEmail: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onJump,
  onCopyEmail,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const actions: CommandAction[] = [
    { id: 'hero', label: 'Jump to Hero & Profile Photo', group: 'Navigate', run: () => onJump('hero'), icon: <ArrowRight className="h-4 w-4 text-[#A6AEBA]" /> },
    { id: 'about', label: 'Jump to About Anmol', group: 'Navigate', run: () => onJump('about'), icon: <ArrowRight className="h-4 w-4 text-[#A6AEBA]" /> },
    { id: 'projects', label: 'Jump to Projects (Scroll Track)', group: 'Navigate', run: () => onJump('projects'), icon: <ArrowRight className="h-4 w-4 text-[#A6AEBA]" /> },
    { id: 'terminal', label: 'Jump to Developer Terminal', group: 'Navigate', run: () => onJump('terminal'), icon: <Terminal className="h-4 w-4 text-[#D4DAE3]" /> },
    { id: 'skills', label: 'Jump to Skills & Workflow', group: 'Navigate', run: () => onJump('skills'), icon: <ArrowRight className="h-4 w-4 text-[#A6AEBA]" /> },
    { id: 'vault', label: 'Jump to Links & Prompts Vault', group: 'Navigate', run: () => onJump('vault'), icon: <ArrowRight className="h-4 w-4 text-[#A6AEBA]" /> },
    { id: 'gallery', label: 'Jump to Visual Archive', group: 'Navigate', run: () => onJump('gallery'), icon: <ArrowRight className="h-4 w-4 text-[#A6AEBA]" /> },
    { id: 'contact', label: 'Jump to Contact', group: 'Navigate', run: () => onJump('contact'), icon: <ArrowRight className="h-4 w-4 text-[#A6AEBA]" /> },
    { id: 'copy-email', label: 'Copy Email (anamolsir7061@gmail.com)', group: 'Actions', run: onCopyEmail, icon: <Copy className="h-4 w-4 text-[#D4DAE3]" /> },
  ];

  const filtered = actions.filter((a) => a.label.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/16 bg-[#0E0F12] text-[#F5F7FA]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 text-[#9EA7B3]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sections or actions..."
            className="w-full bg-transparent text-sm text-[#F5F7FA] outline-none placeholder:text-[#6E7785]"
          />
          <button
            type="button"
            onClick={onClose}
            className="font-mono-tech rounded border border-white/14 px-1.5 py-0.5 text-[11px] text-[#9EA7B3] hover:text-[#F5F7FA]"
          >
            ESC
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="p-4 text-center text-xs text-[#9EA7B3]">No matching command found.</p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  item.run();
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm text-[#E5E9F0] transition-colors hover:bg-white/8 hover:text-white"
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                <span className="text-[11px] text-[#7D8694]">{item.group}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
