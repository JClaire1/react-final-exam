
import { useState } from 'react';
import './App.css';

const STORAGE_KEY = 'janClaireAdminStudents';
const SESSION_KEY = 'janClaireAdminSession';
const ADMIN_PASSWORD = 'admin123';

const emptyForm = {
  name: '',
  id: '',
  course: ''
};

function loadStudents() {
  try {
    const records = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
}

function App() {
  const [students, setStudents] = useState(loadStudents);

  const [loggedIn, setLoggedIn] = useState(
    () => sessionStorage.getItem(SESSION_KEY) === 'true'
  );

  const [showLogin, setShowLogin] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [page, setPage] = useState('Dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const courses = [
    ...new Set(
      students.map(student =>
        student.course.trim().toLowerCase()
      )
    )
  ];

  const filteredStudents = students.filter(student =>
    [student.name, student.id, student.course]
      .some(value =>
        String(value)
          .toLowerCase()
          .includes(search.toLowerCase().trim())
      )
  );

  function saveStudents(records) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(records)
    );

    setStudents(records);
  }

  function openLogin() {
    setPassword('');
    setLoginError('');
    setShowPassword(false);
    setShowLogin(true);
  }

  function closeLogin() {
    setShowLogin(false);
    setPassword('');
    setLoginError('');
    setShowPassword(false);
  }

  function login(event) {
    event.preventDefault();

    if (password !== ADMIN_PASSWORD) {
      setLoginError('Incorrect administrator password.');
      return;
    }

    sessionStorage.setItem(SESSION_KEY, 'true');

    setLoggedIn(true);
    setPage('Dashboard');
    closeLogin();

    window.scrollTo(0, 0);
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);

    setLoggedIn(false);
    setPage('Dashboard');
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setSearch('');
    setError('');
    setMessage('');

    window.scrollTo(0, 0);
  }

  function navigate(nextPage) {
    setPage(nextPage);
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setMessage('');
    setError('');
    setSearch('');

    window.scrollTo(0, 0);
  }

  function openAddStudent() {
    navigate('Student Records');
    setShowForm(true);
  }

  function editStudent(student) {
    setPage('Student Records');
    setEditingId(student.id);
    setForm({
      name: student.name,
      id: student.id,
      course: student.course
    });

    setShowForm(true);
    setError('');
    setMessage('');

    window.scrollTo(0, 0);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  }

  function submitStudent(event) {
    event.preventDefault();

    const name = form.name.trim();
    const id = form.id.trim();
    const course = form.course.trim();

    if (!name || !id || !course) {
      setError('Please complete all required fields.');
      return;
    }

    const duplicate = students.some(
      student =>
        student.id === id &&
        student.id !== editingId
    );

    if (duplicate) {
      setError('Student ID already exists.');
      return;
    }

    const newStudent = { name, id, course };

    const updatedStudents = editingId !== null
      ? students.map(student =>
          student.id === editingId
            ? { ...student, ...newStudent }
            : student
        )
      : [...students, newStudent];

    try {
      saveStudents(updatedStudents);

      setMessage(
        editingId !== null
          ? 'Student information updated successfully.'
          : 'Student registered successfully.'
      );

      closeForm();
    } catch {
      setError('Unable to save student information.');
    }
  }

  function deleteStudent(student) {
    if (!window.confirm(`Delete ${student.name}?`)) {
      return;
    }

    try {
      saveStudents(
        students.filter(item => item.id !== student.id)
      );

      closeForm();
      setMessage('Student record deleted successfully.');
    } catch {
      setError('Unable to delete student record.');
    }
  }

  function clearAllRecords() {
    if (students.length === 0) return;

    const confirmation = window.prompt(
      'Type DELETE to permanently clear all student records.'
    );

    if (confirmation !== 'DELETE') return;

    try {
      saveStudents([]);
      closeForm();
      setMessage('All student records have been cleared.');
    } catch {
      setError('Unable to clear student records.');
    }
  }

  function exportCSV() {
    const rows = [
      ['Student Name', 'Student ID', 'Course'],
      ...students.map(student => [
        student.name,
        student.id,
        student.course
      ])
    ];

    const csv = rows.map(row =>
      row.map(value => {
        let text = String(value ?? '');

        if (/^[\s]*[=+\-@]/.test(text)) {
          text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
      }).join(',')
    ).join('\r\n');

    const blob = new Blob(
      ['\uFEFF', csv],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'student-records.csv';

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function getInitials(name) {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(word => word[0])
      .join('')
      .toUpperCase();
  }

  function renderTable(records, preview = false) {
    return (
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Student ID</th>
              <th>Course</th>
              {!preview && <th>Actions</th>}
            </tr>
          </thead>

          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan={preview ? 3 : 4}>
                  <div className="empty-state">
                    <span>◇</span>
                    <h3>No student records found</h3>
                    <p>Student records will appear here.</p>
                  </div>
                </td>
              </tr>
            ) : (
              records.map(student => (
                <tr key={student.id}>
                  <td>
                    <div className="student-cell">
                      <div className="avatar">
                        {getInitials(student.name)}
                      </div>

                      <strong>{student.name}</strong>
                    </div>
                  </td>

                  <td>{student.id}</td>
                  <td>{student.course}</td>

                  {!preview && (
                    <td>
                      <div className="table-actions">
                        <button
                          className="edit-button"
                          onClick={() => editStudent(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => deleteStudent(student)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  }

  // PUBLIC LANDING PAGE

  if (!loggedIn) {
    return (
      <div className="landing-page">

        <header className="landing-nav">
          <div className="brand">
            <div className="brand-logo">S</div>

            <div>
              <h2>StudentPortal</h2>
              <p>Academic Administration</p>
            </div>
          </div>

          <button
            className="primary-button"
            onClick={openLogin}
          >
            Administrator Access
          </button>
        </header>

        <section className="landing-hero">
          <div className="hero-content">

            <span className="eyebrow">
              HOLY CROSS OF DAVAO COLLEGE
            </span>

            <h1>
              Academic Management.
              <span> Made Simple.</span>
            </h1>

            <p>
              A centralized student information management
              system designed to simplify academic
              administration and student registration.
            </p>

            <button
              className="hero-button"
              onClick={openLogin}
            >
              Access Admin Dashboard →
            </button>

          </div>

          <div className="preview-card">
            <div className="preview-header">
              <strong>AdminPortal</strong>
              <span>● ● ●</span>
            </div>

            <div className="preview-profile">
              <div className="avatar">AD</div>

              <div>
                <strong>Administrator</strong>
                <p>Academic Management</p>
              </div>
            </div>

            <div className="preview-grid">
              <div>Student Records</div>
              <div>Registration</div>
              <div>Academic Courses</div>
              <div>Data Reports</div>
            </div>

            <p className="preview-footer">
              Student Information Management System
            </p>
          </div>
        </section>

        <section className="landing-features">
          <span className="section-label">
            MANAGEMENT FEATURES
          </span>

          <h2>Everything in one place.</h2>

          <div className="feature-grid">
            {[
              ['01', 'Student Registration',
                'Register new students and their academic information.'],
              ['02', 'Student Management',
                'Search, update, and manage registered student records.'],
              ['03', 'Data Reports',
                'Export student information into downloadable CSV files.']
            ].map(([number, title, description]) => (
              <article className="feature-card" key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <footer className="landing-footer">
          <strong>StudentPortal</strong>
          <p>Holy Cross of Davao College</p>
          <p>Developed by Jan Claire T. Cajes © 2026</p>
        </footer>

        {showLogin && (
          <div
            className="login-overlay"
            onClick={closeLogin}
          >
            <section
              className="login-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="login-title"
              onClick={event => event.stopPropagation()}
              onKeyDown={event => {
                if (event.key === 'Escape') closeLogin();
              }}
            >
              <button
                className="close-button"
                onClick={closeLogin}
                aria-label="Close login"
              >
                ×
              </button>

              <div className="login-logo">AD</div>

              <h2 id="login-title">
                Administrator Access
              </h2>

              <p>
                Enter your password to continue.
              </p>

              <form onSubmit={login}>
                <label htmlFor="admin-password">
                  Administrator Password
                </label>

                <div className="password-wrapper">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password"
                    value={password}
                    onChange={event => {
                      setPassword(event.target.value);
                      setLoginError('');
                    }}
                    autoFocus
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowPassword(previous => !previous)
                    }
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>

                {loginError && (
                  <p className="error-message" role="alert">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="primary-button login-submit"
                >
                  Access Admin Dashboard →
                </button>
              </form>

              <button
                className="back-button"
                onClick={closeLogin}
              >
                ← Back to Home
              </button>

              <small>Administrator Demonstration Access</small>
            </section>
          </div>
        )}

      </div>
    );
  }

  // ADMINISTRATOR WORKSPACE

  return (
    <div className={`admin-shell ${collapsed ? 'collapsed' : ''}`}>

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-logo">A</div>

          <div className="sidebar-label">
            <h2>AdminPortal</h2>
            <p>Academic Management</p>
          </div>
        </div>

        <span className="menu-label sidebar-label">
          MANAGEMENT
        </span>

        <nav className="sidebar-menu">
          {[
            ['▦', 'Dashboard'],
            ['♙', 'Student Records'],
            ['▤', 'Reports']
          ].map(([icon, item]) => (
            <button
              key={item}
              className={page === item ? 'active' : ''}
              onClick={() => navigate(item)}
              title={item}
              aria-label={item}
              aria-current={page === item ? 'page' : undefined}
            >
              <span className="menu-icon">{icon}</span>
              <span className="sidebar-label">{item}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">

          <div className="admin-account">
            <div className="avatar">AD</div>

            <div className="sidebar-label">
              <strong>Administrator</strong>
              <p>Admin Account</p>
            </div>
          </div>

          <button
            className="logout-button"
            onClick={logout}
            aria-label="Logout"
            title="Logout"
          >
            <span>↪</span>
            <span className="sidebar-label">Logout</span>
          </button>

        </div>
      </aside>

      <main className="admin-main">

        <header className="topbar">

          <div className="topbar-left">
            <button
              className="toggle-button"
              onClick={() => setCollapsed(previous => !previous)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
            >
              ☰
            </button>

            <div>
              <h2>
                {page === 'Dashboard'
                  ? 'Admin Dashboard'
                  : page}
              </h2>
              <p>Administration / {page}</p>
            </div>
          </div>

          <div className="admin-account top-account">
            <div className="avatar">AD</div>

            <div>
              <strong>Administrator</strong>
              <p>Admin</p>
            </div>
          </div>

        </header>

        <div className="admin-content">

          {page === 'Dashboard' && (
            <>
              <section className="welcome-banner">
                <span className="eyebrow">
                  ACADEMIC ADMINISTRATION
                </span>

                <h1>Welcome, Admin!</h1>

                <p>
                  Manage student information in one
                  centralized academic workspace.
                </p>

                <button
                  className="hero-button"
                  onClick={openAddStudent}
                >
                  + Add New Student
                </button>
              </section>

              <div className="stats-grid">
                <article className="stat-card">
                  <div className="stat-icon">♙</div>
                  <p>Total Students</p>
                  <h2>{students.length}</h2>
                  <small>All registered students</small>
                </article>

                <article className="stat-card">
                  <div className="stat-icon">▤</div>
                  <p>Total Courses</p>
                  <h2>{courses.length}</h2>
                  <small>Registered academic programs</small>
                </article>
              </div>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Registered Students</h2>
                    <p>Overview of student information</p>
                  </div>

                  <button
                    className="secondary-button"
                    onClick={() => navigate('Student Records')}
                  >
                    View All →
                  </button>
                </div>

                {renderTable(students.slice(0, 5), true)}
              </section>
            </>
          )}

          {page === 'Student Records' && (
            <>
              {showForm && (
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>
                        {editingId !== null
                          ? 'Edit Student'
                          : 'Register New Student'}
                      </h2>

                      <p>Complete the required information.</p>
                    </div>

                    <button
                      className="secondary-button"
                      onClick={closeForm}
                    >
                      Cancel
                    </button>
                  </div>

                  <form onSubmit={submitStudent}>
                    <div className="form-grid">
                      {[
                        ['name', 'Student Name'],
                        ['id', 'Student ID'],
                        ['course', 'Course']
                      ].map(([key, label]) => (
                        <label key={key}>
                          {label}

                          <input
                            type="text"
                            value={form[key]}
                            placeholder={`Enter ${label.toLowerCase()}`}
                            onChange={event => {
                              setForm(previous => ({
                                ...previous,
                                [key]: event.target.value
                              }));

                              setError('');
                            }}
                            required
                          />
                        </label>
                      ))}
                    </div>

                    <button
                      type="submit"
                      className="primary-button save-button"
                    >
                      {editingId !== null
                        ? 'Save Changes'
                        : '+ Register Student'}
                    </button>
                  </form>
                </section>
              )}

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Student Management</h2>
                    <p>Manage all registered student records.</p>
                  </div>

                  <button
                    className="primary-button"
                    onClick={openAddStudent}
                  >
                    + Add Student
                  </button>
                </div>

                {message && (
                  <p className="success-message" role="status">
                    {message}
                  </p>
                )}

                {error && (
                  <p className="error-message" role="alert">
                    {error}
                  </p>
                )}

                <div className="toolbar">
                  <input
                    type="search"
                    placeholder="Search by name, student ID, or course..."
                    value={search}
                    onChange={event =>
                      setSearch(event.target.value)
                    }
                    aria-label="Search student records"
                  />

                  <button
                    className="delete-button"
                    onClick={clearAllRecords}
                    disabled={students.length === 0}
                  >
                    Clear All Records
                  </button>
                </div>

                <p className="record-count">
                  Showing {filteredStudents.length} of {students.length} students
                </p>

                {renderTable(filteredStudents)}
              </section>
            </>
          )}

          {page === 'Reports' && (
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Reports and Data Export</h2>
                  <p>Download your registered student records.</p>
                </div>
              </div>

              <article className="report-card">
                <div className="stat-icon">▤</div>

                <h3>Student Master List</h3>

                <p>{students.length} registered students</p>

                <button
                  className="primary-button"
                  onClick={exportCSV}
                >
                  ↓ Export CSV
                </button>
              </article>
            </section>
          )}

          <footer className="admin-footer">
            Student Information Management System |
            Holy Cross of Davao College
          </footer>

        </div>
      </main>
    </div>
  );
}

export default App;
