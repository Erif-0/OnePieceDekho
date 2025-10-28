import { useEffect, useState, memo } from 'react';
import { loadArcs } from '../utils/loadArcs';
import themes from '../utils/themes.json';
import Link from 'next/link';
import Head from 'next/head';
import ContinueWatching from '../components/continueWatching';
import ArcSelectionModal from '../components/ArcSelectionModal';
import dynamic from 'next/dynamic';

const hexToRgb = (hex) => {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result 
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : null;
};

export default function WatchPage() {
  const [arcs, setArcs] = useState([]);
  const [lastWatched, setLastWatched] = useState(null);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [showArcSelection, setShowArcSelection] = useState(false);

  const applyTheme = (theme) => {
    const rgb = {
      bg: hexToRgb(theme.bgColor),
      main: hexToRgb(theme.mainColor),
      sub: hexToRgb(theme.subColor),
      text: hexToRgb(theme.textColor)
    };

    // Calculate contrast for text visibility
    const isDarkBg = isColorDark(theme.bgColor);
    const isDarkMain = isColorDark(theme.mainColor);
    
    document.documentElement.style.setProperty('--deep-space', theme.bgColor);
    document.documentElement.style.setProperty('--deep-space-rgb', rgb.bg);
    document.documentElement.style.setProperty('--crimson-glory', theme.mainColor);
    document.documentElement.style.setProperty('--crimson-glory-rgb', rgb.main);
    document.documentElement.style.setProperty('--coral-glow', theme.subColor);
    document.documentElement.style.setProperty('--coral-glow-rgb', rgb.sub);
    document.documentElement.style.setProperty('--platinum', theme.textColor);
    document.documentElement.style.setProperty('--platinum-rgb', rgb.text);
    document.documentElement.style.setProperty('--text-on-bg', isDarkBg ? '#ffffff' : '#000000');
    document.documentElement.style.setProperty('--text-on-main', isDarkMain ? '#ffffff' : '#000000');
    setSelectedTheme(theme.name);
  };

  // Helper function to determine if a color is dark
  const isColorDark = (hexColor) => {
    const rgb = hexToRgb(hexColor);
    if (!rgb) return true;
    const [r, g, b] = rgb.split(',').map(Number);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness < 128;
  };

  const getRandomTheme = () => {
    const randomIndex = Math.floor(Math.random() * themes.length);
    const theme = themes[randomIndex];
    applyTheme(theme);
    localStorage.setItem('selectedTheme', JSON.stringify(theme));
  };

  useEffect(() => {
    const calculateArcStatus = () => {
      const arcsData = loadArcs().map(arc => {
        const watched = Object.keys(localStorage)
          .filter(k => k.startsWith(`${arc.slug}-`))
          .length;
        return {
          ...arc,
          isCompleted: watched === arc.total_episodes
        };
      }).sort((a, b) => a.isCompleted - b.isCompleted);
      
      setArcs(arcsData);
      setLastWatched(JSON.parse(localStorage.getItem('lastWatched')));
    };

    calculateArcStatus();
    window.addEventListener('storage', calculateArcStatus);
    return () => window.removeEventListener('storage', calculateArcStatus);
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem('selectedTheme');
    if (savedTheme) {
      const theme = JSON.parse(savedTheme);
      applyTheme(theme);
    }
  }, []);

  useEffect(() => {
    // Check if this is the user's first time visiting /watch
    const hasSeenArcSelection = localStorage.getItem('arcSelectionShown');
    if (!hasSeenArcSelection) {
      setShowArcSelection(true);
    }
  }, []);

 // Update the ThemePicker component
const ThemePicker = () => (
  <div className="theme-picker-overlay">
    <div className="theme-picker-modal">
      <div className="theme-picker-header">
        <h3 className="section-header">Choose Theme</h3>
        <button 
          className="close-btn"
          onClick={() => setShowThemePicker(false)}
        >
          &times;
        </button>
      </div>
      <div className="theme-list">
        {themes.map(theme => (
          <div
            key={theme.name}
            className={`theme-item ${selectedTheme === theme.name ? 'active' : ''}`}
            onClick={() => {
              applyTheme(theme);
              localStorage.setItem('selectedTheme', JSON.stringify(theme));
              setShowThemePicker(false);
            }}
          >
            <div className="color-preview">
              <span 
                className="color-circle main-color" 
                style={{ backgroundColor: theme.mainColor }}
              />
              <span 
                className="color-circle sub-color" 
                style={{ backgroundColor: theme.subColor }}
              />
            </div>
            <div className="theme-name">
              {theme.name.toLowerCase().replace(/_/g, ' ')}
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

  return (
    <>
      <Head>
        <title>Watch One Piece | One Piece Dekho</title>
        <meta name="description" content="Watch One Piece arcs and episodes in a streamlined format. Track your progress and continue where you left off." />
      </Head>
      <div className="container-lg py-4">
        <img className="image-bg" src="/static/background.png" alt="Background" />
        
        <ArcSelectionModal 
          isOpen={showArcSelection} 
          onClose={() => setShowArcSelection(false)} 
        />

      <header className="d-flex justify-content-between align-items-center mb-5">
        <Link href="/">
          <img src="/static/logo.svg" alt="Logo" className="nav-logo" />
        </Link>
        <div className="header-buttons">
          <div className="theme-button-group">
            <button
              onClick={() => setShowThemePicker(true)}
              className="theme-btn theme-select"
            >
              <i className="bi bi-palette"></i>
              <span className="btn-text">Theme</span>
            </button>
            <button
              onClick={getRandomTheme}
              className="theme-btn theme-random"
              title="Random Theme"
            >
              <i className="bi bi-dice-5"></i>
            </button>
          </div>
          <Link href="/stats" className="stats-btn">
            <i className="bi bi-bar-chart-line"></i>
            <span className="btn-text">Stats</span>
          </Link>
        </div>
      </header>

      {showThemePicker && <ThemePicker />}

      <ContinueWatching arcs={arcs} lastWatched={lastWatched} />

      <section className="my-5">
        <h2 className="section-header arc-title-saga">Saga Collection</h2>
        <div className="row g-4">
          {arcs.map(arc => (
            <div key={arc.slug} className="col-md-4 col-lg-3">
              <ArcCard arc={arc} isCompleted={arc.isCompleted} />
            </div>
          ))}
        </div>
      </section>
    </div>
    </>
  );
}

const ArcCard = memo(function ArcCard({ arc, isCompleted }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const watched = Object.keys(localStorage)
      .filter(k => k.startsWith(`${arc.slug}-`))
      .length;
    setProgress((watched / arc.total_episodes) * 100);
  }, [arc.slug, arc.total_episodes]);

  const handleClick = () => {
    window.location.href = `/arc/${arc.slug}`;
  };

  return (
    <div 
      className="arc-card"
      onClick={handleClick}
    >
      <div 
        className="arc-poster" 
        style={{ backgroundImage: `url('${arc.image}')` }}
      >
        {isCompleted && (
          <div className="completed-overlay">
            <span>COMPLETED</span>
          </div>
        )}
        <div className="arc-progress">
          <div className="arc-progress-bar" style={{ width: `${progress}%` }}></div>
        </div>
      </div>
      <div className="arc-info">
        <h3 className="arc-title-saga">{arc.name}</h3>
        <div className="arc-episodes">{arc.total_episodes} Episodes</div>
      </div>
    </div>
  );
});