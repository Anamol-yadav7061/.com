import React, { useCallback, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { ANAMOL_PROFILE, SOCIAL_LINKS } from '../data/anamolData';
import { BellToggle } from './reactbits/BellToggle';
import { HoldButton } from './reactbits/HoldButton';
import { SlideCommit } from './reactbits/SlideCommit';
import { FoldSend } from './reactbits/FoldSend';
import type { SiteLang } from './OrbitShowcaseBand';

interface ContactSectionProps {
  lang: SiteLang;
  showToast: (msg: string) => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ lang, showToast }) => {
  const isHi = lang === 'hi';
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [followSaved, setFollowSaved] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');

  const handleCopyEmail = useCallback(() => {
    void navigator.clipboard.writeText(ANAMOL_PROFILE.email);
    setCopiedEmail(true);
    showToast(isHi ? 'ईमेल कॉपी हो गया' : 'Email copied to clipboard');
    window.setTimeout(() => setCopiedEmail(false), 2000);
  }, [isHi, showToast]);

  const handleFoldSend = useCallback(async () => {
    if (!contactName.trim() || !contactMsg.trim()) {
      throw new Error(
        isHi ? 'कृपया अपना नाम और संदेश दोनों भरें।' : 'Please fill in both your name and message.'
      );
    }
    const subject = encodeURIComponent(`Portfolio inquiry from ${contactName.trim()}`);
    const body = encodeURIComponent(
      `${contactMsg.trim()}\n\nFrom: ${contactName.trim()}${
        contactEmail.trim() ? ` (${contactEmail.trim()})` : ''
      }`
    );
    window.location.href = `mailto:${ANAMOL_PROFILE.email}?subject=${subject}&body=${body}`;
  }, [contactName, contactEmail, contactMsg, isHi]);

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <p className="font-mono-tech text-xs tracking-[0.16em] text-[#A6AEBA] uppercase">
          {isHi ? '08. संपर्क' : '08. Contact'}
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-4xl">
          {isHi ? 'आइए कुछ उपयोगी बनाएं या सुरक्षित करें' : 'Let’s Build or Secure Something Useful'}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#C4CBD6]">
          {isHi
            ? 'आप मुझसे इन विषयों पर पूछ सकते हैं: वेब डेवलपमेंट, ऐप डेवलपमेंट, बग बाउंटी, एथिकल हैकिंग और अकाउंट/पासवर्ड सुरक्षा।'
            : `Ask me about: ${ANAMOL_PROFILE.askAbout}`}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <HoldButton
            doneLabel={copiedEmail ? (isHi ? 'ईमेल कॉपी हुआ' : 'Email copied') : isHi ? 'कॉपी हुआ' : 'Copied'}
            icon={<Copy className="h-3.5 w-3.5" />}
            doneIcon={<Check className="h-3.5 w-3.5" />}
            backgroundColor="#181A1F"
            fillColor="#F5F7FA"
            textColor="#F5F7FA"
            fillTextColor="#060607"
            size="md"
            radius={14}
            holdTime={950}
            releaseTime={200}
            wave={true}
            glow={true}
            resetAfter={1400}
            onHold={handleCopyEmail}
            onTap={() => showToast(isHi ? 'ईमेल कॉपी करने के लिए दबाकर रखें' : 'Hold to copy email')}
          >
            {isHi ? 'ईमेल कॉपी करें' : 'Hold to copy email'}
          </HoldButton>

          <BellToggle
            offLabel={isHi ? 'अपडेट्स पाएं' : 'Follow updates'}
            onLabel={isHi ? 'सेव किया गया' : 'Alerts saved'}
            color="#F5F7FA"
            background="#181A1F"
            onColor="#060607"
            onBackground="#F5F7FA"
            size="md"
            radius={14}
            clapper={true}
            waves={true}
            badge={false}
            pressed={followSaved}
            onChange={(next) => {
              setFollowSaved(next);
              showToast(
                next
                  ? isHi
                    ? 'लोकली सेव हुआ — लाइव अपडेट्स के लिए GitHub या Telegram फॉलो करें'
                    : 'Marked locally — follow GitHub or Telegram for live updates'
                  : isHi
                  ? 'अपडेट मार्कर हटाया गया'
                  : 'Update marker cleared'
              );
            }}
          />
        </div>
        <div className="mt-6">
          <SlideCommit
            label={isHi ? 'GitHub खोलने के लिए स्लाइड करें' : 'Slide to open GitHub'}
            doneLabel={isHi ? 'खुल गया' : 'Opened'}
            errorLabel={isHi ? 'ब्लॉक हुआ' : 'Blocked'}
            trackColor="#181A1F"
            handleColor="#F5F7FA"
            successColor="#D4DAE3"
            dangerColor="#f29b91"
            width={260}
            height={50}
            radius={25}
            holdMs={1300}
            onConfirm={() => {
              window.open(
                `https://github.com/${ANAMOL_PROFILE.githubUsername}`,
                '_blank',
                'noopener,noreferrer'
              );
            }}
          />
        </div>
        <p className="mt-3 font-mono-tech text-xs text-[#9EA7B3]">{ANAMOL_PROFILE.email}</p>

        <div className="mt-7 grid grid-cols-2 gap-2.5 text-sm">
          {SOCIAL_LINKS.filter((s) => s.id !== 'email').map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-between rounded-xl border border-white/12 bg-[#0E0F12]/85 px-3.5 py-2.5 text-xs font-medium text-[#E5E9F0] transition-colors hover:border-white/40 hover:text-white"
            >
              <span className="truncate">{s.label}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#8E97A4]" />
            </a>
          ))}
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-white/14 bg-[#0B0C0F]/86 p-6 sm:p-8 lg:col-span-7">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#F5F7FA]">
            {isHi ? 'सीधा संदेश भेजें' : 'Send a Direct Message'}
          </h3>
          <p className="mt-1 text-xs text-[#9EA7B3]">
            {isHi
              ? 'यह आपके मेल ऐप में सीधा ईमेल ड्राफ्ट तैयार करता है।'
              : 'Prepares a direct email draft via your mail app (no backend email relay configured).'}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs text-[#A6AEBA]">
            <span>{isHi ? 'नाम' : 'Name'}</span>
            <input
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder={isHi ? 'आपका नाम' : 'Your name'}
              className="mt-1.5 h-11 w-full rounded-xl border border-white/14 bg-[#060607]/90 px-4 text-sm text-[#F5F7FA] placeholder:text-[#66707E]"
            />
          </label>
          <label className="block text-xs text-[#A6AEBA]">
            <span>{isHi ? 'ईमेल (वैकल्पिक)' : 'Email (optional)'}</span>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 h-11 w-full rounded-xl border border-white/14 bg-[#060607]/90 px-4 text-sm text-[#F5F7FA] placeholder:text-[#66707E]"
            />
          </label>
        </div>

        <label className="block text-xs text-[#A6AEBA]">
          <span>{isHi ? 'संदेश' : 'Message'}</span>
          <textarea
            required
            rows={4}
            value={contactMsg}
            onChange={(e) => setContactMsg(e.target.value)}
            placeholder={
              isHi
                ? 'सहयोग, प्रोजेक्ट विचार, या सुरक्षा से जुड़ा सवाल...'
                : 'Collaboration, project idea, or security question...'
            }
            className="mt-1.5 w-full rounded-xl border border-white/14 bg-[#060607]/90 p-4 text-sm text-[#F5F7FA] placeholder:text-[#66707E]"
          />
        </label>

        <div className="pt-1">
          <FoldSend
            onSend={handleFoldSend}
            onSuccess={() =>
              showToast(
                isHi ? 'आपके मेल ऐप में ड्राफ्ट तैयार है' : 'Email draft ready in your mail app'
              )
            }
            onError={(err) =>
              showToast(
                err instanceof Error
                  ? err.message
                  : isHi
                  ? 'कृपया संदेश पूरा करें'
                  : 'Please complete your message'
              )
            }
            label={isHi ? 'संदेश भेजें' : 'Send message'}
            pendingLabel={isHi ? 'भेजा जा रहा है' : 'Sending'}
            successLabel={isHi ? 'भेज दिया' : 'Sent'}
            retryLabel={isHi ? 'दोबारा कोशिश करें' : 'Try again'}
            background="#242426"
            color="#fafafa"
            successColor="#8cd8b6"
            errorColor="#f29b91"
            width={176}
            height={50}
            radius={14}
            foldDuration={480}
            flightDuration={570}
            resetDelay={1700}
          />
        </div>
      </div>
    </div>
  );
};
