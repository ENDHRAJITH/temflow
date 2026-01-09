import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { BarChart3, Users, CheckCircle2, TrendingUp, Plus, LogOut, User, Lock, Mail, Calendar, FileText, ArrowRight } from 'lucide-react';

const supabase = createClient(
  'https://ilpbaohgyvmfvqvjcetp.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlscGJhb2hneXZtZnZxdmpjZXRwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc5NzM1MjEsImV4cCI6MjA4MzU0OTUyMX0.2eJjvGRkgf6a79Jq6-1MkTQHUCetB6k85CmvFOE_SYE'
);

export default function TeamFlow() {
  const [view, setView] = useState('login');
  const [userType, setUserType] = useState('employee');
  const [currentUser, setCurrentUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [dailyUpdates, setDailyUpdates] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignedTo, setNewTaskAssignedTo] = useState('');
  const [newUpdateDescription, setNewUpdateDescription] = useState('');
  const [newUpdateTaskId, setNewUpdateTaskId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser]);

  const loadData = async () => {
    const { data: empData } = await supabase.from('employees').select('*');
    setEmployees(empData || []);

    const { data: taskData } = await supabase.from('tasks').select('*');
    setTasks(taskData || []);

    const { data: updateData } = await supabase.from('daily_updates').select('*');
    setDailyUpdates(updateData || []);
  };

  const handleLogin = async () => {
    setError('');
    
    if (userType === 'admin') {
      if (loginEmail === 'admin' && loginPassword === 'admin123') {
        setCurrentUser({ id: 'admin', name: 'Admin', role: 'admin' });
        setView('dashboard');
      } else {
        setError('Invalid admin credentials');
      }
    } else {
      const { data } = await supabase
        .from('employees')
        .select('*')
        .eq('email', loginEmail)
        .eq('password', loginPassword)
        .single();

      if (data) {
        setCurrentUser({ ...data, role: 'employee' });
        setView('dashboard');
      } else {
        setError('Invalid credentials');
      }
    }
  };

  const handleRegister = async () => {
    setError('');
    
    const { data: existing } = await supabase
      .from('employees')
      .select('*')
      .eq('email', registerEmail)
      .single();

    if (existing) {
      setError('Email already registered');
      return;
    }

    const { data, error: insertError } = await supabase
      .from('employees')
      .insert([{ name: registerName, email: registerEmail, password: registerPassword }])
      .select()
      .single();

    if (data) {
      setCurrentUser({ ...data, role: 'employee' });
      setView('dashboard');
    } else {
      setError('Registration failed');
    }
  };

  const handleCreateTask = async () => {
    if (!newTaskTitle || !newTaskAssignedTo) return;

    await supabase.from('tasks').insert([{
      title: newTaskTitle,
      assigned_to: newTaskAssignedTo,
      status: 'To Do'
    }]);

    setNewTaskTitle('');
    setNewTaskAssignedTo('');
    loadData();
  };

  const handleSubmitUpdate = async () => {
    if (!newUpdateDescription) return;

    await supabase.from('daily_updates').insert([{
      employee_id: currentUser.id,
      task_id: newUpdateTaskId || null,
      description: newUpdateDescription
    }]);

    setNewUpdateDescription('');
    setNewUpdateTaskId('');
    loadData();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('login');
    setLoginEmail('');
    setLoginPassword('');
  };

  const userTasks = tasks.filter(t => t.assigned_to === currentUser?.id);
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const progressPercent = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  if (view === 'login') {
    return (
      <>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet" />
        <div className="min-vh-100 d-flex align-items-center justify-content-center p-4" style={{background: 'linear-gradient(135deg, #e0f2fe 0%, #ffffff 50%, #faf5ff 100%)'}}>
          <div style={{width: '100%', maxWidth: '450px'}}>
            <div className="text-center mb-4">
              <div className="d-inline-flex align-items-center justify-content-center bg-primary rounded-4 mb-3" style={{width: '64px', height: '64px'}}>
                <BarChart3 className="text-white" size={32} />
              </div>
              <h1 className="display-5 fw-bold mb-2">CodeEthnicsTeamFlow</h1>
              <p className="text-secondary">Internal Team Dashboard</p>
            </div>

            <div className="card shadow-lg border-0 rounded-4">
              <div className="card-body p-4">
                <div className="btn-group w-100 mb-4" role="group">
                  <button
                    onClick={() => setUserType('employee')}
                    className={`btn ${userType === 'employee' ? 'btn-primary' : 'btn-outline-secondary'}`}
                  >
                    Employee
                  </button>
                  <button
                    onClick={() => setUserType('admin')}
                    className={`btn ${userType === 'admin' ? 'btn-primary' : 'btn-outline-secondary'}`}
                  >
                    Admin
                  </button>
                </div>

                {error && (
                  <div className="alert alert-danger" role="alert">
                    {error}
                  </div>
                )}

                <div>
                  <div className="mb-3">
                    <label className="form-label fw-medium">
                      {userType === 'admin' ? 'Username' : 'Email'}
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-white">
                        <Mail size={20} className="text-secondary" />
                      </span>
                      <input
                        type="text"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="form-control"
                        placeholder={userType === 'admin' ? 'admin' : 'your@email.com'}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-medium">Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-white">
                        <Lock size={20} className="text-secondary" />
                      </span>
                      <input
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="form-control"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleLogin}
                    className="btn btn-primary w-100 py-2 mb-2"
                  >
                    Sign In
                  </button>

                  {userType === 'employee' && (
                    <button
                      onClick={() => setView('register')}
                      className="btn btn-link w-100 text-decoration-none"
                    >
                      New employee? Register here
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (view === 'register') {
    return (
      <>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet" />
        <div className="min-vh-100 d-flex align-items-center justify-content-center p-4" style={{background: 'linear-gradient(135deg, #e0f2fe 0%, #ffffff 50%, #faf5ff 100%)'}}>
          <div style={{width: '100%', maxWidth: '450px'}}>
            <div className="text-center mb-4">
              <div className="d-inline-flex align-items-center justify-content-center bg-primary rounded-4 mb-3" style={{width: '64px', height: '64px'}}>
                <User className="text-white" size={32} />
              </div>
              <h1 className="display-5 fw-bold mb-2">Create Account</h1>
              <p className="text-secondary">Join your team on TeamFlow</p>
            </div>

            <div className="card shadow-lg border-0 rounded-4">
              <div className="card-body p-4">
                {error && (
                  <div className="alert alert-danger" role="alert">
                    {error}
                  </div>
                )}

                <div>
                  <div className="mb-3">
                    <label className="form-label fw-medium">Full Name</label>
                    <div className="input-group">
                      <span className="input-group-text bg-white">
                        <User size={20} className="text-secondary" />
                      </span>
                      <input
                        type="text"
                        value={registerName}
                        onChange={(e) => setRegisterName(e.target.value)}
                        className="form-control"
                        placeholder="John Doe"
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-medium">Email</label>
                    <div className="input-group">
                      <span className="input-group-text bg-white">
                        <Mail size={20} className="text-secondary" />
                      </span>
                      <input
                        type="email"
                        value={registerEmail}
                        onChange={(e) => setRegisterEmail(e.target.value)}
                        className="form-control"
                        placeholder="john@company.com"
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-medium">Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-white">
                        <Lock size={20} className="text-secondary" />
                      </span>
                      <input
                        type="password"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        className="form-control"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleRegister}
                    className="btn btn-primary w-100 py-2 mb-2"
                  >
                    Create Account
                  </button>

                  <button
                    onClick={() => setView('login')}
                    className="btn btn-link w-100 text-decoration-none"
                  >
                    Already registered? Sign in
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (currentUser?.role === 'admin') {
    return (
      <>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet" />
        <div className="min-vh-100 bg-light">
          <nav className="navbar navbar-light bg-white border-bottom">
            <div className="container-fluid px-4">
              <div className="d-flex align-items-center gap-3">
                <div className="bg-primary rounded-3 d-flex align-items-center justify-content-center" style={{width: '40px', height: '40px'}}>
                  <BarChart3 className="text-white" size={24} />
                </div>
                <div>
                  <h1 className="h5 mb-0 fw-bold"> CodeEthnics TeamFlow</h1>
                  <p className="mb-0 small text-secondary">Admin Dashboard</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-link text-decoration-none text-secondary d-flex align-items-center gap-2"
              >
                <LogOut size={16} />
                <span className="small fw-medium">Logout</span>
              </button>
            </div>
          </nav>

          <div className="container-fluid px-4 py-4">
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <div className="card border-0 shadow-sm rounded-3">
                  <div className="card-body">
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <div className="bg-primary bg-opacity-10 rounded-3 d-flex align-items-center justify-content-center" style={{width: '40px', height: '40px'}}>
                        <FileText size={20} className="text-primary" />
                      </div>
                      <span className="small fw-medium text-secondary">Total Tasks</span>
                    </div>
                    <div className="display-6 fw-bold">{tasks.length}</div>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card border-0 shadow-sm rounded-3">
                  <div className="card-body">
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <div className="bg-success bg-opacity-10 rounded-3 d-flex align-items-center justify-content-center" style={{width: '40px', height: '40px'}}>
                        <CheckCircle2 size={20} className="text-success" />
                      </div>
                      <span className="small fw-medium text-secondary">Completed</span>
                    </div>
                    <div className="display-6 fw-bold">{completedTasks}</div>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card border-0 shadow-sm rounded-3">
                  <div className="card-body">
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <div className="rounded-3 d-flex align-items-center justify-content-center" style={{width: '40px', height: '40px', backgroundColor: '#f3e8ff'}}>
                        <TrendingUp size={20} style={{color: '#9333ea'}} />
                      </div>
                      <span className="small fw-medium text-secondary">Progress</span>
                    </div>
                    <div className="display-6 fw-bold">{progressPercent}%</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm rounded-3 mb-4">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="small fw-medium text-secondary">Overall Progress</span>
                  <span className="small fw-bold">{progressPercent}%</span>
                </div>
                <div className="progress" style={{height: '12px'}}>
                  <div 
                    className="progress-bar" 
                    role="progressbar" 
                    style={{width: `${progressPercent}%`, background: 'linear-gradient(to right, #0d6efd, #6f42c1)'}} 
                    aria-valuenow={progressPercent} 
                    aria-valuemin="0" 
                    aria-valuemax="100"
                  ></div>
                </div>
              </div>
            </div>

            <div className="row g-4">
              <div className="col-lg-6">
                <div className="card border-0 shadow-sm rounded-3">
                  <div className="card-body">
                    <h2 className="h5 fw-bold mb-4 d-flex align-items-center gap-2">
                      <Plus size={20} className="text-primary" />
                      Create Task
                    </h2>
                    <div className="mb-3">
                      <input
                        type="text"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="Task title"
                        className="form-control"
                      />
                    </div>
                    <div className="mb-3">
                      <select
                        value={newTaskAssignedTo}
                        onChange={(e) => setNewTaskAssignedTo(e.target.value)}
                        className="form-select"
                      >
                        <option value="">Assign to employee</option>
                        {employees.map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      onClick={handleCreateTask}
                      className="btn btn-primary w-100"
                    >
                      Create Task
                    </button>

                    <div className="mt-4 pt-4 border-top">
                      <h3 className="h6 fw-semibold mb-3 d-flex align-items-center gap-2">
                        <Users size={16} className="text-secondary" />
                        Team Members ({employees.length})
                      </h3>
                      <div style={{maxHeight: '256px', overflowY: 'auto'}}>
                        {employees.map((emp) => (
                          <div key={emp.id} className="d-flex align-items-center gap-3 p-3 bg-light rounded-3 mb-2">
                            <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center" style={{width: '32px', height: '32px'}}>
                              <User size={16} className="text-primary" />
                            </div>
                            <div>
                              <div className="small fw-medium">{emp.name}</div>
                              <div className="text-secondary" style={{fontSize: '0.75rem'}}>{emp.email}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="card border-0 shadow-sm rounded-3">
                  <div className="card-body">
                    <h2 className="h5 fw-bold mb-4">Daily Updates Feed</h2>
                    <div style={{maxHeight: '384px', overflowY: 'auto'}}>
                      {dailyUpdates.map((update) => {
                        const emp = employees.find((e) => e.id === update.employee_id);
                        const task = tasks.find((t) => t.id === update.task_id);
                        return (
                          <div key={update.id} className="p-3 bg-light rounded-3 border mb-3">
                            <div className="d-flex gap-3">
                              <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{width: '32px', height: '32px'}}>
                                <User size={16} className="text-primary" />
                              </div>
                              <div className="flex-grow-1">
                                <div className="small fw-medium">{emp?.name}</div>
                                {task && (
                                  <div className="text-primary" style={{fontSize: '0.75rem'}}>Task: {task.title}</div>
                                )}
                                <p className="small text-secondary mt-2 mb-2">{update.description}</p>
                                <div className="text-secondary" style={{fontSize: '0.75rem'}}>
                                  {new Date(update.created_at).toLocaleString()}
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
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet" />
      <div className="min-vh-100 bg-light">
        <nav className="navbar navbar-light bg-white border-bottom">
          <div className="container-fluid px-4">
            <div className="d-flex align-items-center gap-3">
              <div className="bg-primary rounded-3 d-flex align-items-center justify-content-center" style={{width: '40px', height: '40px'}}>
                <User className="text-white" size={24} />
              </div>
              <div>
                <h1 className="h5 mb-0 fw-bold">Welcome, {currentUser?.name}</h1>
                <p className="mb-0 small text-secondary">Employee Dashboard</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="btn btn-link text-decoration-none text-secondary d-flex align-items-center gap-2"
            >
              <LogOut size={16} />
              <span className="small fw-medium">Logout</span>
            </button>
          </div>
        </nav>

        <div className="container-fluid px-4 py-4">
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm rounded-3">
                <div className="card-body">
                  <h2 className="h5 fw-bold mb-4 d-flex align-items-center gap-2">
                    <FileText size={20} className="text-primary" />
                    My Tasks
                  </h2>
                  <div>
                    {userTasks.length === 0 ? (
                      <p className="text-secondary small">No tasks assigned yet</p>
                    ) : (
                      userTasks.map((task) => (
                        <div key={task.id} className="p-3 border rounded-3 mb-3">
                          <div className="d-flex justify-content-between align-items-center">
                            <h3 className="h6 mb-0 fw-medium">{task.title}</h3>
                            <span
                              className={`badge ${
                                task.status === 'Completed'
                                  ? 'bg-success'
                                  : task.status === 'In Progress'
                                  ? 'bg-primary'
                                  : 'bg-secondary'
                              }`}
                            >
                              {task.status}
                            </span>
                          </div>
                          <div className="text-secondary mt-2" style={{fontSize: '0.75rem'}}>
                            Created {new Date(task.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="card border-0 shadow-sm rounded-3">
                <div className="card-body">
                  <h2 className="h5 fw-bold mb-4 d-flex align-items-center gap-2">
                    <Plus size={20} className="text-primary" />
                    Submit Daily Update
                  </h2>
                  <div>
                    <div className="mb-3">
                      <select
                        value={newUpdateTaskId}
                        onChange={(e) => setNewUpdateTaskId(e.target.value)}
                        className="form-select"
                      >
                        <option value="">Select a task (optional)</option>
                        {userTasks.map((task) => (
                          <option key={task.id} value={task.id}>
                            {task.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="mb-3">
                      <textarea
                        value={newUpdateDescription}
                        onChange={(e) => setNewUpdateDescription(e.target.value)}
                        placeholder="Describe what you accomplished today..."
                        rows={4}
                        className="form-control"
                      />
                    </div>
                    <button
                      onClick={handleSubmitUpdate}
                      className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                    >
                      Submit Update
                      <ArrowRight size={16} />
                    </button>
                  </div>

                  <div className="mt-4 pt-4 border-top">
                    <h3 className="h6 fw-semibold mb-3">My Recent Updates</h3>
                    <div style={{maxHeight: '256px', overflowY: 'auto'}}>
                      {dailyUpdates
                        .filter((u) => u.employee_id === currentUser.id)
                        .map((update) => {
                          const task = tasks.find((t) => t.id === update.task_id);
                          return (
                            <div key={update.id} className="p-3 bg-light rounded-3 mb-3">
                              {task && (
                                <div className="text-primary fw-medium mb-1" style={{fontSize: '0.75rem'}}>
                                  Task: {task.title}
                                </div>
                              )}
                              <p className="small mb-2">{update.description}</p>
                              <div className="text-secondary" style={{fontSize: '0.75rem'}}>
                                {new Date(update.created_at).toLocaleString()}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}