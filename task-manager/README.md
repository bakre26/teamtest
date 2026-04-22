# 📋 مدير المهام - Task Manager (React + Supabase)

تطبيق إدارة مهام متكامل باللغة العربية، مبني باستخدام React و Supabase.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?logo=supabase)

## ✨ المميزات

| الميزة | الوصف |
|--------|-------|
| 🔐 **المصادقة** | تسجيل الدخول وإنشاء الحسابات بالبريد الإلكتروني |
| ➕ **إضافة مهام** | إضافة مهام جديدة بسهولة |
| 🗑️ **حذف المهام** | حذف المهام بزر واحد |
| 👤 **خصوصية** | كل مستخدم يرى مهامه فقط (RLS) |
| 📱 **تصميم متجاوب** | يعمل على جميع الأجهزة |
| 🎨 **واجهة عصرية** | تصميم جميل مع RTL للعربية |

## 🏗️ هيكل المشروع

```
task-manager/
├── src/
│   ├── components/          # مكونات React
│   │   ├── AddTask.tsx     # نموذج إضافة مهمة
│   │   ├── Auth.tsx        # تسجيل الدخول والحسابات
│   │   ├── TaskItem.tsx    # عرض مهمة واحدة
│   │   └── TaskList.tsx    # قائمة المهام
│   ├── services/
│   │   └── supabase.ts     # اتصال Supabase
│   ├── App.tsx             # المكون الرئيسي
│   ├── main.tsx            # نقطة الدخول
│   ├── index.css           # التنسيقات
│   └── vite-env.d.ts       # أنواع TypeScript
├── .env.local              # متغيرات البيئة
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 🗄️ هيكل قاعدة البيانات

جدول `tasks`:

| العمود     | النوع      | الوصف                      |
|------------|------------|----------------------------|
| id         | UUID       | المفتاح الرئيسي            |
| title      | TEXT       | عنوان المهمة               |
| user_id    | UUID       | معرف المستخدم              |
| created_at | TIMESTAMP  | تاريخ الإنشاء              |

## 🔒 سياسات الأمان (RLS)

- 👁️ المستخدم يرى فقط مهامه الخاصة
- ➕ يمكنه إضافة مهام باسمه فقط
- 🗑️ يمكنه حذف مهامه فقط

## 🚀 البدء السريع

### 1. تثبيت المتطلبات

```bash
npm install
```

### 2. تشغيل الخادم التطويري

```bash
npm run dev
```

### 3. فتح التطبيق

انتقل إلى: `http://localhost:5173`

## ⚙️ متغيرات البيئة

تم تكوينها بالفعل في `.env.local`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 📖 شرح الكود

### خدمة Supabase (`src/services/supabase.ts`)

```typescript
// دالات المصادقة
signUp(email, password)     // إنشاء حساب
signIn(email, password)     // تسجيل الدخول
signOut()                   // تسجيل الخروج

// دالات المهام
fetchTasks()                // جلب المهام
addTask(title)              // إضافة مهمة
deleteTask(id)              // حذف مهمة
```

### المكونات

| الملف | الوظيفة |
|-------|---------|
| **Auth.tsx** | شاشة تسجيل الدخول/الحساب |
| **AddTask.tsx** | حقل إضافة مهمة جديدة |
| **TaskItem.tsx** | عرض مهمة مع زر الحذف |
| **TaskList.tsx** | قائمة المهام والحالات |

### سير العمل في App.tsx

```
1. التحقق من الجلسة عند التحميل
2. الاستماع لتغييرات المصادقة
3. عند تسجيل الدخول ← جلب المهام
4. عند الخروج ← إفراغ القائمة
5. معالجة الإضافة والحذف
```

## 🛠️ التقنيات المستخدمة

- ⚛️ [React 18](https://react.dev/) - مكتبة الواجهات
- 📘 [TypeScript](https://www.typescriptlang.org/) - الأنواع
- ⚡ [Vite](https://vitejs.dev/) - أداة البناء
- 🗄️ [Supabase](https://supabase.com/) - قاعدة البيانات
- 🎨 [Cairo Font](https://fonts.google.com/specimen/Cairo) - خط عربي

## 📝 ملاحظات

- التطبيق يدعم اللغة العربية بالكامل (RTL)
- التصميم متجاوب مع الجوال
- يستخدم خط Cairo للعربية
- تأثيرات Glassmorphism عصرية
- ألوان متدرجة جميلة

---

**تم الإنشاء بواسطة:** Cascade AI | 2024
