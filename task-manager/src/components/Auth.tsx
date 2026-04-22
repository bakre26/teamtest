/**
 * مكون المصادقة - Auth Component
 * 
 * يتعامل مع تسجيل الدخول وإنشاء الحسابات
 * يوفر نموذجاً يتنقل بين وضعي تسجيل الدخول وإنشاء الحساب
 */

import React, { useState, FormEvent } from 'react'
import { signIn, signUp } from '../services/supabase'

interface AuthProps {
  onAuthSuccess: () => void
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  // حالة النموذج
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  // حالة الواجهة
  const [isSignUp, setIsSignUp] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  /**
   * معالجة إرسال النموذج
   */
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setIsLoading(true)

    try {
      if (isSignUp) {
        // إنشاء حساب جديد
        const { error } = await signUp(email, password)
        if (error) throw error
        
        setMessage('تم إنشاء الحساب بنجاح! يرجى التحقق من بريدك الإلكتروني لتأكيد الحساب، ثم تسجيل الدخول.')
        setPassword('')
        setIsSignUp(false)
      } else {
        // تسجيل الدخول
        const { error } = await signIn(email, password)
        if (error) throw error
        
        onAuthSuccess()
      }
    } catch (err: any) {
      setError(err.message || 'حدث خطأ')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="card auth-container">
      {/* الشعار */}
      <div className="brand">
        <div className="brand-icon">✨</div>
        <h1>مدير المهام</h1>
        <p>نظم مهامك بسهولة وفعالية</p>
      </div>

      <h1>{isSignUp ? 'إنشاء حساب جديد' : 'تسجيل الدخول'}</h1>
      
      {/* رسالة الخطأ */}
      {error && (
        <div className="error">
          <span>⚠️ {error}</span>
        </div>
      )}
      
      {/* رسالة النجاح */}
      {message && <div className="success">✅ {message}</div>}
      
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-input-group">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="البريد الإلكتروني"
            className="auth-input"
            required
            disabled={isLoading}
          />
        </div>
        <div className="auth-input-group">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="كلمة المرور"
            className="auth-input"
            required
            disabled={isLoading}
            minLength={6}
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isLoading}
        >
          {isLoading
            ? isSignUp
              ? 'جاري إنشاء الحساب...'
              : 'جاري تسجيل الدخول...'
            : isSignUp
            ? 'إنشاء حساب'
            : 'تسجيل الدخول'}
        </button>
      </form>
      
      {/* التبديل بين التسجيل والدخول */}
      <div className="auth-toggle">
        {isSignUp ? (
          <>
            لديك حساب بالفعل؟{' '}
            <button
              onClick={() => {
                setIsSignUp(false)
                setError(null)
                setMessage(null)
              }}
              disabled={isLoading}
            >
              تسجيل الدخول
            </button>
          </>
        ) : (
          <>
            ليس لديك حساب؟{' '}
            <button
              onClick={() => {
                setIsSignUp(true)
                setError(null)
                setMessage(null)
              }}
              disabled={isLoading}
            >
              إنشاء حساب جديد
            </button>
          </>
        )}
      </div>
    </div>
  )
}
