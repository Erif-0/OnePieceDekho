import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { loadArcs } from '../utils/loadArcs';

export default function ArcSelectionModal({ isOpen, onClose }) {
  const [arcs, setArcs] = useState([]);
  const router = useRouter();

  useEffect(() => {
    setArcs(loadArcs());
  }, []);

  const markPreviousArcsAsWatched = (selectedArcIndex) => {
    // Mark all episodes in arcs before the selected arc as watched
    for (let i = 0; i < selectedArcIndex; i++) {
      const arc = arcs[i];
      arc.episode_details.forEach((episode) => {
        // Use episode.number instead of index to match the arc page tracking
        const episodeKey = `${arc.slug}-${episode.number}`;
        localStorage.setItem(episodeKey, 'true');
      });
    }
    // Trigger storage event to update UI
    window.dispatchEvent(new Event('storage'));
  };

  const handleArcSelect = (arcSlug, arcIndex) => {
    // Mark all previous arcs as watched
    markPreviousArcsAsWatched(arcIndex);
    
    localStorage.setItem('arcSelectionShown', 'true');
    onClose();
    router.push(`/arc/${arcSlug}`);
  };

  const handleStartFromBeginning = () => {
    localStorage.setItem('arcSelectionShown', 'true');
    onClose();
    // Just close the modal, user is already on /watch page
  };

  if (!isOpen) return null;

  return (
    <div className="arc-selection-overlay">
      <div className="arc-selection-modal">
        <div className="arc-selection-header">
          <h2 className="arc-selection-title">
            Welcome to <span className="highlight">One Piece Dekho</span>
          </h2>
          <p className="arc-selection-subtitle">
            Choose where you want to start your journey
          </p>
        </div>

        <div className="arc-selection-content">
          {/* Start from Beginning Option */}
          <div 
            className="arc-selection-card featured-card"
            onClick={handleStartFromBeginning}
          >
            <div className="arc-selection-icon">
              <i className="bi bi-play-circle-fill"></i>
            </div>
            <h3 className="arc-card-title">Start from the Beginning</h3>
            <p className="arc-card-description">
              Begin your adventure with Luffy from Episode 1
            </p>
          </div>

          {/* Arc Selection Grid */}
          <div className="arc-selection-divider">
            <span>OR JUMP TO AN ARC</span>
          </div>

          <div className="arc-selection-grid">
            {arcs.map((arc, index) => (
              <div
                key={arc.slug}
                className="arc-selection-item"
                onClick={() => handleArcSelect(arc.slug, index)}
              >
                <div 
                  className="arc-selection-poster"
                  style={{ backgroundImage: `url('${arc.image}')` }}
                >
                  <div className="arc-selection-overlay-gradient"></div>
                </div>
                <div className="arc-selection-info">
                  <h4 className="arc-selection-name">{arc.name}</h4>
                  <span className="arc-selection-episodes">
                    {arc.total_episodes} Episodes
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
