/**
 * مكون التطبيق الرئيسي - App Component
 * 
 * التطبيق الكامل مع لوحة الإحصائيات وإدارة المهام المتقدمة
 */

import { useState, useEffect, useCallback } from 'react'
import { 
  Task, 
  TaskStatus,
  TaskPriority,
  fetchTasks, 
  addTask as addTaskToDb, 
  deleteTask as deleteTaskFromDb,
  getSession,
  signOut,
  onAuthStateChange,
  getTaskStats
} from './services/supabase'
import { Auth } from './components/Auth'
import { AddTask } from './components/AddTask'
import { TaskList } from './components/TaskList'

function App() {
  // ========== الحالة ==========
  const [user, setUser] = useState<any>(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoadingTasks, setIsLoadingTasks] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ========== التأثيرات ==========
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data } = await getSession()
        setUser(data.session?.user || null)
      } catch (err) {
        console.error('خطأ في التحقق من الجلسة:', err)
      } finally {
        setIsAuthLoading(false)
      }
    }
    checkSession()
  }, [])

  useEffect(() => {
    const { data: authListener } = onAuthStateChange((event, session) => {
      setUser(session?.user || null)
    })
    return () => { authListener.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    if (user) { loadTasks() } 
    else { setTasks([]) }
  }, [user])

  // ========== العمليات ==========
  const loadTasks = useCallback(async () => {
    if (!user) return
    setIsLoadingTasks(true)
    setError(null)
    try {
      const data = await fetchTasks()
      setTasks(data)
    } catch (err: any) {
      setError(err.message || 'فشل في تحميل المهام')
    } finally {
      setIsLoadingTasks(false)
    }
  }, [user])

  // ✅ FIXED: إضافة مهمة مع user_id
  const handleAddTask = async (title: string, status: TaskStatus, priority: TaskPriority) => {
    setError(null)
    try {
      const newTask = await addTaskToDb(title, status, priority)
      setTasks(prev => [newTask, ...prev])
    } catch (err: any) {
      setError(err.message || 'فشل في إضافة المهمة')
      throw err
    }
  }

  const handleDeleteTask = async (id: string) => {
    setError(null)
    try {
      await deleteTaskFromDb(id)
      setTasks(prev => prev.filter(t => t.id !== id))
    } catch (err: any) {
      setError(err.message || 'فشل في حذف المهمة')
      throw err
    }
  }

  // تحديث مهمة في القائمة
  const handleUpdateTask = (updatedTask: Task) => {
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t))
  }

  const handleSignOut = async () => {
    try { await signOut() } 
    catch (err: any) { setError(err.message || 'فشل في تسجيل الخروج') }
  }

  // ========== الإحصائيات ==========
  const stats = getTaskStats(tasks)

  // ========== العرض ==========
  if (isAuthLoading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>جاري التحميل...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container">
        <Auth onAuthSuccess={() => {}} />
      </div>
    )
  }

  return (
    <div className="container">
      <div className="card">
        {/* الرأس */}
        <div className="header">
          <div className="user-info">👋 مرحباً، {user.email}</div>
          <button onClick={handleSignOut} className="btn btn-logout">
            <span>🚪</span> خروج
          </button>
        </div>

        {/* لوحة الإحصائيات */}
        <div className="stats-dashboard">
          <div className="stat-card total">
            <span className="stat-icon">📊</span>
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">الكل</span>
          </div>
          <div className="stat-card pending">
            <span className="stat-icon">⏳</span>
            <span className="stat-value">{stats.pending}</span>
            <span className="stat-label">قيد الانتظار</span>
          </div>
          <div className="stat-card in-progress">
            <span className="stat-icon">🔄</span>
            <span className="stat-value">{stats.in_progress}</span>
            <span className="stat-label">قيد التنفيذ</span>
          </div>
          <div className="stat-card completed">
            <span className="stat-icon">✅</span>
            <span className="stat-value">{stats.completed}</span>
            <span className="stat-label">مكتملة</span>
          </div>
          {stats.urgent > 0 && (
            <div className="stat-card urgent">
              <span className="stat-icon">🔴</span>
              <span className="stat-value">{stats.urgent}</span>
              <span className="stat-label">عاجلة</span>
            </div>
          )}
        </div>

        {/* الخطأ */}
        {error && (
          <div className="error">
            <span>⚠️ {error}</span>
            <button onClick={() => setError(null)} className="error-close">✕</button>
          </div>
        )}

        {/* إضافة مهمة */}
        <AddTask onAdd={handleAddTask} />

        {/* قائمة المهام */}
        <TaskList 
          tasks={tasks} 
          onDelete={handleDeleteTask}
          onUpdate={handleUpdateTask}
          isLoading={isLoadingTasks}
          error={null}
        />
      </div>
    </div>
  )
}

export default App
