import { useEffect, useState } from 'react'
import './App.css'

const emptyForm = { studentId: '', name: '', email: '' }
const API_URL = '/api'

function App() {
  const [students, setStudents] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', text: '' })
  const [editingId, setEditingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const fetchStudents = async () => {
    const response = await fetch(`${API_URL}/students`)
    const data = await response.json()
    if (!response.ok) throw new Error(data.message || 'Khong the tai danh sach sinh vien')
    setStudents(data)
  }

  useEffect(() => {
    fetchStudents()
      .catch((error) => setFeedback({ type: 'error', text: error.message }))
      .finally(() => setLoading(false))
  }, [])

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!form.studentId.trim() || !form.name.trim() || !form.email.trim()) {
      setFeedback({ type: 'error', text: 'Vui lòng điền đầy đủ thông tin.' })
      return
    }
    setSubmitting(true)
    setFeedback({ type: '', text: '' })

    try {
      const response = await fetch(editingId ? `${API_URL}/students/${editingId}` : `${API_URL}/students`, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Khong the them sinh vien')
      await fetchStudents()
      setForm(emptyForm)
      setFeedback({ type: 'success', text: editingId ? 'Đã cập nhật sinh viên thành công.' : 'Đã thêm sinh viên thành công.' })
      setEditingId(null)
    } catch (error) {
      setFeedback({ type: 'error', text: error.message })
    } finally {
      setSubmitting(false)
    }
  }

  const startEditing = (student) => {
    setEditingId(student._id)
    setForm({ studentId: student.studentId, name: student.name, email: student.email })
    setFeedback({ type: '', text: '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setFeedback({ type: '', text: '' })
  }

  const handleDelete = async (student) => {
    if (!window.confirm(`Bạn có chắc muốn xóa sinh viên ${student.name}?`)) return

    setDeletingId(student._id)
    setFeedback({ type: '', text: '' })
    try {
      const response = await fetch(`${API_URL}/students/${student._id}`, { method: 'DELETE' })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Khong the xoa sinh vien')
      await fetchStudents()
      if (editingId === student._id) resetForm()
      setFeedback({ type: 'success', text: 'Đã xóa sinh viên thành công.' })
    } catch (error) {
      setFeedback({ type: 'error', text: error.message })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <div className="brand-mark" aria-hidden="true">SV</div>
        <div>
          <p className="eyebrow">CỔNG QUẢN LÝ ĐÀO TẠO - V2.0</p>
          <h1>Danh sách sinh viên 2.0</h1>
          <p className="subtitle">Quản lý hồ sơ sinh viên được lưu trực tiếp trên MongoDB Atlas.</p>
        </div>
      </header>

      <section className="content-grid">
        <form className="student-form" onSubmit={handleSubmit}>
          <div className="section-label">{editingId ? 'CHỈNH SỬA HỒ SƠ' : 'HỒ SƠ MỚI'}</div>
          <h2>{editingId ? 'Cập nhật sinh viên' : 'Thêm sinh viên'}</h2>
          <p className="form-intro">{editingId ? 'Chỉnh sửa thông tin và lưu thay đổi.' : 'Nhập thông tin để tạo một hồ sơ mới.'}</p>
          <label>MSSV<input name="studentId" value={form.studentId} onChange={handleChange} placeholder="Ví dụ: 22521101" required /></label>
          <label>Họ tên<input name="name" value={form.name} onChange={handleChange} placeholder="Nguyễn Văn A" required /></label>
          <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} placeholder="sinhvien@example.com" required /></label>
          <div className="form-actions">
            <button className="secondary-button" type="button" onClick={resetForm}>{editingId ? 'Hủy sửa' : 'Xóa form'}</button>
            <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Đang lưu...' : editingId ? 'Lưu thay đổi' : 'Thêm sinh viên'}</button>
          </div>
          {feedback.text && <p className={`status ${feedback.type}`} role="status">{feedback.text}</p>}
        </form>

        <section className="student-list" aria-labelledby="list-title">
          <div className="list-heading"><div><div className="section-label">DỮ LIỆU HỆ THỐNG</div><h2 id="list-title">Sinh viên hiện có</h2></div><div className="list-tools"><button className="refresh-button" type="button" onClick={() => { setLoading(true); fetchStudents().then(() => setFeedback({ type: 'success', text: 'Đã làm mới danh sách.' })).catch((error) => setFeedback({ type: 'error', text: error.message })).finally(() => setLoading(false)) }} disabled={loading} aria-label="Làm mới danh sách">↻ Làm mới</button><span className="count-badge">{students.length}</span></div></div>
          {loading && <p className="empty-state">Đang tải dữ liệu...</p>}
          {!loading && students.length === 0 && <p className="empty-state">Chưa có sinh viên nào.</p>}
          <div className="table-wrap">
            {students.length > 0 && <table><thead><tr><th>MSSV</th><th>Họ tên</th><th>Email</th><th>Thao tác</th></tr></thead><tbody>{students.map((student) => <tr key={student._id}><td><span className="student-id">{student.studentId}</span></td><td>{student.name}</td><td className="email-cell">{student.email}</td><td className="actions-cell"><button className="edit-button" type="button" onClick={() => startEditing(student)} disabled={deletingId === student._id} aria-label={`Sửa ${student.name}`}>Sửa</button><button className="delete-button" type="button" onClick={() => handleDelete(student)} disabled={deletingId === student._id} aria-label={`Xóa ${student.name}`}>{deletingId === student._id ? '...' : 'Xóa'}</button></td></tr>)}</tbody></table>}
          </div>
        </section>
      </section>
    </main>
  )
}

export default App