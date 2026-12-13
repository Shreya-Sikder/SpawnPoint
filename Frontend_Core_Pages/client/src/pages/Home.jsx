import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';

const GAMES = {
  val: { name: 'Valorant', logo: '/assets/games/valorant.png', color: '#FF4655', h: 12, wm: 92 },
  fc: { name: 'EA FC', logo: '/assets/games/eafc.png', color: '#5B8CFF', h: 9, wm: 44 },
  pubg: { name: 'PUBG Mobile', logo: '/assets/games/pubg-mobile.png', color: '#F2A900', h: 13, wm: 92 },
};
const RANKS = ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ascendant', 'Immortal', 'Radiant'];
const rankIcon = (text) => {
  const rank = RANKS.find((r) => text.includes(r));
  return rank ? `/assets/ranks/${rank.toLowerCase()}.png` : null;
};

// Sample listings that show what scrim booking will look like. Scrims aren't built yet.
const SCRIMS = [
  { id: 'a', g: 'val', team: 'The Covenant', short: 'TC', time: '20:00', level: 'Ascendant', img: '/assets/teams/covenant.jpg' },
  { id: 'b', g: 'pubg', team: 'Delta Squad lobby', short: 'DS', time: '20:30', level: '11 of 16 squads' },
  { id: 'c', g: 'fc', team: 'Rupsha Rovers', short: 'RR', time: '21:00', level: 'Division 3+' },
  { id: 'd', g: 'val', team: 'Rising Viperz', short: 'RV', time: '21:30', level: 'Immortal', img: '/assets/teams/viperz.jpg', pos: 'center 30%' },
  { id: 'e', g: 'fc', team: 'Gulshan United', short: 'GU', time: '22:30', level: 'Pro Clubs' },
  { id: 'g', g: 'val', team: 'RV Gaming', short: 'RV', time: '22:00', level: 'Ascendant', img: '/assets/teams/rv-enc.jpg', pos: 'center 25%' },
  { id: 'h', g: 'val', team: 'A1 x RG Esports', short: 'A1', time: '23:00', level: 'Diamond', img: '/assets/teams/a1rg.jpg' },
  { id: 'f', g: 'pubg', team: 'Bay of Bengal lobby', short: 'BB', time: '23:30', level: '6 of 16 squads' },
];
const FILTERS = [['all', 'All'], ['val', 'Valorant'], ['fc', 'EA FC'], ['pubg', 'PUBG Mobile']];

const STEPS = [
  { title: 'Create your profile', text: 'Add your rank and role.' },
  { title: 'Find your squad', text: 'Scrims, duos and teams.' },
  { title: 'Train', text: 'Practice and book coaches.' },
  { title: 'Get discovered', text: 'Orgs reach out to you.' },
];

const Icon = ({ d }) => (
  <span className="bento-icon" aria-hidden="true">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
  </span>
);

export default function Home() {
  const { user } = useAuth();
  const [filter, setFilter] = useState('all');
  const scrims = SCRIMS.filter((s) => filter === 'all' || s.g === filter).slice(0, 4);
  const primary = user
    ? { to: '/duo', label: 'Find a duo' }
    : { to: '/signup', label: 'Sign up free' };

  return (
    <main className="home">
      <section className="home-hero">
        <h1>Squad up, Bangladesh</h1>
        <p>Scrims, teammates and coaches in one place.</p>
        <div className="home-ctas">
          <Link to={primary.to} className="btn btn-primary btn-lg">{primary.label}</Link>
          <a href="#scrims" className="btn btn-ghost btn-lg">Browse scrims</a>
        </div>
        <ul className="home-games" aria-label="Games">
          <li><img src={GAMES.val.logo} alt="Valorant" style={{ height: 46 }} /></li>
          <li><img src={GAMES.fc.logo} alt="EA Sports FC" style={{ height: 30 }} /></li>
          <li><img src={GAMES.pubg.logo} alt="PUBG Mobile" style={{ height: 46 }} /></li>
        </ul>
      </section>

      <section id="scrims" className="home-section container" aria-labelledby="scrims-h">
        <div className="home-section-head">
          <div>
            <h2 id="scrims-h">Open scrims</h2>
            <p className="muted">Scrim booking is coming soon. These are sample listings.</p>
          </div>
          <div role="tablist" aria-label="Game" className="pill-tabs">
            {FILTERS.map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={filter === id}
                className={filter === id ? 'is-on' : ''} onClick={() => setFilter(id)}>{label}</button>
            ))}
          </div>
        </div>
        <div className="scrim-grid">
          {scrims.map((s) => {
            const gm = GAMES[s.g];
            const icon = rankIcon(s.level);
            return (
              <article key={s.id} className="scrim-card">
                <div className="scrim-banner" style={s.img ? undefined : { background: `radial-gradient(120% 130% at 100% 0%, ${gm.color}66, transparent 60%), linear-gradient(135deg, #22242A, #16171B)` }}>
                  {s.img ? (
                    <img src={s.img} alt={`${s.team} banner`} className="scrim-img" style={{ objectPosition: s.pos || 'center' }} />
                  ) : (
                    <>
                      <span className="scrim-short">{s.short}</span>
                      <img src={gm.logo} alt="" className="scrim-wm" style={{ height: gm.wm }} />
                    </>
                  )}
                  <span className="scrim-game"><img src={gm.logo} alt={gm.name} style={{ height: gm.h }} /></span>
                </div>
                <div className="scrim-body">
                  <h3>{s.team}</h3>
                  <p>{icon && <img src={icon} alt="" />}{s.time}, {s.level}</p>
                  <button type="button" className="btn btn-ghost scrim-btn" disabled>Coming soon</button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="home-band" aria-labelledby="mod-h">
        <div className="container home-section">
          <h2 id="mod-h" className="center">Everything in one place</h2>
          <div className="bento">
            <Link to="/duo" className="bento-card bento-duo">
              <h3>Duo finder</h3>
              <p>Post your rank and role. Someone accepts, you chat and queue together.</p>
              <div className="bento-ranks" aria-hidden="true">
                {['gold', 'platinum', 'diamond', 'ascendant', 'immortal'].map((r) => <img key={r} src={`/assets/ranks/${r}.png`} alt="" />)}
              </div>
              <span className="bento-cta">Find a duo</span>
            </Link>

            <a href="#scrims" className="bento-card bento-scrims">
              <h3>Scrims</h3>
              <p>Book practice matches with teams at your level.</p>
              <div className="bento-banners" aria-hidden="true">
                <img src="/assets/teams/covenant.jpg" alt="" />
                <img src="/assets/teams/viperz.jpg" alt="" style={{ objectPosition: 'center 30%' }} />
                <img src="/assets/teams/rv-enc.jpg" alt="" style={{ objectPosition: 'center 25%' }} />
              </div>
              <span className="bento-cta">Browse scrims</span>
            </a>

            <div className="bento-card bento-small">
              <Icon d="M3 9l9-5l9 5l-9 5zM7 11.5V16c3 2 7 2 10 0v-4.5" />
              <h3>Coaching</h3>
              <p>Verified coaches. Payment is held until the session ends.</p>
              <span className="soon-tag">Coming soon</span>
            </div>

            <div className="bento-card bento-small">
              <Icon d="M12 3l8 3v6c0 4.5-3.5 7.5-8 9c-4.5-1.5-8-4.5-8-9V6z" />
              <h3>Teams</h3>
              <p>Build your roster and post open roles.</p>
              <span className="soon-tag">Coming soon</span>
            </div>

            <div className="bento-card bento-small">
              <Icon d="M8 4h8v5a4 4 0 0 1-8 0zM5 5h3M16 5h3M12 13v4M8 20h8" />
              <h3>Tournaments</h3>
              <p>Every local tournament on one board.</p>
              <span className="soon-tag">Coming soon</span>
            </div>

            <div className="bento-card bento-small bento-wide">
              <Icon d="M4 7h16v12H4zM9 7V5h6v2M4 12h16" />
              <span className="bento-wide-text">
                <h3>Sponsors and creators</h3>
                <p>Teams and creators get found by brands and orgs.</p>
              </span>
              <span className="soon-tag">Coming soon</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-band" aria-labelledby="how-h">
        <div className="home-section home-how">
          <h2 id="how-h" className="center">How it works</h2>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="step-n" aria-hidden="true">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="home-band home-final">
        <h2>Ready to spawn in?</h2>
        <Link to={user ? '/duo' : '/signup'} className="btn btn-primary btn-lg">{user ? 'Find a duo' : 'Create your account'}</Link>
      </section>

      <footer className="home-footer">
        <div className="container">
          <span>SpawnPoint, a CSE 3422 project at UIU</span>
          <span>Valorant, EA FC, PUBG Mobile</span>
        </div>
      </footer>
    </main>
  );
}
