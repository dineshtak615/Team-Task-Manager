import { useCallback, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projects, tasks, dashboard } from '../api/client';
import { useAuth } from '../context/AuthContext';
import '../styles/project-detail.css';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasksList, setTasksList] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [taskFormData, setTaskFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'Medium',
    dueDate: '',
  });
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('Member');

  const fetchData = useCallback(async () => {
    try {
      const [projectRes, tasksRes, statsRes] = await Promise.all([
        projects.getById(id),
        tasks.getByProject(id),
        dashboard.getProjectStats(id),
      ]);
      setProject(projectRes.data.project);
      setTasksList(tasksRes.data.tasks);
      setStats(statsRes.data.stats);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load project');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleTaskChange = (e) => {
    setTaskFormData({ ...taskFormData, [e.target.name]: e.target.value });
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    try {
      await tasks.create({
        ...taskFormData,
        project: id,
      });
      setTaskFormData({ title: '', description: '', assignedTo: '', priority: 'Medium', dueDate: '' });
      setShowTaskForm(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      await projects.addMember(id, { email: memberEmail, role: memberRole });
      setMemberEmail('');
      setMemberRole('Member');
      setShowMemberForm(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (window.confirm('Remove this member from the project?')) {
      try {
        await projects.removeMember(id, userId);
        fetchData();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to remove member');
      }
    }
  };

  const handleUpdateTask = async (taskId, newStatus) => {
    try {
      await tasks.update(taskId, { status: newStatus });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Delete this task?')) {
      try {
        await tasks.delete(taskId);
        fetchData();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete task');
      }
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!project) return <div className="error-message">Project not found</div>;

  const isAdmin = project.admin._id === user?.id;
  const visibleTasksLabel = isAdmin ? 'Tasks' : 'Your Assigned Tasks';

  return (
    <div className="project-detail-container">
      <div className="project-detail-header">
        <button className="btn btn-back" onClick={() => navigate('/projects')}>
          ← Back
        </button>
        <h1>{project.name}</h1>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="project-detail-grid">
        <div className="project-main">
          <div className="tasks-section">
            <div className="section-header">
              <h2>{visibleTasksLabel}</h2>
              {isAdmin && (
                <button 
                  className="btn btn-primary btn-small"
                  onClick={() => setShowTaskForm(!showTaskForm)}
                >
                  {showTaskForm ? 'Cancel' : '+ Add Task'}
                </button>
              )}
            </div>

            {showTaskForm && (
              <form onSubmit={handleTaskSubmit} className="task-form">
                <div className="form-group">
                  <label htmlFor="title">Task Title</label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={taskFormData.title}
                    onChange={handleTaskChange}
                    placeholder="Task title"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={taskFormData.description}
                    onChange={handleTaskChange}
                    placeholder="Task description"
                    rows="3"
                  ></textarea>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="assignedTo">Assign To</label>
                    <select
                      id="assignedTo"
                      name="assignedTo"
                      value={taskFormData.assignedTo}
                      onChange={handleTaskChange}
                    >
                      <option value="">Unassigned</option>
                      {project.members.map((member) => (
                        <option key={member.user._id} value={member.user._id}>
                          {member.user.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="priority">Priority</label>
                    <select
                      id="priority"
                      name="priority"
                      value={taskFormData.priority}
                      onChange={handleTaskChange}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="dueDate">Due Date</label>
                    <input
                      type="date"
                      id="dueDate"
                      name="dueDate"
                      value={taskFormData.dueDate}
                      onChange={handleTaskChange}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary">
                  Create Task
                </button>
              </form>
            )}

            {tasksList.length === 0 ? (
              <div className="empty-state">No tasks yet</div>
            ) : (
              <div className="tasks-list">
                {['To Do', 'In Progress', 'Done'].map((status) => (
                  <div key={status} className="status-column">
                    <h3>{status}</h3>
                    {tasksList
                      .filter((t) => t.status === status)
                      .map((task) => (
                        <div key={task._id} className="task-card">
                          <div className="task-header">
                            <h4>{task.title}</h4>
                            <span className={`priority-badge ${task.priority.toLowerCase()}`}>
                              {task.priority}
                            </span>
                          </div>
                          <p className="task-description">{task.description}</p>
                          {task.dueDate && (
                            <small className="task-due">
                              Due: {new Date(task.dueDate).toLocaleDateString()}
                            </small>
                          )}
                          <small className="task-due">
                            Assigned: {task.assignedTo?.name || 'Unassigned'}
                          </small>
                          <div className="task-actions">
                            <select
                              value={task.status}
                              onChange={(e) => handleUpdateTask(task._id, e.target.value)}
                              className="status-select"
                            >
                              <option value="To Do">To Do</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Done">Done</option>
                            </select>
                            {isAdmin && (
                              <button
                                className="btn btn-danger btn-small"
                                onClick={() => handleDeleteTask(task._id)}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="project-sidebar">
          <div className="sidebar-card">
            <h3>Project Stats</h3>
            {stats && (
              <div className="stats-list">
                <div className="stat-row">
                  <span>Total Tasks</span>
                  <strong>{stats.totalTasks}</strong>
                </div>
                <div className="stat-row">
                  <span>To Do</span>
                  <strong>{stats.tasksByStatus['To Do']}</strong>
                </div>
                <div className="stat-row">
                  <span>In Progress</span>
                  <strong>{stats.tasksByStatus['In Progress']}</strong>
                </div>
                <div className="stat-row">
                  <span>Done</span>
                  <strong>{stats.tasksByStatus['Done']}</strong>
                </div>
                <div className="stat-row overdue">
                  <span>Overdue</span>
                  <strong>{stats.overdueTasks}</strong>
                </div>
              </div>
            )}
          </div>

          <div className="sidebar-card">
            <h3>Tasks Per User</h3>
            {stats && (
              <div className="stats-list">
                {Object.entries(stats.tasksPerUser).map(([userId, userStats]) => (
                  <div key={userId} className="stat-row">
                    <span>{userStats.name}</span>
                    <strong>
                      {userStats.completed}/{userStats.assigned}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="sidebar-card">
            <div className="card-header">
              <h3>Members</h3>
              {isAdmin && (
                <button 
                  className="btn btn-primary btn-small"
                  onClick={() => setShowMemberForm(!showMemberForm)}
                >
                  +
                </button>
              )}
            </div>

            {showMemberForm && (
              <form onSubmit={handleAddMember} className="member-form">
                <input
                  type="email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="Email"
                  required
                />
                <select value={memberRole} onChange={(e) => setMemberRole(e.target.value)}>
                  <option value="Member">Member</option>
                  <option value="Admin">Admin</option>
                </select>
                <button type="submit" className="btn btn-primary btn-small">
                  Add
                </button>
              </form>
            )}

            <div className="members-list">
              {project.members.map((member) => (
                <div key={member.user._id} className="member-item">
                  <div className="member-info">
                    <p className="member-name">{member.user.name}</p>
                    <small>{member.user.email}</small>
                  </div>
                  <div className="member-actions">
                    <span className="role-badge">{member.role}</span>
                    {isAdmin && member.user._id !== project.admin._id && (
                      <button
                        className="btn btn-danger btn-small"
                        onClick={() => handleRemoveMember(member.user._id)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
