import { useEffect, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

export default function ProgressChart({ arc }) {
  const [watchedCount, setWatchedCount] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const count = arc.episode_details.filter(ep => 
      localStorage.getItem(`${arc.slug}-${ep.number}`)
    ).length;
    setWatchedCount(count);
  }, [arc.episode_details, arc.slug]);

  const chartData = {
    datasets: [{
      data: [watchedCount, arc.total_episodes - watchedCount],
      backgroundColor: [
        getComputedStyle(document.documentElement).getPropertyValue('--coral-glow').trim() || '#22ffd9',
        'rgba(255,255,255,0.1)'
      ],
      borderWidth: 0,
      hoverOffset: 4
    }]
  };

  const chartOptions = {
    cutout: '70%',
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        enabled: false
      }
    },
    animation: {
      duration: 800,
      easing: 'easeOutQuart'
    }
  };

  const percentage = Math.round((watchedCount / arc.total_episodes) * 100);

  return (
    <div className="progress-chart-container">
      <div className="chart-wrapper">
        <Doughnut data={chartData} options={chartOptions} />
      </div>
      <div className="progress-text">
        <span className="progress-percentage">{percentage}%</span>
      </div>
    </div>
  );
}