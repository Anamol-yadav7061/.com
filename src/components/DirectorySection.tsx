import React from 'react';
import {
  CommandLineIcon,
  Folder01Icon,
  Github01Icon,
  Globe02Icon,
  Layers01Icon,
  Link01Icon,
  Shield01Icon,
  SparklesIcon,
  UserCircleIcon,
} from '@hugeicons/core-free-icons';
import { BranchedMenu, type BranchedMenuItem } from './reactbits/BranchedMenu';

interface DirectorySectionProps {
  onSelect: (value: string) => void;
}

const DIRECTORY_ITEMS: BranchedMenuItem[] = [
  {
    label: 'Explore ANAMOL',
    children: [
      { value: 'sec:orbit', label: '360° Orbit Stage', icon: Globe02Icon },
      { value: 'sec:about', label: 'About & Mission', icon: UserCircleIcon },
      { value: 'sec:projects', label: 'Selected Work', icon: Folder01Icon },
      { value: 'sec:terminal', label: 'Developer Terminal', icon: CommandLineIcon },
      { value: 'sec:gallery', label: 'Visual Archive', icon: Layers01Icon },
    ],
  },
  {
    label: 'Official Channels',
    children: [
      { value: 'ext:https://github.com/Anamol-yadav7061', label: 'GitHub Main', icon: Github01Icon },
      { value: 'ext:https://github.com/anamolsir7061-lab', label: 'GitHub Lab', icon: Shield01Icon },
      { value: 'ext:https://t.me/AnamolKumarsir', label: 'Telegram', icon: Link01Icon },
      { value: 'ext:https://x.com/AnamolkumarXA', label: 'X (Twitter)', icon: SparklesIcon },
    ],
  },
];

export const DirectorySection: React.FC<DirectorySectionProps> = ({ onSelect }) => (
  <BranchedMenu
    items={DIRECTORY_ITEMS}
    defaultOpen={[0]}
    defaultActive="sec:orbit"
    onSelect={onSelect}
    color="#F5F7FA"
    accentColor="#F5F7FA"
    lineColor="#3a3d45"
    width={290}
  />
);
