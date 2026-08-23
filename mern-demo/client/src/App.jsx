import { useEffect, useState } from 'react'
import './App.css'

const emptyForm = { studentId: '', name: '', email: '' }

function App() {
  const [students, setStudents] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  const fetchStudents = async () => {
    const response = await fetch('/api/students')
    if (!response.ok) throw new Error('Khong the tai danh sach sinh vien')
    setStudents(await response.json())
  }

  useEffect(() => {
    fetchStudents()
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false))
  }, [])

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')

    try {
      const response = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Khong the them sinh vien')
      setStudents((currentStudents) => [data, ...currentStudents])
      setForm(emptyForm)
      setMessage('Da them sinh vien thanh cong')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <p className="eyebrow">QUAN LY DU LIEU</p>
        <h1>Danh sách sinh viên</h1>
        <p className="subtitle">Theo dõi và thêm sinh viên vào hệ thống MongoDB.</p>
      </header>

      <section className="content-grid">
        <form className="student-form" onSubmit={handleSubmit}>
          <h2>Thêm sinh viên</h2>
          <label>MSSV<input name="studentId" value={form.studentId} onChange={handleChange} required /></label>
          <label>Họ tên<input name="name" value={form.name} onChange={handleChange} required /></label>
          <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} required /></label>
          <button type="submit" disabled={submitting}>{submitting ? 'Đang gửi...' : 'Thêm sinh viên'}</button>
          {message && <p className="status" role="status">{message}</p>}
        </form>

        <section className="student-list" aria-labelledby="list-title">
          <div className="list-heading"><h2 id="list-title">Sinh viên hiện có</h2><span>{students.length}</span></div>
          {loading && <p className="empty-state">Đang tải dữ liệu...</p>}
          {!loading && students.length === 0 && <p className="empty-state">Chưa có sinh viên nào.</p>}
          <div className="table-wrap">
            {students.length > 0 && <table><thead><tr><th>MSSV</th><th>Họ tên</th><th>Email</th></tr></thead><tbody>{students.map((student) => <tr key={student._id}><td>{student.studentId}</td><td>{student.name}</td><td>{student.email}</td></tr>)}</tbody></table>}
          </div>
        </section>
      </section>
    </main>
  )
}

export default App