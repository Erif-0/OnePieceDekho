import { useRouter } from 'next/router';
import { useEffect, useState, memo, useCallback, useMemo } from 'react';
import { loadArcs } from '../../utils/loadArcs';
import ProgressChart from '../../components/ProgressChart';
import Link from 'next/link';
import Head from 'next/head';
import themes from '../../utils/themes.json';

export default function ArcDetailPage() {
  const router = useRouter();
  const { slug } = router.query;
  const [arc, setArc] = useState(null);
  const [currentEpisode, setCurrentEpisode] = useState(null);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [showOverlay, setShowOverlay] = useState(true);

  useEffect(() => {
    const arcs = loadArcs();
    const foundArc = arcs.find(a => a.slug === slug);
    setArc(foundArc);
    
    if (foundArc) {
      const urlParams = new URLSearchParams(window.location.search);
      const initialEp = urlParams.get('ep') || foundArc.episode_details[0].number;
      setCurrentEpisode(foundArc.episode_details.find(ep => ep.number === initialEp));
    }

    // Load saved theme
    const savedTheme = localStorage.getItem('selectedTheme');
    if (savedTheme) {
      const theme = JSON.parse(savedTheme);
      applyTheme(theme);
      setSelectedTheme(theme.name);
    }
  }, [slug]);

  const applyTheme = (theme) => {
    const rgb = {
      bg: hexToRgb(theme.bgColor),
      main: hexToRgb(theme.mainColor),
      sub: hexToRgb(theme.subColor),
      text: hexToRgb(theme.textColor)
    };

    document.documentElement.style.setProperty('--deep-space', theme.bgColor);
    document.documentElement.style.setProperty('--deep-space-rgb', rgb.bg);
    document.documentElement.style.setProperty('--crimson-glory', theme.mainColor);
    document.documentElement.style.setProperty('--crimson-glory-rgb', rgb.main);
    document.documentElement.style.setProperty('--coral-glow', theme.subColor);
    document.documentElement.style.setProperty('--coral-glow-rgb', rgb.sub);
    document.documentElement.style.setProperty('--platinum', theme.textColor);
    document.documentElement.style.setProperty('--platinum-rgb', rgb.text);
  };

  const hexToRgb = (hex) => {
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result 
      ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
      : null;
  };

  const getRandomTheme = () => {
    const randomIndex = Math.floor(Math.random() * themes.length);
    const theme = themes[randomIndex];
    applyTheme(theme);
    localStorage.setItem('selectedTheme', JSON.stringify(theme));
    setSelectedTheme(theme.name);
  };

  // Reset overlay when episode changes
  useEffect(() => {
    setShowOverlay(true);
  }, [currentEpisode]);

  const nextArc = useMemo(() => {
    if (!arc) return null;
    const arcs = loadArcs();
    const idx = arcs.findIndex(a => a.slug === arc.slug);
    if (idx >= 0 && idx < arcs.length - 1) {
      return arcs[idx + 1];
    }
    return null;
  }, [arc]);

  const handleOverlayClick = () => {
    setShowOverlay(false);
  };

  const handleNextEpisode = () => {
    if (!arc || !currentEpisode) return;
    const currentIndex = arc.episode_details.findIndex(ep => ep.number === currentEpisode.number);
    if (currentIndex < arc.episode_details.length - 1) {
      const nextEpisode = arc.episode_details[currentIndex + 1];
      setCurrentEpisode(nextEpisode);
      // Update URL to persist episode across refreshes
      router.push(`/arc/${arc.slug}?ep=${nextEpisode.number}`, undefined, { shallow: true });
      // Mark current episode as watched when moving to next
      localStorage.setItem(`${arc.slug}-${currentEpisode.number}`, 'true');
      localStorage.setItem('lastWatched', JSON.stringify({
        arcSlug: arc.slug,
        episodeNumber: nextEpisode.number,
        timestamp: Date.now()
      }));
    }
  };

  const handleGoToNextArc = () => {
    if (!arc || !nextArc) return;
    try {
      // Mark all episodes in current arc as watched
      arc.episode_details.forEach(ep => {
        localStorage.setItem(`${arc.slug}-${ep.number}`, 'true');
      });

      // Set last watched to first episode of next arc
      const firstNext = nextArc.episode_details[0];
      localStorage.setItem('lastWatched', JSON.stringify({
        arcSlug: nextArc.slug,
        episodeNumber: firstNext.number,
        timestamp: Date.now()
      }));

      // Navigate to next arc first episode
      router.push(`/arc/${nextArc.slug}?ep=${firstNext.number}`);
    } catch (e) {
      // Fallback navigation even if storage fails
      const firstNext = nextArc.episode_details[0];
      router.push(`/arc/${nextArc.slug}?ep=${firstNext.number}`);
    }
  };

  // Theme Picker Component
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
                setSelectedTheme(theme.name);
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

  if (!arc) return <div className="container-lg py-4">Loading...</div>;

  return (
    <>
      <Head>
        <title>{arc.name} Arc | One Piece Dekho</title>
        <meta name="description" content={`Watch ${arc.name} arc episodes. ${arc.total_episodes} episodes available.`} />
      </Head>
      <div className="arc-watch-container">
        <img className="image-bg" src="/static/background.png" alt="Background" />

      <div className="top-bar">
        <div className="top-bar-left">
          <Link href="/watch" className="back-btn">
            <i className="bi bi-arrow-left"></i>
            <span>Back to Arcs</span>
          </Link>
          <h1 className="arc-title">{arc.name}</h1>
        </div>
        <div className="top-bar-right">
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
          <div className="progress-circle">
            <ProgressChart arc={arc} />
          </div>
        </div>
      </div>

      {showThemePicker && <ThemePicker />}

      <main className="main-content">
        <div className="content-layout">
          <div className="video-section">
            {currentEpisode && (
              <>
                <div className="video-container">
                  <iframe
                    src={currentEpisode.link}
                    allowFullScreen
                    className="video-frame"
                  />
                  {showOverlay && (
                    <div 
                      className="iframe-overlay"
                      onClick={handleOverlayClick}
                      title="Click to enable video player"
                    >
                      <div className="overlay-message">
                        <i className="bi bi-play-circle"></i>
                        <span>Click to play video</span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="episode-navigation">
                  <div className="episode-info">
                    <div className="episode-header">
                      <span className="episode-label">Episode {currentEpisode.number}</span>
                      {currentEpisode.title && (
                        <span className="episode-title-display">- {currentEpisode.title}</span>
                      )}
                    </div>
                    {currentEpisode.note && (
                      <div className="episode-note">
                        <i className="bi bi-info-circle"></i>
                        <span>{currentEpisode.note}</span>
                      </div>
                    )}
                    {currentEpisode.type && currentEpisode.type !== "Episode" && (
                      <span className="episode-type">{currentEpisode.type}</span>
                    )}
                  </div>
                  {currentEpisode.number < arc.total_episodes ? (
                    <button className="next-episode-btn" onClick={handleNextEpisode}>
                      <i className="bi bi-play-fill"></i>
                      <span>Next Episode</span>
                    </button>
                  ) : (
                    nextArc && (
                      <button className="next-episode-btn" onClick={handleGoToNextArc}>
                        <i className="bi bi-fast-forward-fill"></i>
                        <span>Go to the Next Arc</span>
                      </button>
                    )
                  )}
                </div>
              </>
            )}
          </div>

          <div className="episodes-section">
            <h2 className="episodes-title">Episodes</h2>
            <div className="episodes-grid">
              {arc.episode_details.map(ep => (
                <EpisodeCard
                  key={ep.number}
                  ep={ep}
                  arcSlug={arc.slug}
                  current={currentEpisode?.number === ep.number}
                  setCurrent={setCurrentEpisode}
                />
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
    </>
  );
}

const EpisodeCard = memo(function EpisodeCard({ ep, arcSlug, current, setCurrent }) {
  const [watched, setWatched] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setWatched(localStorage.getItem(`${arcSlug}-${ep.number}`) === 'true');
  }, [arcSlug, ep.number]);

  const handleClick = useCallback(() => {
    setCurrent(ep);
    // Update URL to persist episode across refreshes
    router.push(`/arc/${arcSlug}?ep=${ep.number}`, undefined, { shallow: true });
    if (!watched) {
      localStorage.setItem(`${arcSlug}-${ep.number}`, 'true');
      localStorage.setItem('lastWatched', JSON.stringify({
        arcSlug,
        episodeNumber: ep.number,
        timestamp: Date.now()
      }));
      setWatched(true);
    }
  }, [ep, arcSlug, watched, setCurrent, router]);

  const tooltipText = ep.note ? `${ep.title ? ep.title + ' - ' : ''}${ep.note}` : (ep.title || '');

  return (
    <button 
      className={`episode-btn ${current ? 'current' : ''} ${watched ? 'watched' : ''} ${ep.note ? 'has-note' : ''}`}
      onClick={handleClick}
      title={tooltipText}
    >
      <span className="episode-number">{ep.number}</span>
      {ep.note && <span className="episode-badge">!</span>}
      {watched && <i className="bi bi-check-circle-fill"></i>}
      {current && <i className="bi bi-play-circle-fill"></i>}
    </button>
  );
});