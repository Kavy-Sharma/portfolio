import React, { useRef } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { runWindowGrow } from '../utils/projectTransitions';
import site from '../data/site.json';
import thmData from '../../data/thm.json';

const THM_RANK = thmData.rank ?? site.thm.rank;

export default function Hero({ onOpenRoom, demoteHeading = false, children }) {
  const navigate = useNavigate();
  const busyRef = useRef(false);

  const handleOpenResume = async (e) => {
    e.preventDefault();
    if (busyRef.current) return;
    busyRef.current = true;

    const currentY = window.scrollY;
    try {
      sessionStorage.setItem('home_scroll_y', String(currentY));
      sessionStorage.setItem('restore_home_scroll', String(currentY));
    } catch {}

    const rect = e.currentTarget?.getBoundingClientRect?.() || null;

    try {
      await runWindowGrow({
        rect,
        onSwap: () => {
          flushSync(() => {
            navigate('/resume');
          });
          window.scrollTo(0, 0);
          if (window.lenis) {
            window.lenis.scrollTo(0, { immediate: true, force: true });
          }
        }
      });
    } finally {
      busyRef.current = false;
    }
  };
  const HeadingTag = demoteHeading ? 'p' : 'h1';
  return (
    <div className="hero">
      <div>
        <HeadingTag className="hero-h1">
          <span className="hl l1" data-t="I find the way in.">
            I find the way in.
          </span>
          <span className="hl l2" data-t="Then I close it.">
            Then I close it.
          </span>
        </HeadingTag>
        <p style={{ marginTop: '14px' }}>
          I'm Kavy Sharma. I test web apps and networks, and I build the guard that stands between an AI agent and a real door.
        </p>
        <div className="proofs">
          <div>
            <b>{site.internships.clientTestsPlus}+</b>
            <small>client environments as VAPT intern</small>
          </div>
          <div>
            <b>{site.portswigger.display}</b>
            <small>PortSwigger labs solved</small>
          </div>
          <div>
            <b>Top {THM_RANK}%</b>
            <small>on TryHackMe</small>
          </div>
        </div>
        <div className="row">
          <button
            type="button"
            className="btn p"
            onClick={onOpenRoom}
            data-go="room"
          >
            Knock and come in
          </button>
          <a
            id="hero-resume-btn"
            className="btn"
            href="/resume"
            onClick={handleOpenResume}
          >
            Resume
          </a>
        </div>
        <p className="mono" style={{ marginTop: '12px' }}>
          Cybersecurity &middot; VAPT &middot; AI security &middot; Jodhpur
        </p>
      </div>

      {children}
    </div>
  );
}
