import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ArcCard({ arc }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const watched = Object.keys(localStorage)
      .filter(k => k.startsWith(`${arc.slug}-`))
      .length;
    setProgress((watched / arc.total_episodes) * 100);
  }, [arc]);

  return (
    <div 
      className="arc-card"
      onClick={() => window.location.href = `/arc/${arc.slug}`}
      style={{ cursor: 'pointer' }}
    >
      <div 
        className="arc-poster" 
        style={{ backgroundImage: `url('${arc.image}')` }}
      >
        <div className="arc-progress">
          <div 
            className="arc-progress-bar" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
      <div className="arc-info">
        <h3 className="arc-title">{arc.name}</h3>
        <div className="arc-episodes">{arc.total_episodes} Episodes</div>
      </div>
    </div>
  );
}