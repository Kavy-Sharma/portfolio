import React from 'react';
import { useNavigate } from 'react-router-dom';
import { navigateWithReveal } from '../utils/transitionNavigate';
import stats from '../../data/stats.json';

const TOTAL_LABS =
  stats.portswigger.apprentice[0] +
  stats.portswigger.practitioner[0] +
  stats.portswigger.expert[0];

export default function Hero({ onOpenRoom, children }) {
  const navigate = useNavigate();

  const handleOpenResume = (e) => {
    e.preventDefault();
    navigateWithReveal(navigate, '/resume', e);
  };
  return (
    <div className="hero">
      <div>
        <h1>
          <span className="hl l1" data-t="I find the way in.">
            I find the way in.
          </span>
          <span className="hl l2" data-t="Then I close it.">
            Then I close it.
          </span>
        </h1>
        <p style={{ marginTop: '14px' }}>
          I'm Kavy Sharma. I test web apps and networks, and I build the guard that stands between an AI agent and a real door.
        </p>
        <div className="proofs">
          <div>
            <b>{stats.client_tests_plus}+</b>
            <small>client environments as VAPT intern</small>
          </div>
          <div>
            <b>{TOTAL_LABS}</b>
            <small>PortSwigger labs solved</small>
          </div>
          <div>
            <b>Top {stats.tryhackme.top_percent}%</b>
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
