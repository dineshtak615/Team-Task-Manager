import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboard } from '../api/client';
import '../styles/dashboard.css';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await dashboard.getUserStats();
      setStats(response.data.stats);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  const getStatusWidth = (count) => {
    if (!stats?.totalTasks) return '0%';
    return `${(count / stats.totalTasks) * 100}%`;
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Overview of your tasks and projects</p>
      </div>

      {error && <div className="error-message">{error}</div>}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon projects">📁</div>
            <div className="stat-content">
              <h3>{stats.projectsCount}</h3>
              <p>Total Projects</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon tasks">✓</div>
            <div className="stat-content">
              <h3>{stats.totalTasks}</h3>
              <p>Total Tasks</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon inprogress">⚙️</div>
            <div className="stat-content">
              <h3>{stats.myTasksByStatus['In Progress']}</h3>
              <p>In Progress</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon overdue">⚠️</div>
            <div className="stat-content">
              <h3>{stats.overdueTasks}</h3>
              <p>Overdue Tasks</p>
            </div>
          </div>
        </div>
      )}

      <div className="status-breakdown">
        <h2>Your Tasks by Status</h2>
        {stats && (
          <div className="status-bars">
            <div className="status-item">
              <span className="status-label">To Do</span>
              <div className="status-bar">
                <div 
                  className="status-fill todo"
                  style={{ width: getStatusWidth(stats.myTasksByStatus['To Do']) }}
                >
                  {stats.myTasksByStatus['To Do']}
                </div>
              </div>
            </div>
            <div className="status-item">
              <span className="status-label">In Progress</span>
              <div className="status-bar">
                <div 
                  className="status-fill inprogress"
                  style={{ width: getStatusWidth(stats.myTasksByStatus['In Progress']) }}
                >
                  {stats.myTasksByStatus['In Progress']}
                </div>
              </div>
            </div>
            <div className="status-item">
              <span className="status-label">Done</span>
              <div className="status-bar">
                <div 
                  className="status-fill done"
                  style={{ width: getStatusWidth(stats.myTasksByStatus['Done']) }}
                >
                  {stats.myTasksByStatus['Done']}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="dashboard-actions">
        <Link to="/projects" className="btn btn-primary">
          View All Projects
        </Link>
      </div>
    </div>
  );
}
