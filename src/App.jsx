
import { useState } from 'react';
import './App.css';

// Component for displaying student records
function StudentRecords({ records, removeStudent }) {
  if (records.length === 0) {
    return <p>No students registered yet.</p>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Student Name</th>
          <th>Student ID</th>
          <th>Course</th>
          <th>Action</th>
        </tr>
      </thead>

      <tbody>
        {records.map(student => (
          <tr key={student.id}>
            <td>{student.name}</td>
            <td>{student.id}</td>
            <td>{student.course}</td>
            <td>
              <button
                className="delete-btn"
                onClick={() => removeStudent(student.id)}
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function App() {
  const [records, setRecords] = useState([]);
  const [name, setName] = useState('');
  const [id, setId] = useState('');
  const [course, setCourse] = useState('');

  // Register a new student
  function registerStudent(event) {
    event.preventDefault();

    if (!name.trim() || !id.trim() || !course.trim()) {
      alert('Please complete all fields.');
      return;
    }

    if (records.some(student => student.id === id.trim())) {
      alert('Student ID already exists.');
      return;
    }

    const student = {
      name: name.trim(),
      id: id.trim(),
      course: course.trim()
    };

    setRecords(previous => [...previous, student]);

    setName('');
    setId('');
    setCourse('');
  }

  // Remove one student
  function removeStudent(studentId) {
    if (window.confirm('Remove this student?')) {
      setRecords(previous =>
        previous.filter(student => student.id !== studentId)
      );
    }
  }

  // Remove all students
  function clearRecords() {
    if (window.confirm('Remove all student records?')) {
      setRecords([]);
    }
  }

  return (
    <main className="dashboard">
      <header className="header">
        <h1>Student Information Web Application</h1>
        <p>Computer Engineering Final Examination</p>
      </header>

      <section className="registration">
        <h2>Student Registration</h2>

        <form onSubmit={registerStudent}>
          <label>
            Student Name
            <input
              type="text"
              placeholder="Enter full name"
              value={name}
              onChange={event => setName(event.target.value)}
              required
            />
          </label>

          <label>
            Student ID
            <input
              type="text"
              placeholder="Enter student ID"
              value={id}
              onChange={event => setId(event.target.value)}
              required
            />
          </label>

          <label>
            Course
            <input
              type="text"
              placeholder="Enter course"
              value={course}
              onChange={event => setCourse(event.target.value)}
              required
            />
          </label>

          <button className="add-btn" type="submit">
            Add Student
          </button>
        </form>
      </section>

      <section className="records">
        <div className="records-header">
          <div>
            <h2>Student Records</h2>
            <p>Total Registered Students: {records.length}</p>
          </div>

          <button
            className="clear-btn"
            onClick={clearRecords}
            disabled={records.length === 0}
          >
            Clear All Records
          </button>
        </div>

        <div className="table-container">
          <StudentRecords
            records={records}
            removeStudent={removeStudent}
          />
        </div>
      </section>

      <footer>
        Developed by Jan Claire T. Cajes
        <p>BS Computer Engineering | HCDC</p>
      </footer>
    </main>
  );
}

export default App;
