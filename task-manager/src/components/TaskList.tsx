/**
 * مكون قائمة المهام - TaskList Component
 * 
 * يعرض قائمة المهام مع خيارات التصفية
 */

import { useState } from 'react'
import { Task, TaskStatus } from '../services/supabase'
import { TaskItem } from './TaskItem'

interface TaskListProps {
  tasks: Task[]
  onDelete: (id: string) => Promise<void>
  onUpdate: (updatedTask: Task) => void
  isLoading: boolean
  error: string | null
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  onDelete,
  onUpdate,
  isLoading,
  error,
}) => {
  const [filter, setFilter] = useState<TaskStatus | 'all'>('all')

  const filteredTasks = filter === 'all' 
    ? tasks 
    : tasks.filter(t => t.status === filter)

  if (isLoading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
        <p>جاري تحميل المهام...</p>
      </div>
    )
  }

  if (error) {
    return <div className="error">⚠️ {error}</div>
  }

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📭</div>
        <p>لا توجد مهام بعد</p>
        <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
          أضف مهمتك الأولى أعلاه!
        </p>
      </div>
    )
  }

  return (
    <div className="task-list-container">
      {/* تصفية المهام */}
      <div className="task-filter">
        <span>تصفية:</span>
        {[
          { key: 'all', label: 'الكل', icon: '📋' },
          { key: 'pending', label: 'قيد الانتظار', icon: '⏳' },
          { key: 'in_progress', label: 'قيد التنفيذ', icon: '🔄' },
          { key: 'completed', label: 'مكتملة', icon: '✅' },
        ].map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => setFilter(key as TaskStatus | 'all')}
            className={`filter-btn ${filter === key ? 'active' : ''}`}
          >
            {icon} {label}
            <span className="count">
              {key === 'all' 
                ? tasks.length 
                : tasks.filter(t => t.status === key).length}
            </span>
          </button>
        ))}
      </div>

      <ul className="task-list">
        {filteredTasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onDelete={onDelete}
            onUpdate={onUpdate}
          />
        ))}
      </ul>

      {filteredTasks.length === 0 && filter !== 'all' && (
        <div className="empty-state" style={{ padding: '2rem' }}>
          <p>لا توجد مهام {filter === 'pending' ? 'قيد الانتظار' : filter === 'in_progress' ? 'قيد التنفيذ' : 'مكتملة'}</p>
        </div>
      )}
    </div>
  )
}
