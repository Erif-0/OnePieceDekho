import { useEffect, useState } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { loadArcs } from '../utils/loadArcs';

export default function StatsPage() {
  const [arcs, setArcs] = useState([]);
  const [stats, setStats] = useState({
    totalWatched: 0,
    totalEpisodes: 0,
    completedArcs: 0,
    totalPercentage: 0
  });

  useEffect(() => {
    const loadedArcs = loadArcs();
    setArcs(loadedArcs);
    calculateStats(loadedArcs);
  }, []);

  const calculateStats = (arcs) => {
    let totalWatched = 0;
    let totalEpisodes = 0;
    let completedArcs = 0;

    arcs.forEach(arc => {
      const watched = Object.keys(localStorage)
        .filter(k => k.startsWith(`${arc.slug}-`))
        .length;
      
      totalWatched += watched;
      totalEpisodes += arc.total_episodes;
      if (watched === arc.total_episodes) completedArcs++;
    });

    const totalPercentage = totalEpisodes > 0 
      ? (totalWatched / totalEpisodes) * 100 
      : 0;

    setStats({
      totalWatched,
      totalEpisodes,
      completedArcs,
      totalPercentage
    });
  };

  return (
    <>
      <Head>
        <title>Stats | One Piece Dekho</title>
        <meta name="description" content="Track your One Piece watching progress. View completed arcs and episodes watched." />
      </Head>
      <div className="stats-container">
        <img className="image-bg" src="/static/background.png" alt="Background" />

      <header className="stats-header">
        <div className="header-content">
            <Link href="/watch">
              <img 
                src="/static/logo.svg" 
                alt="Logo" 
                className="nav-logo"
              />
            </Link>
            <Link href="/watch" className="btn back-btn">
              <i className="bi bi-arrow-left"></i> Back to Guide
            </Link>
        </div>
      </header>

      <main className="stats-main">
        <div className="stats-grid">
          <div className="quick-stats-section">
            <div className="stats-card">
              <h3 className="section-title"><i className="bi bi-speedometer2 me-2"></i>Quick Stats</h3>
              <div className="stats-grid-items">
                <div className="stat-item">
                <div className="stat-number">{stats.totalWatched}</div>
                <div className="stat-label">Episodes Watched</div>
              </div>
                <div className="stat-item">
                <div className="stat-number">{stats.totalEpisodes}</div>
                <div className="stat-label">Total Episodes</div>
              </div>
                <div className="stat-item">
                <div className="stat-number">{stats.completedArcs}</div>
                <div className="stat-label">Completed Arcs</div>
              </div>
            </div>
          </div>
        </div>

          <div className="progress-section">
          <div className="stats-card">
              <h3 className="section-title"><i className="bi bi-graph-up me-2"></i>Overall Progress</h3>
              <div className="overall-progress">
                <div className="progress">
                <div 
                  className="progress-bar" 
                  style={{ width: `${stats.totalPercentage}%` }}
                ></div>
              </div>
                <div className="stat-number progress-percentage">{stats.totalPercentage.toFixed(1)}%</div>
            </div>
            
              <h4 className="arc-section-title"><i className="bi bi-collection-play me-2"></i>Arc Progress</h4>
              <div className="arc-progress-grid">
              {arcs.map(arc => {
                const watched = Object.keys(localStorage)
                  .filter(k => k.startsWith(`${arc.slug}-`))
                  .length;
                const progress = (watched / arc.total_episodes) * 100;

                return (
                  <div 
                    key={arc.slug} 
                    className="arc-progress-item"
                    data-slug={arc.slug}
                  >
                    <div className="arc-content-wrapper">
                      <img 
                        src={arc.image} 
                        className="arc-image" 
                        alt={`${arc.name} poster`} 
                      />
                      <div className="arc-text">
                          <div className="arc-header">
                            <div className="arc-name">{arc.name}</div>
                            <div className="episode-count">
                            <span className="watched-count">{watched}</span>/{arc.total_episodes}
                          </div>
                        </div>
                        <div className="progress">
                          <div 
                            className="progress-bar" 
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      </main>
    </div>
    </>
  );
}