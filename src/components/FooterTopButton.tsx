import React from 'react';
import { SlingButton } from './reactbits/SlingButton';

interface FooterTopButtonProps {
  reducedMotion: boolean;
  ariaLabel: string;
}

export const FooterTopButton: React.FC<FooterTopButtonProps> = ({ reducedMotion, ariaLabel }) => (
  <SlingButton
    size={40}
    padColor="#F5F7FA"
    iconColor="#060607"
    accentColor="#F5F7FA"
    wellColor="#181A1F"
    bandColor="#5A606D"
    strokeWidth={2.5}
    armAt={38}
    maxPull={110}
    particles={12}
    ariaLabel={ariaLabel}
    onSend={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
  />
);
