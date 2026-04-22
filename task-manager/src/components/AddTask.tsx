/**
 * مكون إضافة مهمة - AddTask Component
 * 
 * يوفر حقل إدخال مع خيارات الحالة والأولوية
 */

import { useState, FormEvent } from 'react'
import { TaskStatus, TaskPriority } from '../services/supabase'

interface AddTaskProps {
  onAdd: (title: string, status: TaskStatus, priority: TaskPriority) => Promise<void>
  disabled?: boolean
}

export const AddTask: React.FC<AddTaskProps> = ({ onAdd, disabled = false }) => {
  const [title, setTitle] = useState('')
  const [status, setStatus] = useState<TaskStatus>('pending')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    
    if (!title.trim()) return
    if (isSubmitting || disabled) return

    setIsSubmitting(true)
    
    try {
      await onAdd(title.trim(), status, priority)
      setTitle('')
      setStatus('pending')
      setPriority('medium')
    } catch (error) {
      console.error('فشل في إضافة المهمة:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const statusLabels: Record<TaskStatus, string> = {
    pending: '⏳ قيد الانتظار',
    in_progress: '🔄 قيد التنفيذ',
    completed: '✅ مكتملة'
  }

  const priorityLabels: Record<TaskPriority, string> = {
    low: '🟢 منخفضة',
    medium: '🟡 متوسطة',
    high: '🟠 عالية',
    urgent: '🔴 عاجلة'
  }

  return (
    <form onSubmit={handleSubmit} className="task-form-container">
      <div className="task-input-row">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="✏️ ما هي المهمة الجديدة؟"
          className="task-input"
          disabled={disabled || isSubmitting}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={disabled || isSubmitting || !title.trim()}
        >
          <span>{isSubmitting ? '⏳' : '➕'}</span>
          {isSubmitting ? 'جاري...' : 'إضافة'}
        </button>
      </div>
      
      <div className="task-options-row">
        <div className="option-group">
          <label>الحالة:</label>
          <select 
            value={status} 
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
            className="task-select"
            disabled={disabled || isSubmitting}
          >
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        
        <div className="option-group">
          <label>الأولوية:</label>
          <select 
            value={priority} 
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="task-select"
            disabled={disabled || isSubmitting}
          >
            {Object.entries(priorityLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>
    </form>
  )
}
