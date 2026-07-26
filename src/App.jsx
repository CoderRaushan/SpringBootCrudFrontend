import { useState, useEffect } from 'react'
import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

const EMPTY_FORM = {
  name: '',
  email: '',
  age: '',
  rollNo: '',
  subject: '',
}

export default function App() {
  const [students, setStudents] = useState([])
  const [inactiveStudents, setInactiveStudents] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [searchId, setSearchId] = useState('')
  const [searchResult, setSearchResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null) // { type: 'success' | 'error', msg }

  useEffect(() => {
    fetchAllStudents()
    fetchInactiveStudents()
  }, [])

  function showToast(type, msg) {
    setToast({ type, msg })
    setTimeout(() => setToast(null), 3000)
  }

  // ---------- API METHODS ----------

  async function fetchAllStudents() {
    setLoading(true)
    try {
      const res = await api.get('/getAll')
      setStudents(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to fetch students')
    } finally {
      setLoading(false)
    }
  }

  async function fetchInactiveStudents() {
    setLoading(true)
    try {
      const res = await api.get('/getAll/inactive')
      setInactiveStudents(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to fetch inactive students')
    } finally {
      setLoading(false)
    }
  }

  async function getStudentById(id) {
    if (!id) return
    setLoading(true)
    try {
      const res = await api.get(`/get/${id}`)
      setSearchResult(res.data)
    } catch (err) {
      setSearchResult(null)
      showToast('error', err.response?.data?.message || `Student with id ${id} not found`)
    } finally {
      setLoading(false)
    }
  }

  async function createStudent(payload) {
    setLoading(true)
    try {
      await api.post('/create', payload)
      showToast('success', 'Student created successfully')
      resetForm()
      fetchAllStudents()
      fetchInactiveStudents()
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to create student')
    } finally {
      setLoading(false)
    }
  }

  async function updateStudent(id, payload) {
    setLoading(true)
    try {
      await api.put(`/update/${id}`, payload)
      showToast('success', `Student #${id} updated successfully`)
      resetForm()
      fetchAllStudents()
      fetchInactiveStudents()
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to update student')
    } finally {
      setLoading(false)
    }
  }

  async function hardDeleteStudent(id) {
    if (!window.confirm(`Permanently delete student #${id}? This cannot be undone.`)) return
    setLoading(true)
    try {
      await api.delete(`/delete/${id}`)
      showToast('success', `Student #${id} deleted permanently`)
      fetchAllStudents()
      fetchInactiveStudents()
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to delete student')
    } finally {
      setLoading(false)
    }
  }

  async function softDeleteStudent(id) {
    setLoading(true)
    try {
      await api.patch(`/softDelete/${id}`)
      showToast('success', `Student #${id} soft-deleted`)
      fetchAllStudents()
      fetchInactiveStudents()
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to soft-delete student')
    } finally {
      setLoading(false)
    }
  }

  async function activateStudent(id) {
    setLoading(true)
    try {
      await api.patch(`/active/${id}`)
      showToast('success', `Student #${id} activated`)
      fetchAllStudents()
      fetchInactiveStudents()
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to activate student')
    } finally {
      setLoading(false)
    }
  }

  // ---------- FORM HANDLERS ----------

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function resetForm() {
    setForm(EMPTY_FORM)
    setEditingId(null)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name || !form.email || !form.age || !form.rollNo || !form.subject) {
      showToast('error', 'Please fill all fields')
      return
    }
    const payload = {
      name: form.name,
      email: form.email,
      age: Number(form.age),
      rollNo: Number(form.rollNo),
      subject: form.subject,
    }
    if (editingId) {
      updateStudent(editingId, payload)
    } else {
      createStudent(payload)
    }
  }

  function handleEditClick(student) {
    setEditingId(student.id)
    setForm({
      name: student.name || '',
      email: student.email || '',
      age: student.age ?? '',
      rollNo: student.rollNo ?? '',
      subject: student.subject || '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleSearch(e) {
    e.preventDefault()
    getStudentById(searchId)
  }

  const totalCount = students.length + inactiveStudents.length

  // ---------- RENDER ----------

  return (
    <div className="app-shell">
      <style>{`
        * { box-sizing: border-box; }
        body, html, #root { margin: 0; padding: 0; }

        :root {
          --bg-1: #0b1120;
          --bg-2: #1a1440;
          --card: rgba(30, 41, 59, 0.65);
          --border: rgba(148, 163, 184, 0.15);
          --text: #e2e8f0;
          --muted: #94a3b8;
          --accent1: #38bdf8;
          --accent2: #a78bfa;
          --accent3: #f472b6;
          --green: #4ade80;
          --amber: #fbbf24;
          --red: #f87171;
          --blue: #38bdf8;
        }

        .app-shell {
          min-height: 100vh;
          background: radial-gradient(circle at top left, var(--bg-2) 0%, var(--bg-1) 55%, #05070f 100%);
          font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          color: var(--text);
          padding: clamp(14px, 4vw, 32px) clamp(10px, 4vw, 20px) 60px;
        }

        .container {
          max-width: 1100px;
          margin: 0 auto;
        }

        .header {
          text-align: center;
          margin-bottom: clamp(18px, 4vw, 32px);
        }

        .header h1 {
          font-size: clamp(1.5rem, 5vw, 2.2rem);
          margin: 0 0 6px;
          background: linear-gradient(90deg, var(--accent1), var(--accent2), var(--accent3));
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          font-weight: 800;
          letter-spacing: -0.02em;
        }

        .header p {
          color: var(--muted);
          margin: 0;
          font-size: clamp(0.8rem, 2.5vw, 0.95rem);
        }

        /* ---------- Stats bar ---------- */
        .stats-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          margin-bottom: clamp(16px, 4vw, 24px);
        }

        .stat-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 12px 10px;
          text-align: center;
          backdrop-filter: blur(6px);
        }

        .stat-card .stat-value {
          font-size: clamp(1.2rem, 4vw, 1.6rem);
          font-weight: 800;
          line-height: 1.1;
        }

        .stat-card .stat-label {
          font-size: 0.68rem;
          color: var(--muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-top: 2px;
        }

        .stat-total .stat-value { color: var(--accent2); }
        .stat-active .stat-value { color: var(--green); }
        .stat-inactive .stat-value { color: var(--muted); }

        /* ---------- Cards ---------- */
        .card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: clamp(14px, 4vw, 24px);
          margin-bottom: clamp(16px, 4vw, 24px);
          backdrop-filter: blur(6px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.25);
        }

        .card h2 {
          margin: 0 0 16px;
          font-size: clamp(1rem, 3vw, 1.2rem);
          color: #f1f5f9;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .card h3 {
          margin: 24px 0 12px;
          font-size: 0.95rem;
          color: var(--muted);
          display: flex;
          align-items: center;
          gap: 8px;
          border-top: 1px dashed var(--border);
          padding-top: 18px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 12px;
        }

        .field label {
          display: block;
          font-size: 0.72rem;
          color: var(--muted);
          margin-bottom: 5px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .field input {
          width: 100%;
          padding: 11px 12px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: rgba(15, 23, 42, 0.6);
          color: #f1f5f9;
          font-size: 0.95rem;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .field input:focus {
          border-color: var(--accent2);
          box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.2);
        }

        .form-actions {
          margin-top: 16px;
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .form-actions button {
          flex: 1;
          min-width: 120px;
        }

        button {
          cursor: pointer;
          border: none;
          border-radius: 10px;
          font-weight: 600;
          font-size: 0.86rem;
          padding: 11px 16px;
          transition: transform 0.12s ease, opacity 0.2s, filter 0.2s;
        }

        button:hover { filter: brightness(1.1); }
        button:active { transform: scale(0.96); }
        button:disabled { opacity: 0.5; cursor: not-allowed; }

        .btn-primary {
          background: linear-gradient(90deg, #6366f1, #8b5cf6);
          color: white;
          box-shadow: 0 4px 14px rgba(139, 92, 246, 0.35);
        }

        .btn-secondary {
          background: rgba(148, 163, 184, 0.15);
          color: var(--text);
        }

        .btn-edit {
          background: rgba(56, 189, 248, 0.15);
          color: var(--blue);
        }

        .btn-soft {
          background: rgba(251, 191, 36, 0.15);
          color: var(--amber);
        }

        .btn-activate {
          background: rgba(74, 222, 128, 0.15);
          color: var(--green);
        }

        .btn-delete {
          background: rgba(248, 113, 113, 0.15);
          color: var(--red);
        }

        .search-row {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .search-row input {
          flex: 1;
          min-width: 140px;
          padding: 11px 12px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: rgba(15, 23, 42, 0.6);
          color: #f1f5f9;
        }

        .search-result {
          margin-top: 14px;
          padding: 14px;
          border-radius: 12px;
          background: rgba(15, 23, 42, 0.5);
          border: 1px dashed rgba(148, 163, 184, 0.3);
          font-size: 0.88rem;
          line-height: 1.6;
        }

        /* ---------- Table (desktop) ---------- */
        .table-wrap { overflow-x: auto; }

        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.86rem;
        }

        thead th {
          text-align: left;
          color: var(--muted);
          text-transform: uppercase;
          font-size: 0.7rem;
          letter-spacing: 0.05em;
          padding: 10px 12px;
          border-bottom: 1px solid var(--border);
          white-space: nowrap;
        }

        tbody td {
          padding: 12px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
          color: var(--text);
        }

        tbody tr:hover { background: rgba(148, 163, 184, 0.06); }

        .badge {
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 0.7rem;
          font-weight: 700;
          white-space: nowrap;
        }

        .badge-active { background: rgba(74, 222, 128, 0.15); color: var(--green); }
        .badge-inactive { background: rgba(148, 163, 184, 0.15); color: var(--muted); }

        .action-btns {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }

        .action-btns button { padding: 7px 12px; font-size: 0.78rem; }

        .empty-state {
          text-align: center;
          padding: 30px 0;
          color: #64748b;
          font-size: 0.85rem;
        }

        .toast {
          position: fixed;
          top: 16px;
          right: 16px;
          left: 16px;
          margin: 0 auto;
          max-width: 360px;
          padding: 14px 18px;
          border-radius: 12px;
          font-size: 0.88rem;
          font-weight: 600;
          z-index: 999;
          box-shadow: 0 8px 24px rgba(0,0,0,0.35);
          animation: slideIn 0.25s ease-out;
        }

        .toast-success { background: #16a34a; color: white; }
        .toast-error { background: #dc2626; color: white; }

        @keyframes slideIn {
          from { transform: translateY(-16px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        .loading-bar {
          height: 3px;
          width: 100%;
          background: linear-gradient(90deg, var(--accent1), var(--accent2));
          margin-bottom: 12px;
          border-radius: 2px;
          animation: pulseWidth 1s infinite ease-in-out;
        }

        @keyframes pulseWidth {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }

        /* ---------- MOBILE: tables become stacked cards ---------- */
        @media (max-width: 680px) {
          .stats-row { grid-template-columns: repeat(3, 1fr); gap: 8px; }

          table, thead, tbody, th, td, tr { display: block; }

          thead { display: none; }

          tbody tr {
            background: rgba(15, 23, 42, 0.45);
            border: 1px solid var(--border);
            border-radius: 12px;
            margin-bottom: 10px;
            padding: 10px 12px;
          }

          tbody tr:hover { background: rgba(15, 23, 42, 0.6); }

          tbody td {
            border-bottom: none;
            padding: 6px 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
            text-align: right;
          }

          tbody td::before {
            content: attr(data-label);
            font-size: 0.68rem;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            color: var(--muted);
            text-align: left;
          }

          tbody td.actions-cell {
            display: block;
            text-align: left;
            padding-top: 8px;
          }

          tbody td.actions-cell::before { content: none; }

          .action-btns { justify-content: flex-start; }

          .form-actions button { flex: 1 1 100%; }

          .search-row { flex-direction: column; }
          .search-row button { width: 100%; }
        }
      `}</style>

      {toast && (
        <div className={`toast ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>
          {toast.msg}
        </div>
      )}

      <div className="container">
        <div className="header">
          <h1>Student CRUD Dashboard</h1>
          <p>Spring Boot backend • React + Vite frontend</p>
        </div>

        {/* STATS BAR */}
        <div className="stats-row">
          <div className="stat-card stat-total">
            <div className="stat-value">{totalCount}</div>
            <div className="stat-label">Total</div>
          </div>
          <div className="stat-card stat-active">
            <div className="stat-value">{students.length}</div>
            <div className="stat-label">Active</div>
          </div>
          <div className="stat-card stat-inactive">
            <div className="stat-value">{inactiveStudents.length}</div>
            <div className="stat-label">Inactive</div>
          </div>
        </div>

        {/* CREATE / UPDATE FORM */}
        <div className="card">
          <h2>{editingId ? `✏️ Update Student #${editingId}` : '➕ Add New Student'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field">
                <label>Name</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="Raushani Kumari" />
              </div>
              <div className="field">
                <label>Email</label>
                <input name="email" value={form.email} onChange={handleChange} placeholder="raushani@gmail.com" />
              </div>
              <div className="field">
                <label>Age</label>
                <input name="age" type="number" value={form.age} onChange={handleChange} placeholder="21" />
              </div>
              <div className="field">
                <label>Roll No</label>
                <input name="rollNo" type="number" value={form.rollNo} onChange={handleChange} placeholder="2221140" />
              </div>
              <div className="field">
                <label>Subject</label>
                <input name="subject" value={form.subject} onChange={handleChange} placeholder="SpringBoot" />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={loading}>
                {editingId ? 'Update Student' : 'Create Student'}
              </button>
              {editingId && (
                <button type="button" className="btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* GET SINGLE STUDENT */}
        <div className="card">
          <h2>🔍 Get Student by ID</h2>
          <form onSubmit={handleSearch} className="search-row">
            <input
              type="number"
              placeholder="Enter roll ID e.g. 1"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
            />
            <button type="submit" className="btn-primary" disabled={loading}>Search</button>
            {searchResult && (
              <button type="button" className="btn-secondary" onClick={() => { setSearchResult(null); setSearchId('') }}>
                Clear
              </button>
            )}
          </form>
          {searchResult && (
            <div className="search-result">
              <strong>#{searchResult.id}</strong> — {searchResult.name} | {searchResult.email} | Age: {searchResult.age} | Roll: {searchResult.rollNo} | {searchResult.subject} |{' '}
              <span className={`badge ${searchResult.active ? 'badge-active' : 'badge-inactive'}`}>
                {searchResult.active ? 'Active' : 'Inactive'}
              </span>
            </div>
          )}
        </div>

        {/* ACTIVE + INACTIVE STUDENTS */}
        <div className="card">
          <h2>📋 All Students</h2>
          {loading && <div className="loading-bar" />}

          {/* ACTIVE STUDENTS TABLE (from /getAll) */}
          <h3>🟢 Active Students ({students.length})</h3>
          {students.length === 0 && !loading ? (
            <div className="empty-state">Koi active student nahi hai.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Age</th>
                    <th>Roll No</th>
                    <th>Subject</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id}>
                      <td data-label="ID">{s.id}</td>
                      <td data-label="Name">{s.name}</td>
                      <td data-label="Email">{s.email}</td>
                      <td data-label="Age">{s.age}</td>
                      <td data-label="Roll No">{s.rollNo}</td>
                      <td data-label="Subject">{s.subject}</td>
                      <td data-label="Status">
                        <span className="badge badge-active">Active</span>
                      </td>
                      <td className="actions-cell" data-label="Actions">
                        <div className="action-btns">
                          <button className="btn-edit" onClick={() => handleEditClick(s)}>Edit</button>
                          <button className="btn-soft" onClick={() => softDeleteStudent(s.id)}>Soft Del</button>
                          <button className="btn-delete" onClick={() => hardDeleteStudent(s.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* INACTIVE STUDENTS TABLE (from /getAll/inactive) */}
          <h3>⚪ Inactive Students ({inactiveStudents.length})</h3>
          {inactiveStudents.length === 0 && !loading ? (
            <div className="empty-state">Koi inactive student nahi hai.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Age</th>
                    <th>Roll No</th>
                    <th>Subject</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inactiveStudents.map((s) => (
                    <tr key={s.id}>
                      <td data-label="ID">{s.id}</td>
                      <td data-label="Name">{s.name}</td>
                      <td data-label="Email">{s.email}</td>
                      <td data-label="Age">{s.age}</td>
                      <td data-label="Roll No">{s.rollNo}</td>
                      <td data-label="Subject">{s.subject}</td>
                      <td data-label="Status">
                        <span className="badge badge-inactive">Inactive</span>
                      </td>
                      <td className="actions-cell" data-label="Actions">
                        <div className="action-btns">
                          <button className="btn-edit" onClick={() => handleEditClick(s)}>Edit</button>
                          <button className="btn-activate" onClick={() => activateStudent(s.id)}>Activate</button>
                          <button className="btn-delete" onClick={() => hardDeleteStudent(s.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}