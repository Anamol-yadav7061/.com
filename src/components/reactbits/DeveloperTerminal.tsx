import React, { useRef, useState } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';
import { ANAMOL_PROFILE, CORE_FOCUS_AREAS, PROJECTS, SOCIAL_LINKS } from '../../data/anamolData';

interface TermEntry {
  cmd: string;
  output: string[];
}

const PRESET_COMMANDS = ['whoami', 'projects', 'skills', 'links', 'clear'];

export const DeveloperTerminal: React.FC = () => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<TermEntry[]>([
    {
      cmd: 'whoami',
      output: [
        `${ANAMOL_PROFILE.brand} (${ANAMOL_PROFILE.fullName})`,
        ANAMOL_PROFILE.role,
        `"${ANAMOL_PROFILE.tagline}"`,
      ],
    },
    {
      cmd: 'status --honesty',
      output: [
        'Projects: Prototype / Concept / In Progress (no invented live metrics).',
        'Security focus: Ethical research & responsible disclosure only.',
      ],
    },
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    setInput('');

    if (cmd === 'clear') {
      setHistory([]);
      return;
    }

    let output: string[] = [];
    if (cmd === 'help') {
      output = [
        'Available commands: whoami | projects | skills | links | clear',
      ];
    } else if (cmd === 'whoami') {
      output = [
        `${ANAMOL_PROFILE.brand} — ${ANAMOL_PROFILE.fullName}`,
        ANAMOL_PROFILE.role,
        `Working on: ${ANAMOL_PROFILE.workingOn}`,
      ];
    } else if (cmd === 'projects') {
      output = PROJECTS.map((p, i) => `0${i + 1}. ${p.title.padEnd(22)} [${p.status}]  ${p.category}`);
    } else if (cmd === 'skills') {
      output = [
        `Focus: ${CORE_FOCUS_AREAS.join(' · ')}`,
        'Languages: HTML5, CSS, JS, TS, Python, Java, C++, PHP, Bash, Ruby, Swift, Scala, R, Julia',
      ];
    } else if (cmd === 'links') {
      output = SOCIAL_LINKS.map((s) => `${s.label.padEnd(16)} ${s.url}`);
    } else {
      output = [`Command not found: "${raw.trim()}". Type "help" for available commands.`];
    }

    setHistory((prev) => [...prev.slice(-10), { cmd: raw.trim(), output }]);
    requestAnimationFrame(() => {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/14 bg-[#0A0B0D] font-mono-tech text-xs sm:text-sm">
      {/* Terminal Window Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#111216] px-4 py-3">
        <div className="flex items-center gap-2.5 text-[#D2D7E0]">
          <TerminalIcon className="h-3.5 w-3.5 text-[#9EA7B3]" />
          <span className="text-xs font-medium tracking-wide">anamol@studio — shell</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className="rounded border border-white/10 px-2 py-0.5 text-[11px] text-[#A6AEBA] transition-colors hover:border-white/30 hover:text-white"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Output */}
      <div className="max-h-72 space-y-4 overflow-y-auto p-5 leading-relaxed">
        {history.length === 0 && (
          <p className="text-[#78808C]">Terminal cleared. Type &quot;help&quot; or select a command above.</p>
        )}
        {history.map((entry, idx) => (
          <div key={`${entry.cmd}-${idx}`} className="space-y-1">
            <p className="text-[#F5F7FA]">
              <span className="mr-2 text-[#7C8594]">$</span>
              {entry.cmd}
            </p>
            <div className="space-y-0.5 pl-4 text-[#A9B2BE]">
              {entry.output.map((line, i) => (
                <p key={i} className="break-words">{line}</p>
              ))}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {/* Command Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runCommand(input);
        }}
        className="flex items-center gap-2 border-t border-white/10 bg-[#0D0E11] px-4 py-3"
      >
        <span className="text-[#7C8594]">$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type help, whoami, projects, skills, links, photo..."
          aria-label="Developer terminal command input"
          className="w-full bg-transparent text-xs text-[#F5F7FA] outline-none placeholder:text-[#5F6672] sm:text-sm"
        />
      </form>
    </div>
  );
};
