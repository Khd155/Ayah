from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt
import httpx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# JWT Configuration
SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "your-secret-key-change-this-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440  # 24 hours

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    password_hash: str
    role: str  # super_admin, admin, viewer
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    last_login: Optional[datetime] = None

class UserCreate(BaseModel):
    username: str
    password: str
    role: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    role: str
    created_at: datetime
    last_login: Optional[datetime]

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class AppConfig(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: "config_v1")
    web_app_url: str = ""
    form_id: str = ""
    sheet_id: str = ""
    admin_password: str = "123456"
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ActivityLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    action: str
    user: str
    status: str  # success, error
    message: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class GoogleScriptAction(BaseModel):
    action: str

class StatisticsResponse(BaseModel):
    total_responses: int
    today_responses: int
    correct_answers: int
    last_update: datetime

# Helper functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"username": username}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return User(**user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

async def log_activity(action: str, user: str, status: str, message: str):
    log = ActivityLog(action=action, user=user, status=status, message=message)
    doc = log.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.activity_logs.insert_one(doc)

# Initialize default super admin
@app.on_event("startup")
async def startup_event():
    # Create default super admin if not exists
    existing_admin = await db.users.find_one({"username": "admin"}, {"_id": 0})
    if not existing_admin:
        admin_user = User(
            username="admin",
            password_hash=hash_password("123456"),
            role="super_admin"
        )
        doc = admin_user.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        if doc['last_login']:
            doc['last_login'] = doc['last_login'].isoformat()
        await db.users.insert_one(doc)
        logger.info("Default super admin created: admin/123456")
    
    # Create default config if not exists
    existing_config = await db.app_config.find_one({"id": "config_v1"}, {"_id": 0})
    if not existing_config:
        config = AppConfig()
        doc = config.model_dump()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.app_config.insert_one(doc)

# Auth routes
@api_router.post("/auth/login", response_model=Token)
async def login(user_login: UserLogin):
    user = await db.users.find_one({"username": user_login.username}, {"_id": 0})
    if not user or not verify_password(user_login.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="اسم المستخدم أو كلمة المرور غير صحيحة")
    
    # Update last login
    await db.users.update_one(
        {"username": user_login.username},
        {"$set": {"last_login": datetime.now(timezone.utc).isoformat()}}
    )
    
    access_token = create_access_token(data={"sub": user_login.username, "role": user['role']})
    
    user_obj = User(**user)
    user_response = UserResponse(
        id=user_obj.id,
        username=user_obj.username,
        role=user_obj.role,
        created_at=user_obj.created_at,
        last_login=user_obj.last_login
    )
    
    await log_activity("login", user_login.username, "success", "تسجيل دخول ناجح")
    
    return Token(access_token=access_token, token_type="bearer", user=user_response)

# User management routes
@api_router.get("/users", response_model=List[UserResponse])
async def get_users(current_user: User = Depends(get_current_user)):
    if current_user.role not in ["super_admin", "admin"]:
        raise HTTPException(status_code=403, detail="غير مصرح")
    
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)
    for user in users:
        if isinstance(user.get('created_at'), str):
            user['created_at'] = datetime.fromisoformat(user['created_at'])
        if user.get('last_login') and isinstance(user['last_login'], str):
            user['last_login'] = datetime.fromisoformat(user['last_login'])
    
    return [UserResponse(**user) for user in users]

@api_router.post("/users", response_model=UserResponse)
async def create_user(user_create: UserCreate, current_user: User = Depends(get_current_user)):
    if current_user.role != "super_admin":
        raise HTTPException(status_code=403, detail="فقط Super Admin يمكنه إضافة مستخدمين")
    
    existing = await db.users.find_one({"username": user_create.username}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="اسم المستخدم موجود بالفعل")
    
    new_user = User(
        username=user_create.username,
        password_hash=hash_password(user_create.password),
        role=user_create.role
    )
    
    doc = new_user.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    if doc['last_login']:
        doc['last_login'] = doc['last_login'].isoformat()
    
    await db.users.insert_one(doc)
    await log_activity("create_user", current_user.username, "success", f"تم إنشاء مستخدم جديد: {user_create.username}")
    
    return UserResponse(
        id=new_user.id,
        username=new_user.username,
        role=new_user.role,
        created_at=new_user.created_at,
        last_login=new_user.last_login
    )

@api_router.delete("/users/{user_id}")
async def delete_user(user_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role != "super_admin":
        raise HTTPException(status_code=403, detail="فقط Super Admin يمكنه حذف مستخدمين")
    
    user_to_delete = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user_to_delete:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")
    
    if user_to_delete['username'] == "admin":
        raise HTTPException(status_code=400, detail="لا يمكن حذف المستخدم الأساسي")
    
    await db.users.delete_one({"id": user_id})
    await log_activity("delete_user", current_user.username, "success", f"تم حذف المستخدم: {user_to_delete['username']}")
    
    return {"message": "تم حذف المستخدم بنجاح"}

# Google Script proxy routes
@api_router.post("/script/execute")
async def execute_script_action(action: GoogleScriptAction, current_user: User = Depends(get_current_user)):
    # Check permissions
    if action.action in ["delete", "backup"] and current_user.role == "viewer":
        raise HTTPException(status_code=403, detail="غير مصرح بهذا الإجراء")
    
    # Get config
    config = await db.app_config.find_one({"id": "config_v1"}, {"_id": 0})
    if not config or not config.get('web_app_url'):
        raise HTTPException(status_code=400, detail="لم يتم تكوين Web App URL")
    
    action_map = {
        "openForm": "فتح النموذج",
        "closeForm": "إغلاق النموذج",
        "update": "تحديث السؤال",
        "update_open": "تحديث وفتح",
        "delete": "حذف الردود",
        "backup": "نسخة احتياطية",
        "results1": "إرسال نتائج السؤال",
        "results3": "إرسال نتائج 3 أسئلة"
    }
    
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                config['web_app_url'],
                json={"action": action.action}
            )
            
            if response.status_code == 200:
                await log_activity(
                    action.action,
                    current_user.username,
                    "success",
                    f"تم تنفيذ: {action_map.get(action.action, action.action)}"
                )
                return {"status": "success", "message": f"تم {action_map.get(action.action, action.action)} بنجاح"}
            else:
                await log_activity(
                    action.action,
                    current_user.username,
                    "error",
                    f"فشل: {action_map.get(action.action, action.action)}"
                )
                return {"status": "error", "message": "فشل الاتصال بـ Google Apps Script"}
    except Exception as e:
        await log_activity(
            action.action,
            current_user.username,
            "error",
            f"خطأ: {str(e)}"
        )
        raise HTTPException(status_code=500, detail=f"خطأ في الاتصال: {str(e)}")

# Activity logs
@api_router.get("/logs", response_model=List[ActivityLog])
async def get_logs(current_user: User = Depends(get_current_user)):
    logs = await db.activity_logs.find({}, {"_id": 0}).sort("timestamp", -1).limit(100).to_list(100)
    
    for log in logs:
        if isinstance(log.get('timestamp'), str):
            log['timestamp'] = datetime.fromisoformat(log['timestamp'])
    
    return [ActivityLog(**log) for log in logs]

# Config routes
@api_router.get("/config", response_model=AppConfig)
async def get_config(current_user: User = Depends(get_current_user)):
    config = await db.app_config.find_one({"id": "config_v1"}, {"_id": 0})
    if not config:
        config = AppConfig().model_dump()
    
    if isinstance(config.get('updated_at'), str):
        config['updated_at'] = datetime.fromisoformat(config['updated_at'])
    
    return AppConfig(**config)

@api_router.put("/config", response_model=AppConfig)
async def update_config(config_update: AppConfig, current_user: User = Depends(get_current_user)):
    if current_user.role != "super_admin":
        raise HTTPException(status_code=403, detail="فقط Super Admin يمكنه تعديل الإعدادات")
    
    config_update.updated_at = datetime.now(timezone.utc)
    doc = config_update.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.app_config.update_one(
        {"id": "config_v1"},
        {"$set": doc},
        upsert=True
    )
    
    await log_activity("update_config", current_user.username, "success", "تم تحديث الإعدادات")
    
    return config_update

# Statistics (Mock data for now)
@api_router.get("/statistics", response_model=StatisticsResponse)
async def get_statistics(current_user: User = Depends(get_current_user)):
    # This would integrate with Google Sheets API in production
    return StatisticsResponse(
        total_responses=150,
        today_responses=25,
        correct_answers=120,
        last_update=datetime.now(timezone.utc)
    )

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
