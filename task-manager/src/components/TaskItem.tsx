/**
 * مكون عنصر المهمة - TaskItem Component
 * 
 * يعرض مهمة مع الحالة، الأولوية، وخيارات التحديث
 */

import { useState } from 'react'
import { Task, TaskStatus, TaskPriority, updateTaskStatus, updateTaskPriority } from '../services/supabase'

interface TaskItemProps {
  task: Task
  onDelete: (id: string) => Promise<void>
  onUpdate: (updatedTask: Task) => void
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onDelete, onUpdate }) => {
  const [isDeleting, setIsDeleting] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  const handleDelete = async () => {
    if (!confirm('هل أنت متأكد من حذف هذه المهمة؟')) return

    setIsDeleting(true)
    try {
      await onDelete(task.id)
    } catch (error) {
      console.error('فشل في حذف المهمة:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleStatusChange = async (newStatus: TaskStatus) => {
    if (newStatus === task.status) return
    
    setIsUpdating(true)
    try {
      const updated = await updateTaskStatus(task.id, newStatus)
      onUpdate(updated)
    } catch (error) {
      console.error('فشل في تحديث الحالة:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const handlePriorityChange = async (newPriority: TaskPriority) => {
    if (newPriority === task.priority) return
    
    setIsUpdating(true)
    try {
      const updated = await updateTaskPriority(task.id, newPriority)
      onUpdate(updated)
    } catch (error) {
      console.error('فشل في تحديث الأولوية:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ar-SA', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const statusConfig: Record<TaskStatus, { label: string; class: string }> = {
    pending: { label: '⏳ قيد الانتظار', class: 'status-pending' },
    in_progress: { label: '🔄 قيد التنفيذ', class: 'status-progress' },
    completed: { label: '✅ مكتملة', class: 'status-completed' }
  }

  const priorityConfig: Record<TaskPriority, { label: string; class: string }> = {
    low: { label: '🟢', class: 'priority-low' },
    medium: { label: '🟡', class: 'priority-medium' },
    high: { label: '🟠', class: 'priority-high' },
    urgent: { label: '🔴', class: 'priority-urgent' }
  }

  return (
    <li className={`task-item ${isUpdating ? 'updating' : ''} ${task.status === 'completed' ? 'completed' : ''}`}>
      <div className="task-main">
        <div className="task-header">
          <span className={`priority-badge ${priorityConfig[task.priority].class}`}>
            {priorityConfig[task.priority].label}
          </span>
          <h3 className="task-title">{task.title}</h3>
        </div>
        
        <div className="task-meta">
          <span className="task-date">🕐 {formatDate(task.created_at)}</span>
        </div>
      </div>

      <div className="task-actions">
        <div className="status-selector">
          {(['pending', 'in_progress', 'completed'] as TaskStatus[]).map((s) => (
            <button
              key={s}
              onClick={() => handleStatusChange(s)}
              className={`status-btn ${s} ${task.status === s ? 'active' : ''}`}
              disabled={isUpdating}
              title={statusConfig[s].label}
            >
              {s === 'pending' && '⏳'}
              {s === 'in_progress' && '🔄'}
              {s === 'completed' && '✅'}
            </button>
          ))}
        </div>

        <div className="priority-selector">
          <select
            value={task.priority}
            onChange={(e) => handlePriorityChange(e.target.value as TaskPriority)}
            className={`priority-select ${task.priority}`}
            disabled={isUpdating}
          >
            <option value="low">🟢 منخفضة</option>
            <option value="medium">🟡 متوسطة</option>
            <option value="high">🟠 عالية</option>
            <option value="urgent">🔴 عاجلة</option>
          </select>
        </div>

        <button
          onClick={handleDelete}
          className="btn btn-danger btn-sm"
          disabled={isDeleting || isUpdating}
        >
          {isDeleting ? '⏳' : '🗑️'}
        </button>
      </div>
    </li>
  )
}
