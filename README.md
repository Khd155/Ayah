# لوحة تحكم المسابقة - Competition Control Dashboard

لوحة تحكم احترافية عربية RTL لإدارة مسابقة مرتبطة بـ Google Apps Script و Google Form.

## المميزات الرئيسية

### 🔐 نظام إدارة المستخدمين
- **3 مستويات صلاحيات:**
  - **Super Admin**: تحكم كامل (إضافة/حذف المستخدمين، تعديل الإعدادات)
  - **Admin**: التحكم بالنموذج ومشاهدة الإحصائيات
  - **Viewer**: مشاهدة الإحصائيات فقط

### 🎛️ أزرار التحكم بالنموذج
- فتح النموذج
- إغلاق النموذج
- تحديث السؤال
- تحديث + فتح
- حذف الردود
- نسخة احتياطية
- إرسال نتائج السؤال
- إرسال نتائج 3 أسئلة

### 📊 الإحصائيات
- عدد الردود اليوم
- إجمالي المشاركين
- عدد الإجابات الصحيحة
- آخر وقت تشغيل
- تحديث تلقائي كل 30 ثانية
- رسوم بيانية باستخدام Recharts

### 📋 صفحة الردود
- جدول الردود من Google Sheet
- بحث بالاسم أو الجوال
- ترتيب حسب الوقت
- تصدير CSV

### 🔧 الإعدادات
- تكوين Web App URL
- Form ID
- Sheet ID
- كلمة مرور الأدمن الافتراضية

### 📝 سجل العمليات
- تتبع جميع العمليات والأنشطة
- تحديث تلقائي كل 10 ثوانٍ

## التقنيات المستخدمة

### Backend
- **FastAPI** - إطار عمل Python حديث
- **MongoDB** - قاعدة البيانات
- **Motor** - MongoDB async driver
- **JWT** - المصادقة والتوثيق
- **bcrypt** - تشفير كلمات المرور
- **httpx** - HTTP client للاتصال بـ Google Apps Script

### Frontend
- **React 19** - مكتبة واجهة المستخدم
- **Tailwind CSS** - تصميم utility-first
- **Recharts** - الرسوم البيانية
- **Axios** - HTTP client
- **React Router** - التنقل بين الصفحات
- **Sonner** - إشعارات Toast
- **Lucide React** - الأيقونات

## بيانات الدخول الافتراضية

```
اسم المستخدم: admin
كلمة المرور: 123456
```

## إعداد Google Apps Script

### الخطوة 1: إنشاء Apps Script
1. افتح Google Apps Script: https://script.google.com
2. أنشئ مشروع جديد
3. انسخ الكود التالي:

```javascript
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    switch(action) {
      case 'openForm':
        return openForm();
      case 'closeForm':
        return closeForm();
      case 'update':
        return updateFormAndSection();
      case 'update_open':
        return update_and_open();
      case 'delete':
        return deleteAllResponses();
      case 'backup':
        return backupAndClearResponses();
      case 'results1':
        return sendCorrectAnswersForLastQuestion();
      case 'results3':
        return sendCorrectAnswersForLastThreeQuestions();
      default:
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Unknown action'
        })).setMimeType(ContentService.MimeType.JSON);
    }
  } catch(error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function openForm() {
  // أضف كود فتح النموذج هنا
  return ContentService.createTextOutput(JSON.stringify({
    status: 'success',
    message: 'تم فتح النموذج'
  })).setMimeType(ContentService.MimeType.JSON);
}

function closeForm() {
  // أضف كود إغلاق النموذج هنا
  return ContentService.createTextOutput(JSON.stringify({
    status: 'success',
    message: 'تم إغلاق النموذج'
  })).setMimeType(ContentService.MimeType.JSON);
}

// أضف باقي الدوال حسب احتياجك
```

### الخطوة 2: نشر Web App
1. اضغط على "Deploy" > "New deployment"
2. اختر Type: "Web app"
3. Execute as: "Me"
4. Who has access: "Anyone" (مهم!)
5. اضغط "Deploy"
6. انسخ رابط Web App URL

### الخطوة 3: تكوين لوحة التحكم
1. سجل دخول للوحة التحكم (admin/123456)
2. انتقل إلى "الإعدادات"
3. الصق Web App URL
4. أضف Form ID و Sheet ID (اختياري)
5. احفظ الإعدادات

## استخدام لوحة التحكم

### تسجيل الدخول
- افتح المتصفح واذهب إلى URL لوحة التحكم
- أدخل اسم المستخدم وكلمة المرور
- اضغط "تسجيل الدخول"

### لوحة التحكم الرئيسية
- اضغط على أي زر للتحكم بالنموذج
- ستظهر إشعارات للنجاح أو الفشل

### إدارة المستخدمين (Super Admin فقط)
1. انتقل إلى "المستخدمين"
2. اضغط "إضافة مستخدم"
3. أدخل اسم المستخدم، كلمة المرور، والصلاحية
4. اضغط "إضافة"

### عرض الإحصائيات
- انتقل إلى "الإحصائيات"
- تحدث البيانات تلقائياً كل 30 ثانية

### عرض الردود
- انتقل إلى "الردود"
- استخدم البحث للعثور على مشارك معين
- اضغط "تصدير CSV" لتحميل البيانات

## API Endpoints

### Authentication
```
POST /api/auth/login
Body: { "username": "admin", "password": "123456" }
Response: { "access_token": "...", "token_type": "bearer", "user": {...} }
```

### Users Management
```
GET    /api/users          # Get all users
POST   /api/users          # Create new user
DELETE /api/users/{id}     # Delete user
```

### Google Script Actions
```
POST /api/script/execute
Body: { "action": "openForm" | "closeForm" | "update" | "update_open" | "delete" | "backup" | "results1" | "results3" }
```

### Configuration
```
GET  /api/config           # Get configuration
PUT  /api/config           # Update configuration
```

### Statistics
```
GET /api/statistics        # Get statistics
```

### Activity Logs
```
GET /api/logs              # Get activity logs
```

## الصلاحيات

| الميزة | Super Admin | Admin | Viewer |
|--------|-------------|-------|--------|
| فتح/إغلاق النموذج | ✓ | ✓ | ✗ |
| تحديث السؤال | ✓ | ✓ | ✗ |
| حذف الردود | ✓ | ✗ | ✗ |
| نسخ احتياطي | ✓ | ✗ | ✗ |
| إرسال النتائج | ✓ | ✓ | ✗ |
| مشاهدة الإحصائيات | ✓ | ✓ | ✓ |
| مشاهدة الردود | ✓ | ✓ | ✓ |
| إدارة المستخدمين | ✓ | ✗ | ✗ |
| الإعدادات | ✓ | ✗ | ✗ |

## الأمان

- 🔒 JWT Tokens للمصادقة
- 🔐 bcrypt لتشفير كلمات المرور
- 🛡️ Role-based access control
- 🔑 Secure password storage
- ✅ HTTP-only cookies (قابل للتفعيل)

## الملاحظات المهمة

1. ⚠️ يجب نشر Google Apps Script كـ Web App أولاً
2. ⚠️ تأكد من أن Web App مفتوح للجميع (Anyone) للعمل بشكل صحيح
3. ⚠️ احفظ الرابط الكامل مع /exec في النهاية
4. ⚠️ Form ID و Sheet ID اختياريان للميزات المستقبلية
5. ⚠️ غيّر JWT_SECRET_KEY في الإنتاج

---

**صُنع بواسطة Emergent** ⚡
