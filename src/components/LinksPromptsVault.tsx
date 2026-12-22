import React, { useState } from 'react';
import { ExternalLink, Copy } from 'lucide-react';
import { PromptItem, VaultLink } from '../data/anamolData';
import { RubberSegment } from './reactbits/RubberSegment';

interface LinksPromptsVaultProps {
  vaultLinks: VaultLink[];
  prompts: PromptItem[];
  onNotify: (msg: string) => void;
}

/**
 * Strictly read-only curated links & prompts showcase.
 * Visitors cannot add, import, or delete entries — only the owner edits data in code.
 */
export const LinksPromptsVault: React.FC<LinksPromptsVaultProps> = ({
  vaultLinks,
  prompts,
  onNotify,
}) => {
  const [tab, setTab] = useState<'links' | 'prompts'>('links');

  return (
    <div className="rounded-2xl border border-white/12 bg-[#0B0C0F]/82 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <RubberSegment
          items={[
            { value: 'links', label: `Official Links (${vaultLinks.length})` },
            { value: 'prompts', label: `Curated Prompts (${prompts.length})` },
          ]}
          value={tab}
          onChange={(val) => setTab(val as 'links' | 'prompts')}
          trackColor="#14161B"
          thumbColor="#F5F7FA"
          textColor="#F5F7FA"
          activeTextColor="#060607"
          size="md"
          radius={13}
          inset={4}
          equalSlots={false}
          stretch={100}
          squash={3}
          glide={75}
          draggable={true}
          aria-label="Resource section"
        />
      </div>

      {tab === 'links' ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {vaultLinks.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#08090C]/85 p-4 transition-colors hover:border-white/35"
            >
              <div className="min-w-0">
                <p className="text-[11px] text-[#8E97A4]">
                  {item.category}
                  {item.note ? ` · ${item.note}` : ''}
                </p>
                <p className="mt-1 truncate text-sm font-medium text-[#F5F7FA] group-hover:text-white">
                  {item.title}
                </p>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-[#8E97A4] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
            </a>
          ))}
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {prompts.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-white/10 bg-[#08090C]/85 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] text-[#8E97A4]">{p.category}</p>
                  <h4 className="font-display text-base font-semibold text-[#F5F7FA]">
                    {p.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(p.content);
                    onNotify('Prompt copied');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/14 px-3 py-1 text-xs text-[#C9D0DA] transition-colors hover:border-white/40 hover:text-white"
                >
                  <Copy className="h-3 w-3" />
                  Copy
                </button>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A6AEBA]">{p.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
