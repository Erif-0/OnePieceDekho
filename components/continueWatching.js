import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ContinueWatching({ arcs, lastWatched }) {
  const [continueArc, setContinueArc] = useState(null);

  useEffect(() => {
    if (!lastWatched || !arcs) return;
    const arc = arcs.find(a => a.slug === lastWatched.arcSlug);
    setContinueArc(arc);
  }, [lastWatched, arcs]);

  if (!continueArc) return null;

  const progress = (lastWatched.episodeNumber / continueArc.total_episodes) * 100;

  return (
    <div 
      className="unified-continue-card" 
      style={{ backgroundImage: `url('${continueArc.image}')` }}
    >
      <div className="unified-continue-content">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <small className="txt-small">CONTINUE WATCHING</small>
            <h3 className="arc-title mb-0">{continueArc.name}</h3>
          </div>
        </div>
        
        <div className="continue-progress mb-3">
          <div 
            className="continue-progress-bar" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        
        <Link
          href={`/arc/${continueArc.slug}?ep=${lastWatched.episodeNumber}`}
          className="resume-all-button w-100"
        >
          <i className="bi bi-play-fill"></i>
          Continue Episode {lastWatched.episodeNumber}
        </Link>
      </div>
    </div>
  );
}