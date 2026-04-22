/**
 * خدمة Supabase - Supabase Service Module
 * 
 * يتعامل مع جميع تفاعلات Supabase:
 * - تهيئة العميل
 * - المصادقة (تسجيل الدخول، إنشاء الحساب، الخروج)
 * - عمليات CRUD للمهام
 */

import { createClient } from '@supabase/supabase-js'

// =====================================================
// 1. تهيئة عميل Supabase
// =====================================================
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

// =====================================================
// 2. تعريف الأنواع
// =====================================================
export type TaskStatus = 'pending' | 'in_progress' | 'completed'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Task {
  id: string
  title: string
  user_id: string
  status: TaskStatus
  priority: TaskPriority
  created_at: string
  updated_at: string
}

export interface TaskStats {
  total: number
  pending: number
  in_progress: number
  completed: number
  urgent: number
}

// =====================================================
// 3. دالات المصادقة
// =====================================================

export const signUp = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  })
  return { data, error }
}

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  return { data, error }
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export const getSession = async () => {
  const { data, error } = await supabase.auth.getSession()
  return { data, error }
}

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export const onAuthStateChange = (callback: (event: string, session: any) => void) => {
  return supabase.auth.onAuthStateChange(callback)
}

// =====================================================
// 4. عمليات المهام - CRUD
// =====================================================

/**
 * جلب جميع المهام
 */
export const fetchTasks = async (): Promise<Task[]> => {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data || []
}

/**
 * إضافة مهمة جديدة - مع حل مشكلة RLS والتعامل مع الأعمدة المفقودة
 */
export const addTask = async (
  title: string,
  status: TaskStatus = 'pending',
  priority: TaskPriority = 'medium'
): Promise<Task> => {
  const user = await getCurrentUser()
  
  if (!user) {
    throw new Error('يجب تسجيل الدخول لإضافة مهمة')
  }

  // محاولة الإدراج مع الأعمدة الجديدة
  const { data, error } = await supabase
    .from('tasks')
    .insert([{ 
      title,
      status,
      priority,
      user_id: user.id
    }])
    .select()
    .single()

  // إذا فشل بسبب عدم وجود الأعمدة، نحاول بدونها
  if (error && error.message.includes('priority')) {
    console.warn('Columns not found, falling back to basic insert')
    const { data: basicData, error: basicError } = await supabase
      .from('tasks')
      .insert([{ 
        title,
        user_id: user.id
      }])
      .select()
      .single()
    
    if (basicError) {
      throw new Error(basicError.message)
    }
    
    // إضافة قيم افتراضية للاستجابة
    return {
      ...basicData,
      status: 'pending' as TaskStatus,
      priority: 'medium' as TaskPriority,
      updated_at: basicData.created_at
    }
  }

  if (error) {
    throw new Error(error.message)
  }

  return data
}

/**
 * تحديث حالة المهمة - مع التعامل مع الأعمدة المفقودة
 */
export const updateTaskStatus = async (id: string, status: TaskStatus): Promise<Task> => {
  const { data, error } = await supabase
    .from('tasks')
    .update({ status })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    if (error.message.includes('status')) {
      console.warn('Status column not available')
      throw new Error('ميزة الحالة غير متوفرة حالياً في قاعدة البيانات')
    }
    throw new Error(error.message)
  }

  return data
}

/**
 * تحديث أولوية المهمة - مع التعامل مع الأعمدة المفقودة
 */
export const updateTaskPriority = async (id: string, priority: TaskPriority): Promise<Task> => {
  const { data, error } = await supabase
    .from('tasks')
    .update({ priority })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    if (error.message.includes('priority')) {
      console.warn('Priority column not available')
      throw new Error('ميزة الأولوية غير متوفرة حالياً في قاعدة البيانات')
    }
    throw new Error(error.message)
  }

  return data
}

/**
 * حذف مهمة
 */
export const deleteTask = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }
}

// =====================================================
// 5. إحصائيات المهام
// =====================================================

/**
 * حساب إحصائيات المهام - مع التعامل مع البيانات القديمة
 */
export const getTaskStats = (tasks: Task[]): TaskStats => {
  return {
    total: tasks.length,
    pending: tasks.filter(t => (t.status || 'pending') === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    urgent: tasks.filter(t => t.priority === 'urgent' || t.priority === 'high').length,
  }
}
