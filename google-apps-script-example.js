// Google Apps Script Code - نموذج للتكامل مع لوحة التحكم
// انسخ هذا الكود إلى Google Apps Script واربطه بـ Google Form الخاص بك

// ====== إعدادات المشروع ======
const FORM_ID = 'YOUR_FORM_ID_HERE'; // معرف Google Form
const SHEET_ID = 'YOUR_SHEET_ID_HERE'; // معرف Google Sheet

// ====== نقطة الدخول الرئيسية ======
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    Logger.log('Action received: ' + action);
    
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
        return createResponse('error', 'Unknown action: ' + action);
    }
  } catch(error) {
    Logger.log('Error in doPost: ' + error.toString());
    return createResponse('error', error.toString());
  }
}

// ====== دوال مساعدة ======
function createResponse(status, message) {
  return ContentService
    .createTextOutput(JSON.stringify({
      status: status,
      message: message
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

// ====== دوال التحكم بالنموذج ======

/**
 * فتح النموذج للردود
 */
function openForm() {
  try {
    const form = FormApp.openById(FORM_ID);
    form.setAcceptingResponses(true);
    return createResponse('success', 'تم فتح النموذج بنجاح');
  } catch(error) {
    return createResponse('error', 'فشل فتح النموذج: ' + error.toString());
  }
}

/**
 * إغلاق النموذج
 */
function closeForm() {
  try {
    const form = FormApp.openById(FORM_ID);
    form.setAcceptingResponses(false);
    return createResponse('success', 'تم إغلاق النموذج بنجاح');
  } catch(error) {
    return createResponse('error', 'فشل إغلاق النموذج: ' + error.toString());
  }
}

/**
 * تحديث السؤال في النموذج
 */
function updateFormAndSection() {
  try {
    const form = FormApp.openById(FORM_ID);
    
    // مثال: تحديث أول سؤال في النموذج
    const items = form.getItems();
    if (items.length > 0) {
      const firstItem = items[0];
      // قم بتعديل السؤال حسب احتياجك
      // firstItem.setTitle('السؤال الجديد');
    }
    
    return createResponse('success', 'تم تحديث السؤال بنجاح');
  } catch(error) {
    return createResponse('error', 'فشل تحديث السؤال: ' + error.toString());
  }
}

/**
 * تحديث السؤال وفتح النموذج
 */
function update_and_open() {
  try {
    // تحديث السؤال
    updateFormAndSection();
    
    // حذف الردود السابقة
    deleteAllResponses();
    
    // فتح النموذج
    const form = FormApp.openById(FORM_ID);
    form.setAcceptingResponses(true);
    
    return createResponse('success', 'تم التحديث والفتح بنجاح');
  } catch(error) {
    return createResponse('error', 'فشل التحديث والفتح: ' + error.toString());
  }
}

/**
 * حذف جميع الردود
 */
function deleteAllResponses() {
  try {
    const form = FormApp.openById(FORM_ID);
    form.deleteAllResponses();
    
    // حذف من Sheet أيضاً
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.deleteRows(2, lastRow - 1);
    }
    
    return createResponse('success', 'تم حذف جميع الردود بنجاح');
  } catch(error) {
    return createResponse('error', 'فشل حذف الردود: ' + error.toString());
  }
}

/**
 * إنشاء نسخة احتياطية وحذف الردود
 */
function backupAndClearResponses() {
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID);
    const sourceSheet = sheet.getSheets()[0];
    
    // إنشاء نسخة احتياطية
    const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd_HH-mm-ss');
    const backupSheet = sourceSheet.copyTo(sheet);
    backupSheet.setName('Backup_' + timestamp);
    
    // حذف الردود
    deleteAllResponses();
    
    return createResponse('success', 'تم إنشاء النسخة الاحتياطية وحذف الردود');
  } catch(error) {
    return createResponse('error', 'فشل النسخ الاحتياطي: ' + error.toString());
  }
}

/**
 * إرسال الإجابات الصحيحة لآخر سؤال
 */
function sendCorrectAnswersForLastQuestion() {
  try {
    // هنا يمكنك إضافة منطق إرسال النتائج
    // مثلاً: إرسال بريد إلكتروني أو رسالة واتساب
    
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
    const data = sheet.getDataRange().getValues();
    
    // معالجة البيانات وإرسال النتائج
    let correctCount = 0;
    for (let i = 1; i < data.length; i++) {
      // افترض أن العمود الثالث يحتوي على الإجابة
      if (data[i][2] === 'الإجابة الصحيحة') {
        correctCount++;
      }
    }
    
    return createResponse('success', `تم إرسال نتائج السؤال (${correctCount} إجابة صحيحة)`);
  } catch(error) {
    return createResponse('error', 'فشل إرسال النتائج: ' + error.toString());
  }
}

/**
 * إرسال الإجابات الصحيحة لآخر 3 أسئلة
 */
function sendCorrectAnswersForLastThreeQuestions() {
  try {
    // منطق مشابه لـ sendCorrectAnswersForLastQuestion
    // لكن يشمل آخر 3 أسئلة
    
    return createResponse('success', 'تم إرسال نتائج آخر 3 أسئلة بنجاح');
  } catch(error) {
    return createResponse('error', 'فشل إرسال النتائج: ' + error.toString());
  }
}

// ====== دوال إضافية ======

/**
 * اختبار الاتصال
 */
function doGet(e) {
  return createResponse('success', 'Google Apps Script is working!');
}

/**
 * الحصول على إحصائيات النموذج
 */
function getFormStatistics() {
  try {
    const form = FormApp.openById(FORM_ID);
    const responses = form.getResponses();
    
    return {
      total: responses.length,
      isAcceptingResponses: form.isAcceptingResponses()
    };
  } catch(error) {
    Logger.log('Error getting stats: ' + error.toString());
    return null;
  }
}
