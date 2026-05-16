from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import uuid
import logging
import secrets
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response, Query
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr

# ---------- MongoDB ----------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

# ---------- App ----------
app = FastAPI(title="Nandi Agro API")
api_router = APIRouter(prefix="/api")

JWT_ALGORITHM = "HS256"


# ---------- Models ----------
class RegisterIn(BaseModel):
    name: str
    email: EmailStr
    phone: str
    password: str


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class ForgotIn(BaseModel):
    email: EmailStr


class ResetIn(BaseModel):
    token: str
    new_password: str


class AddressIn(BaseModel):
    full_name: str
    phone: str
    line1: str
    line2: Optional[str] = ""
    city: str
    state: str
    pincode: str


class CartItemIn(BaseModel):
    product_id: str
    quantity: int = 1


class CheckoutIn(BaseModel):
    address: AddressIn
    payment_method: str  # "cod" | "upi" | "card"
    items: List[CartItemIn]


class ReviewIn(BaseModel):
    rating: int
    comment: str


class ChatIn(BaseModel):
    session_id: Optional[str] = None
    message: str


# ---------- Auth helpers ----------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def jwt_secret() -> str:
    return os.environ["JWT_SECRET"]


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=60 * 24),
        "type": "access",
    }
    return jwt.encode(payload, jwt_secret(), algorithm=JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=30),
        "type": "refresh",
    }
    return jwt.encode(payload, jwt_secret(), algorithm=JWT_ALGORITHM)


def set_auth_cookies(response: Response, access: str, refresh: str):
    response.set_cookie("access_token", access, httponly=True, secure=False, samesite="lax", max_age=60 * 60 * 24, path="/")
    response.set_cookie("refresh_token", refresh, httponly=True, secure=False, samesite="lax", max_age=60 * 60 * 24 * 30, path="/")


def public_user(u: dict) -> dict:
    return {
        "id": u["id"],
        "name": u.get("name", ""),
        "email": u["email"],
        "phone": u.get("phone", ""),
        "role": u.get("role", "user"),
    }


async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user


# ---------- Auth Routes ----------
@api_router.post("/auth/register")
async def register(body: RegisterIn, response: Response):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = str(uuid.uuid4())
    doc = {
        "id": user_id,
        "name": body.name,
        "email": email,
        "phone": body.phone,
        "password_hash": hash_password(body.password),
        "role": "user",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(doc)
    access = create_access_token(user_id, email)
    refresh = create_refresh_token(user_id)
    set_auth_cookies(response, access, refresh)
    return public_user(doc)


@api_router.post("/auth/login")
async def login(body: LoginIn, response: Response):
    email = body.email.lower()
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    access = create_access_token(user["id"], email)
    refresh = create_refresh_token(user["id"])
    set_auth_cookies(response, access, refresh)
    return public_user(user)


@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"ok": True}


@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return public_user(user)


@api_router.post("/auth/forgot-password")
async def forgot_password(body: ForgotIn):
    user = await db.users.find_one({"email": body.email.lower()})
    if user:
        token = secrets.token_urlsafe(32)
        await db.password_reset_tokens.insert_one({
            "token": token,
            "user_id": user["id"],
            "expires_at": datetime.now(timezone.utc) + timedelta(hours=1),
            "used": False,
        })
        logger.info(f"Password reset link (demo): /reset-password?token={token}")
    return {"ok": True, "message": "If that email exists, a reset link has been sent."}


@api_router.post("/auth/reset-password")
async def reset_password(body: ResetIn):
    entry = await db.password_reset_tokens.find_one({"token": body.token, "used": False})
    if not entry:
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    exp = entry["expires_at"]
    if isinstance(exp, str):
        exp = datetime.fromisoformat(exp)
    if exp < datetime.now(timezone.utc).replace(tzinfo=exp.tzinfo if exp.tzinfo else timezone.utc):
        raise HTTPException(status_code=400, detail="Token expired")
    await db.users.update_one({"id": entry["user_id"]}, {"$set": {"password_hash": hash_password(body.new_password)}})
    await db.password_reset_tokens.update_one({"token": body.token}, {"$set": {"used": True}})
    return {"ok": True}


# ---------- Products ----------
@api_router.get("/products")
async def list_products(
    q: Optional[str] = None,
    category: Optional[str] = None,
    brand: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    in_stock: Optional[bool] = None,
    sort: Optional[str] = "newest",
    page: int = 1,
    page_size: int = 12,
):
    query = {}
    if q:
        query["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
            {"brand": {"$regex": q, "$options": "i"}},
        ]
    if category and category != "all":
        query["category"] = category
    if brand:
        query["brand"] = brand
    if min_price is not None or max_price is not None:
        pq = {}
        if min_price is not None:
            pq["$gte"] = min_price
        if max_price is not None:
            pq["$lte"] = max_price
        query["price"] = pq
    if in_stock is True:
        query["stock"] = {"$gt": 0}

    sort_spec = [("created_at", -1)]
    if sort == "price_asc":
        sort_spec = [("price", 1)]
    elif sort == "price_desc":
        sort_spec = [("price", -1)]
    elif sort == "rating":
        sort_spec = [("rating", -1)]

    total = await db.products.count_documents(query)
    cursor = db.products.find(query, {"_id": 0}).sort(sort_spec).skip((page - 1) * page_size).limit(page_size)
    items = await cursor.to_list(length=page_size)
    return {"items": items, "total": total, "page": page, "page_size": page_size}


@api_router.get("/products/featured")
async def featured_products():
    items = await db.products.find({"featured": True}, {"_id": 0}).limit(8).to_list(length=8)
    return items


@api_router.get("/products/{product_id}")
async def get_product(product_id: str):
    p = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    reviews = await db.reviews.find({"product_id": product_id}, {"_id": 0}).sort("created_at", -1).to_list(length=50)
    p["reviews"] = reviews
    related = await db.products.find(
        {"category": p["category"], "id": {"$ne": product_id}}, {"_id": 0}
    ).limit(4).to_list(length=4)
    p["related"] = related
    return p


@api_router.get("/categories")
async def get_categories():
    return await db.categories.find({}, {"_id": 0}).to_list(length=50)


@api_router.get("/offers")
async def get_offers():
    return await db.offers.find({}, {"_id": 0}).to_list(length=20)


@api_router.post("/products/{product_id}/reviews")
async def add_review(product_id: str, body: ReviewIn, user: dict = Depends(get_current_user)):
    p = await db.products.find_one({"id": product_id})
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    review = {
        "id": str(uuid.uuid4()),
        "product_id": product_id,
        "user_id": user["id"],
        "user_name": user.get("name", "Anonymous"),
        "rating": max(1, min(5, body.rating)),
        "comment": body.comment,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.reviews.insert_one(review)
    # recompute average rating
    pipeline = [
        {"$match": {"product_id": product_id}},
        {"$group": {"_id": "$product_id", "avg": {"$avg": "$rating"}, "n": {"$sum": 1}}},
    ]
    agg = await db.reviews.aggregate(pipeline).to_list(length=1)
    if agg:
        await db.products.update_one(
            {"id": product_id},
            {"$set": {"rating": round(agg[0]["avg"], 1), "rating_count": agg[0]["n"]}},
        )
    review.pop("_id", None)
    return review


# ---------- Wishlist ----------
@api_router.get("/wishlist")
async def get_wishlist(user: dict = Depends(get_current_user)):
    w = await db.wishlists.find_one({"user_id": user["id"]}, {"_id": 0})
    return w["product_ids"] if w else []


@api_router.post("/wishlist/{product_id}")
async def toggle_wishlist(product_id: str, user: dict = Depends(get_current_user)):
    w = await db.wishlists.find_one({"user_id": user["id"]})
    ids = (w or {}).get("product_ids", [])
    if product_id in ids:
        ids.remove(product_id)
    else:
        ids.append(product_id)
    await db.wishlists.update_one(
        {"user_id": user["id"]}, {"$set": {"user_id": user["id"], "product_ids": ids}}, upsert=True
    )
    return ids


# ---------- Orders ----------
@api_router.post("/orders")
async def create_order(body: CheckoutIn, user: dict = Depends(get_current_user)):
    if not body.items:
        raise HTTPException(status_code=400, detail="Cart is empty")
    items_full = []
    subtotal = 0.0
    for ci in body.items:
        p = await db.products.find_one({"id": ci.product_id}, {"_id": 0})
        if not p:
            raise HTTPException(status_code=400, detail=f"Product {ci.product_id} not found")
        line = {
            "product_id": p["id"],
            "name": p["name"],
            "price": p["price"],
            "image": p.get("images", [None])[0],
            "quantity": ci.quantity,
        }
        items_full.append(line)
        subtotal += p["price"] * ci.quantity
    tax = round(subtotal * 0.05, 2)
    shipping = 0 if subtotal > 999 else 49
    total = round(subtotal + tax + shipping, 2)
    order = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "items": items_full,
        "address": body.address.model_dump(),
        "payment_method": body.payment_method,
        "payment_status": "paid" if body.payment_method != "cod" else "pending",
        "status": "confirmed",
        "subtotal": round(subtotal, 2),
        "tax": tax,
        "shipping": shipping,
        "total": total,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.orders.insert_one(order)
    order.pop("_id", None)
    return order


@api_router.get("/orders")
async def list_my_orders(user: dict = Depends(get_current_user)):
    return await db.orders.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(length=50)


# ---------- Chatbot ----------
@api_router.post("/chatbot")
async def chatbot(body: ChatIn):
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LLM library unavailable: {e}")

    session_id = body.session_id or str(uuid.uuid4())
    system_message = (
        "You are KrishiBot, the friendly AI assistant for Nandi Agro — an agriculture e-commerce store. "
        "You give concise, practical advice on fertilizers, crops, soil health, pesticides, seeds, and gardening tools. "
        "Keep answers under 120 words, use bullet points where helpful, and recommend product categories like Organic Fertilizers, "
        "Chemical Fertilizers, Bio Fertilizers, Pesticides, Seeds, and Gardening Tools when relevant."
    )
    try:
        chat = LlmChat(
            api_key=os.environ["EMERGENT_LLM_KEY"],
            session_id=session_id,
            system_message=system_message,
        ).with_model("openai", "gpt-5.2")
        reply = await chat.send_message(UserMessage(text=body.message))
    except Exception as e:
        logger.exception("Chatbot error")
        raise HTTPException(status_code=500, detail=f"Chatbot failed: {e}")

    await db.chat_messages.insert_one({
        "session_id": session_id,
        "user_message": body.message,
        "bot_reply": reply,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return {"session_id": session_id, "reply": reply}


# ---------- Seed Data ----------
async def seed_admin():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@nandiagro.com").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "name": "Admin",
            "email": admin_email,
            "phone": "+910000000000",
            "password_hash": hash_password(admin_password),
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}}
        )

    # Seed test user
    test_email = "farmer@nandiagro.com"
    if not await db.users.find_one({"email": test_email}):
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "name": "Farmer Demo",
            "email": test_email,
            "phone": "+919876543210",
            "password_hash": hash_password("farmer123"),
            "role": "user",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })


CATEGORIES = [
    {"slug": "organic-fertilizers", "name": "Organic Fertilizers", "description": "Natural soil enrichers"},
    {"slug": "chemical-fertilizers", "name": "Chemical Fertilizers", "description": "High-yield nutrient blends"},
    {"slug": "bio-fertilizers", "name": "Bio Fertilizers", "description": "Microbial growth boosters"},
    {"slug": "pesticides", "name": "Pesticides", "description": "Protect your crops"},
    {"slug": "seeds", "name": "Seeds", "description": "Hybrid & heirloom seeds"},
    {"slug": "gardening-tools", "name": "Gardening Tools", "description": "Quality tools for every farm"},
]

IMG_HERO = "https://images.unsplash.com/photo-1495107334309-fcf20504a5ab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTZ8MHwxfHNlYXJjaHwxfHxsdXNoJTIwZ3JlZW4lMjBmYXJtJTIwY3JvcCUyMGxhbmRzY2FwZSUyMHN1bnxlbnwwfHx8fDE3Nzg3NjcyNDN8MA&ixlib=rb-4.1.0&q=85"
IMG_ORGANIC = "https://images.unsplash.com/photo-1763844599737-be3850c60cea?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwZmFybWluZyUyMHNvaWwlMjBoYW5kc3xlbnwwfHx8fDE3Nzg3NjcyNDR8MA&ixlib=rb-4.1.0&q=85"
IMG_TOOLS = "https://images.unsplash.com/photo-1526381805515-3fec2d69e7cc?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwzfHxhZ3JpY3VsdHVyZSUyMGdhcmRlbmluZyUyMHRvb2xzJTIwY3JvcHN8ZW58MHx8fHwxNzc4NzY3MjQ0fDA&ixlib=rb-4.1.0&q=85"
IMG_SEEDS = "https://images.unsplash.com/photo-1600841784377-45b805f54d34?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MTJ8MHwxfHNlYXJjaHwyfHxzZWVkcyUyMGZhcm1pbmclMjBpc29sYXRlZHxlbnwwfHx8fDE3Nzg3NjcyNjl8MA&ixlib=rb-4.1.0&q=85"
IMG_FARM = "https://images.unsplash.com/photo-1529923123842-3310dfdc0b10?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTZ8MHwxfHNlYXJjaHwyfHxsdXNoJTIwZ3JlZW4lMjBmYXJtJTIwY3JvcCUyMGxhbmRzY2FwZSUyMHN1bnxlbnwwfHx8fDE3Nzg3NjcyNDN8MA&ixlib=rb-4.1.0&q=85"

PRODUCTS = [
    {
        "name": "Urea Fertilizer 50kg",
        "brand": "IFFCO",
        "category": "chemical-fertilizers",
        "price": 549.0, "mrp": 699.0, "stock": 120, "rating": 4.5, "rating_count": 86, "featured": True,
        "description": "High-grade nitrogen-rich urea fertilizer suitable for all crops. Boosts vegetative growth and chlorophyll formation.",
        "ingredients": "46% Nitrogen", "usage": "Apply 50–100 kg/acre in 2–3 splits during the crop cycle.",
        "benefits": ["Promotes lush green foliage", "High nitrogen content", "Cost effective"],
        "images": [IMG_FARM, IMG_ORGANIC],
    },
    {
        "name": "DAP Fertilizer 50kg",
        "brand": "Coromandel",
        "category": "chemical-fertilizers",
        "price": 1299.0, "mrp": 1499.0, "stock": 80, "rating": 4.6, "rating_count": 64, "featured": True,
        "description": "Di-Ammonium Phosphate — the most preferred phosphatic fertilizer for root development and grain formation.",
        "ingredients": "18% Nitrogen, 46% Phosphorus", "usage": "Apply at sowing time, 50 kg per acre.",
        "benefits": ["Strong root system", "Better grain filling", "Improves crop yield"],
        "images": [IMG_FARM, IMG_HERO],
    },
    {
        "name": "NPK 19-19-19 Water Soluble",
        "brand": "Yara",
        "category": "chemical-fertilizers",
        "price": 899.0, "mrp": 1099.0, "stock": 60, "rating": 4.7, "rating_count": 102, "featured": True,
        "description": "Fully water-soluble balanced fertilizer ideal for drip irrigation and foliar spray across all crop stages.",
        "ingredients": "19% N, 19% P, 19% K", "usage": "2–3 g/L water for foliar spray. 5 kg/acre via drip.",
        "benefits": ["Balanced nutrition", "Quick uptake", "Drip & foliar compatible"],
        "images": [IMG_ORGANIC, IMG_FARM],
    },
    {
        "name": "Vermicompost Organic 25kg",
        "brand": "Nandi Naturals",
        "category": "organic-fertilizers",
        "price": 399.0, "mrp": 499.0, "stock": 200, "rating": 4.8, "rating_count": 154, "featured": True,
        "description": "Premium earthworm compost — restores soil structure, microbial life, and water retention naturally.",
        "ingredients": "100% Earthworm castings", "usage": "Mix 1–2 kg per square meter into top soil.",
        "benefits": ["Improves soil texture", "Slow-release nutrients", "Eco-friendly"],
        "images": [IMG_ORGANIC, IMG_HERO],
    },
    {
        "name": "Neem Cake Organic Manure 10kg",
        "brand": "Nandi Naturals",
        "category": "organic-fertilizers",
        "price": 349.0, "mrp": 449.0, "stock": 150, "rating": 4.6, "rating_count": 72, "featured": True,
        "description": "Natural pest repellent & soil enricher made from cold-pressed neem seed cake.",
        "ingredients": "Neem seed cake, Azadirachtin", "usage": "Apply 50–100 kg/acre, 15 days before sowing.",
        "benefits": ["Repels soil pests", "Slow-release nitrogen", "Improves soil fertility"],
        "images": [IMG_ORGANIC, IMG_FARM],
    },
    {
        "name": "Micronutrient Mix Grade-II",
        "brand": "Aries",
        "category": "bio-fertilizers",
        "price": 599.0, "mrp": 749.0, "stock": 90, "rating": 4.4, "rating_count": 41,
        "description": "Chelated blend of Zn, Fe, Mn, Cu, B, Mo. Corrects micronutrient deficiencies in soil.",
        "ingredients": "Zn, Fe, Mn, Cu, B, Mo", "usage": "Spray 2–3 g/L water at vegetative and flowering stage.",
        "benefits": ["Corrects deficiencies", "Higher quality produce", "Better flowering"],
        "images": [IMG_FARM, IMG_ORGANIC],
    },
    {
        "name": "Azotobacter Bio Fertilizer 1L",
        "brand": "BioGrow",
        "category": "bio-fertilizers",
        "price": 249.0, "mrp": 299.0, "stock": 110, "rating": 4.3, "rating_count": 28,
        "description": "Live nitrogen-fixing bacterial culture. Improves yield in non-leguminous crops.",
        "ingredients": "Azotobacter chroococcum 10^8 CFU/ml", "usage": "Mix 500 ml in 200 L water per acre.",
        "benefits": ["Atmospheric N fixation", "Reduces urea need", "Eco-friendly"],
        "images": [IMG_ORGANIC, IMG_FARM],
    },
    {
        "name": "Hybrid Tomato Seeds 10g",
        "brand": "SeedCo",
        "category": "seeds",
        "price": 199.0, "mrp": 249.0, "stock": 300, "rating": 4.5, "rating_count": 119,
        "description": "High-yielding F1 hybrid tomato — disease resistant, suitable for open field & polyhouse.",
        "ingredients": "F1 Hybrid Seeds", "usage": "Sow in nursery, transplant after 25 days.",
        "benefits": ["Disease resistant", "High yield", "Long shelf life"],
        "images": [IMG_SEEDS, IMG_ORGANIC],
    },
    {
        "name": "Organic Chilli Seeds 5g",
        "brand": "SeedCo",
        "category": "seeds",
        "price": 149.0, "mrp": 199.0, "stock": 250, "rating": 4.4, "rating_count": 84,
        "description": "Heirloom green chilli seeds — pungent, high yield, suitable for kitchen gardens.",
        "ingredients": "Organic chilli seeds", "usage": "Sow 0.5 cm deep, water lightly daily.",
        "benefits": ["Heirloom variety", "Organic", "Compact plants"],
        "images": [IMG_SEEDS, IMG_FARM],
    },
    {
        "name": "Imidacloprid 17.8% SL 250ml",
        "brand": "Bayer",
        "category": "pesticides",
        "price": 489.0, "mrp": 599.0, "stock": 70, "rating": 4.2, "rating_count": 33,
        "description": "Systemic insecticide for sucking pests in cotton, rice, vegetables.",
        "ingredients": "Imidacloprid 17.8% SL", "usage": "100–125 ml/acre in 200 L water.",
        "benefits": ["Effective on sucking pests", "Long residual action"],
        "images": [IMG_FARM, IMG_HERO],
    },
    {
        "name": "Neem Oil 1L (Natural Pesticide)",
        "brand": "Nandi Naturals",
        "category": "pesticides",
        "price": 359.0, "mrp": 459.0, "stock": 140, "rating": 4.7, "rating_count": 96, "featured": True,
        "description": "Cold-pressed neem oil — broad-spectrum natural insecticide & fungicide.",
        "ingredients": "Azadirachtin 3000 ppm", "usage": "5 ml/L water + 1 ml emulsifier. Spray fortnightly.",
        "benefits": ["100% organic", "Safe for pollinators", "Multi-purpose"],
        "images": [IMG_ORGANIC, IMG_FARM],
    },
    {
        "name": "Heavy Duty Garden Spade",
        "brand": "FarmPro",
        "category": "gardening-tools",
        "price": 549.0, "mrp": 799.0, "stock": 50, "rating": 4.5, "rating_count": 47,
        "description": "Forged steel spade with hardwood handle — built for daily field work.",
        "ingredients": "Steel head, Hardwood handle", "usage": "General digging, tilling, transplanting.",
        "benefits": ["Forged steel", "Ergonomic grip", "Rust resistant"],
        "images": [IMG_TOOLS, IMG_HERO],
    },
    {
        "name": "Pruning Shears Bypass",
        "brand": "FarmPro",
        "category": "gardening-tools",
        "price": 299.0, "mrp": 399.0, "stock": 95, "rating": 4.6, "rating_count": 61,
        "description": "Razor-sharp bypass pruners for clean cuts on stems up to 20mm.",
        "ingredients": "Carbon steel blade", "usage": "Pruning ornamentals, vegetables, vines.",
        "benefits": ["Clean cuts", "Soft grip", "Lockable safety"],
        "images": [IMG_TOOLS, IMG_ORGANIC],
    },
    {
        "name": "Knapsack Sprayer 16L",
        "brand": "Aspee",
        "category": "gardening-tools",
        "price": 1899.0, "mrp": 2499.0, "stock": 35, "rating": 4.4, "rating_count": 22,
        "description": "Manual pressure sprayer with brass nozzle — ideal for pesticides & foliar feeding.",
        "ingredients": "HDPE tank, Brass nozzle", "usage": "Fill, pump pressure, spray uniformly.",
        "benefits": ["Durable build", "Comfortable straps", "Adjustable nozzle"],
        "images": [IMG_TOOLS, IMG_FARM],
    },
]

OFFERS = [
    {"id": "o1", "title": "Monsoon Mega Sale", "description": "Up to 25% off on all fertilizers", "badge": "Limited Time", "discount": "25% OFF", "image": IMG_HERO, "category": "chemical-fertilizers"},
    {"id": "o2", "title": "Organic Bundle Deal", "description": "Buy Vermicompost + Neem Cake — save ₹150", "badge": "Bundle", "discount": "₹150 OFF", "image": IMG_ORGANIC, "category": "organic-fertilizers"},
    {"id": "o3", "title": "Free Seeds with Every Order", "description": "Order above ₹1499 and get free hybrid seeds", "badge": "Seasonal", "discount": "FREE GIFT", "image": IMG_SEEDS, "category": "seeds"},
]


async def seed_catalog():
    if await db.categories.count_documents({}) == 0:
        await db.categories.insert_many([{**c} for c in CATEGORIES])
    if await db.products.count_documents({}) == 0:
        docs = []
        for p in PRODUCTS:
            docs.append({
                "id": str(uuid.uuid4()),
                "created_at": datetime.now(timezone.utc).isoformat(),
                "featured": p.get("featured", False),
                **p,
            })
        await db.products.insert_many(docs)
    if await db.offers.count_documents({}) == 0:
        await db.offers.insert_many([{**o} for o in OFFERS])


@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.products.create_index("id", unique=True)
    await db.products.create_index("category")
    await db.orders.create_index("user_id")
    await seed_admin()
    await seed_catalog()


@app.on_event("shutdown")
async def on_shutdown():
    client.close()


@api_router.get("/")
async def root():
    return {"name": "Nandi Agro API", "status": "ok"}


app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)
