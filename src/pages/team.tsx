import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { Github, Linkedin } from '../components/ui/BrandIcons';
import Reveal from '../components/ui/Reveal';
import { TEAM, type TeamMember } from '../data/teamData';
import './Team.css';

const EASE = [0.16, 1, 0.3, 1] as const;

/* ---------------------------------------------------------- */
/* Outside-click hook - closes the expanded view when a click
   or touch lands anywhere outside the card itself.            */
/* ---------------------------------------------------------- */

const useOutsideClick = (
  ref: React.RefObject<HTMLDivElement | null>,
  onOutsideClick: () => void,
) => {
  useEffect(() => {
    const handle = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) return;
      onOutsideClick();
    };
    document.addEventListener('mousedown', handle);
    document.addEventListener('touchstart', handle);
    return () => {
      document.removeEventListener('mousedown', handle);
      document.removeEventListener('touchstart', handle);
    };
  }, [ref, onOutsideClick]);
};

/* ---------------------------------------------------------- */
/* Scroll lock - freezes the page while the expanded view is
   open and restores the exact scroll position on close.       */
/* ---------------------------------------------------------- */

const SCROLL_KEYS = new Set([' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown']);

const useScrollLock = (panel: React.RefObject<HTMLDivElement | null>) => {
  useEffect(() => {
    // mouse/trackpad: leave the page exactly as it is (no re-layout, scrollbar
    // stays) and just swallow scroll input that isn't meant for the profile.
    // That keeps the opening animation smooth.
    if (window.matchMedia('(pointer: fine)').matches) {
      const canScrollPanel = (target: EventTarget | null) => {
        const el = panel.current;
        return !!el && el.contains(target as Node) && el.scrollHeight > el.clientHeight + 1;
      };
      const onWheel = (e: WheelEvent) => {
        if (!canScrollPanel(e.target)) e.preventDefault();
      };
      const onKey = (e: KeyboardEvent) => {
        if (!SCROLL_KEYS.has(e.key)) return;
        const t = e.target as HTMLElement | null;
        if (t?.closest('input, textarea, select, [contenteditable="true"]')) return;
        if (!canScrollPanel(e.target)) e.preventDefault();
      };
      window.addEventListener('wheel', onWheel, { passive: false });
      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('wheel', onWheel);
        window.removeEventListener('keydown', onKey);
      };
    }
    // touch: pin the body (the only lock iOS respects) and restore the spot
    const scrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    return () => {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo({ top: scrollY, behavior: 'instant' as ScrollBehavior });
    };
  }, [panel]);
};

/* social links - shared by card and expanded view.
   A link that is not set simply gets no icon. */
const Socials: React.FC<{ member: TeamMember; large?: boolean }> = ({ member, large }) => {
  if (!member.github && !member.linkedin) return null;
  return (
    <div className={`team-socials${large ? ' team-socials--lg' : ''}`}>
      {member.github && (
        <a
          href={member.github}
          target="_blank"
          rel="noreferrer"
          aria-label={`${member.name} on GitHub`}
          className="team-socials__gh"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <Github />
        </a>
      )}
      {member.linkedin && (
        <a
          href={member.linkedin}
          target="_blank"
          rel="noreferrer"
          aria-label={`${member.name} on LinkedIn`}
          className="team-socials__in"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <Linkedin />
        </a>
      )}
    </div>
  );
};

/* ---------------------------------------------------------- */
/* Collapsed card - morphs into the expanded view via shared
   layoutIds on the surface, photo, name and role.             */
/* ---------------------------------------------------------- */

const MemberCard: React.FC<{
  member: TeamMember;
  index: number;
  onOpen: (m: TeamMember) => void;
}> = ({ member, index, onOpen }) => {
  const reduce = useReducedMotion();
  return (
    <Reveal as="li" delay={(index % 3) * 0.07}>
      <motion.article
        layoutId={reduce ? undefined : `team-card-${member.id}`}
        className="team-card"
        role="button"
        tabIndex={0}
        aria-label={`${member.name}, ${member.role} - open profile`}
        whileHover={reduce ? undefined : { y: -7, rotate: index % 2 ? 0.5 : -0.5 }}
        transition={{ duration: 0.4, ease: EASE }}
        onClick={() => onOpen(member)}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(member);
          }
        }}
      >
        <div className="team-card__bg" aria-hidden>
          <img src={member.photo} alt="" loading="lazy" />
        </div>

        <motion.div
          layoutId={reduce ? undefined : `team-photo-${member.id}`}
          className="team-card__photo"
        >
          <img src={member.photo} alt={member.name} loading="lazy" />
        </motion.div>

        <div className="team-card__text">
          <motion.span
            layoutId={reduce ? undefined : `team-role-${member.id}`}
            className="team-card__role"
          >
            {member.role}
          </motion.span>
          <motion.h3
            layoutId={reduce ? undefined : `team-name-${member.id}`}
            className="team-card__name"
          >
            {member.name}
          </motion.h3>
          <p className="team-card__tagline">{member.tagline}</p>
        </div>

        <Socials member={member} />
      </motion.article>
    </Reveal>
  );
};

/* profile link: big display word. On hover a solid green block sweeps
   across it like a text selection (the site's "Create." highlight), the
   type flips to ink and the arrow turns to point straight out. */
const ProfileLink: React.FC<{ href: string; label: string; icon: React.ReactNode }> = ({ href, label, icon }) => (
  <a className="tp__link" href={href} target="_blank" rel="noreferrer" aria-label={`${label} (opens in a new tab)`}>
    <span className="tp__link-icon" aria-hidden="true">{icon}</span>
    <span className="tp__link-label" aria-hidden="true">{label}</span>
    <ArrowUpRight className="tp__link-arrow" aria-hidden="true" />
  </a>
);

/* ---------------------------------------------------------- */
/* Expanded profile - the card grown into a detail view.
   Escape / outside click / X all close it; body scroll locks. */
/* ---------------------------------------------------------- */

const MemberProfile: React.FC<{ member: TeamMember; onClose: () => void }> = ({
  member,
  onClose,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useScrollLock(ref);
  useOutsideClick(ref, onClose);

  const [first, ...restName] = member.name.split(' ');
  const last = restName.join(' ');
  const longest = Math.max(first.length, last.length);
  // each letter rises out of its own clip, first name then surname
  const letters = (word: string, offset: number) =>
    Array.from(word).map((ch, i) => (
      <span key={i} className="tp__ch">
        <motion.span
          initial={reduce ? false : { y: '110%' }}
          animate={{ y: '0%' }}
          transition={{ duration: 0.75, ease: EASE, delay: 0.22 + (offset + i) * 0.035 }}
        >
          {ch === ' ' ? ' ' : ch}
        </motion.span>
      </span>
    ));
  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, ease: EASE, delay },
        };

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('.team-profile__close')?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !ref.current) return;
      const focusables = ref.current.querySelectorAll<HTMLElement>(
        'button, [href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open'); // header recedes behind the overlay
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('modal-open');
      opener?.focus();
    };
  }, [onClose]);

  /* portaled to <body>: sections sit in their own stacking contexts
     (.shell main > * has z-index:1), which would trap the overlay
     beneath the fixed header no matter its own z-index */
  return createPortal(
    <div className="team-overlay-wrap">
      <motion.div
        className="team-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35, ease: EASE }}
        onClick={onClose}
      />
      <motion.div
        ref={ref}
        layoutId={reduce ? undefined : `team-card-${member.id}`}
        className="team-profile"
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-profile-name"
        initial={reduce ? { opacity: 0 } : undefined}
        animate={reduce ? { opacity: 1 } : undefined}
        exit={reduce ? { opacity: 0 } : undefined}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <button
          type="button"
          className="team-profile__close"
          aria-label="Close profile"
          onClick={onClose}
        >
          <X />
        </button>

        <div className="tp">
          {/* the photo runs the full height, edge to edge */}
          <motion.div
            layoutId={reduce ? undefined : `team-photo-${member.id}`}
            className="tp__photo"
          >
            <img src={member.photo} alt={member.name} decoding="async" />
          </motion.div>

          <div className="tp__content">
            <motion.span className="tp__kicker" {...enter(0.18)}>
              Community of Coders <i aria-hidden>·</i> 2026-27
            </motion.span>

            {/* first name outlined, surname solid green; letters rise one by one */}
            <h2
              id="team-profile-name"
              className="tp__name"
              aria-label={member.name}
              style={{ '--len': longest } as React.CSSProperties}
            >
              <span className="tp__line tp__line--out" aria-hidden="true">
                {letters(first, 0)}
              </span>
              {last && (
                <span className="tp__line tp__line--fill" aria-hidden="true">
                  {letters(last, first.length)}
                </span>
              )}
            </h2>

            <motion.blockquote className="tp__bio" {...enter(0.55)}>
              <span className="tp__mark" aria-hidden="true">&ldquo;</span>
              <p>{member.bio}</p>
            </motion.blockquote>

            {(member.github || member.linkedin) && (
              <motion.div className="tp__elsewhere" {...enter(0.68)}>
                <span className="tp__elsewhere-k">Elsewhere</span>
                <div className="tp__links">
                  {member.github && <ProfileLink href={member.github} label="GitHub" icon={<Github />} />}
                  {member.linkedin && <ProfileLink href={member.linkedin} label="LinkedIn" icon={<Linkedin />} />}
                </div>
              </motion.div>
            )}
          </div>

          {/* the role runs up the photo's edge like a poster spine credit */}
          <motion.span
            className="tp__role"
            initial={reduce ? false : { clipPath: 'inset(100% 0 0 0)' }}
            animate={{ clipPath: 'inset(0% 0 0 0)' }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
          >
            {member.role}
          </motion.span>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
};

/* ---------------------------------------------------------- */

const Team: React.FC = () => {
  const [selected, setSelected] = useState<TeamMember | null>(null);
  const close = useCallback(() => setSelected(null), []);

  // get the bio font ready before anyone opens a profile, so the first
  // opening never swaps fonts (and reflows) mid-animation
  useEffect(() => {
    document.fonts?.load("italic 400 1em 'Fraunces'").catch(() => {});
  }, []);

  return (
    <section className="section team-page">
      <div className="container">
        <div className="team-page__head">
          <Reveal>
            <span className="eyebrow">The people behind CoC</span>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="section-title">
              Meet the <span className="mark">team.</span>
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="team-page__intro">
              The core of Community of Coders for 2026-27 - the crew that does it all, from taking
              permissions and scheduling to organizing the events and making sure every one of them runs smoothly.
            </p>
          </Reveal>
        </div>

        <ul className="team-grid">
          {TEAM.map((member, i) => (
            <MemberCard key={member.id} member={member} index={i} onOpen={setSelected} />
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {selected && <MemberProfile member={selected} onClose={close} />}
      </AnimatePresence>
    </section>
  );
};

export default Team;
