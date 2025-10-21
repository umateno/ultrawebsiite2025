from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import uvicorn

# Создаем экземпляр FastAPI
app = FastAPI(title="My Website Backend", version="1.0.0")

# Настраиваем CORS для работы с фронтендом
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # В продакшене нужно указать конкретные домены
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Модели данных (структуры данных)
class Item(BaseModel):
    id: int
    name: str
    description: str
    color: str

class ItemCreate(BaseModel):
    name: str
    description: str
    color: str

# База данных в памяти (в реальном проекте это была бы настоящая БД)
items_db = [
    {"id": 1, "name": "Item 1", "description": "Первый элемент", "color": "#4A90E2"},
    {"id": 2, "name": "Item 2", "description": "Второй элемент", "color": "#E24A4A"},
    {"id": 3, "name": "Item 3", "description": "Третий элемент", "color": "#4AE24A"},
]

# Эндпоинты API

@app.get("/")
async def root():
    """Главная страница API"""
    return {"message": "Добро пожаловать в мой API!", "version": "1.0.0"}

@app.get("/api/items", response_model=List[Item])
async def get_items():
    """Получить все элементы"""
    return items_db

@app.get("/api/items/{item_id}", response_model=Item)
async def get_item(item_id: int):
    """Получить конкретный элемент по ID"""
    for item in items_db:
        if item["id"] == item_id:
            return item
    raise HTTPException(status_code=404, detail="Элемент не найден")

@app.post("/api/items", response_model=Item)
async def create_item(item: ItemCreate):
    """Создать новый элемент"""
    new_id = max([item["id"] for item in items_db]) + 1
    new_item = {"id": new_id, **item.dict()}
    items_db.append(new_item)
    return new_item

@app.put("/api/items/{item_id}", response_model=Item)
async def update_item(item_id: int, item: ItemCreate):
    """Обновить существующий элемент"""
    for i, existing_item in enumerate(items_db):
        if existing_item["id"] == item_id:
            items_db[i] = {"id": item_id, **item.dict()}
            return items_db[i]
    raise HTTPException(status_code=404, detail="Элемент не найден")

@app.delete("/api/items/{item_id}")
async def delete_item(item_id: int):
    """Удалить элемент"""
    for i, item in enumerate(items_db):
        if item["id"] == item_id:
            deleted_item = items_db.pop(i)
            return {"message": f"Элемент {deleted_item['name']} удален"}
    raise HTTPException(status_code=404, detail="Элемент не найден")

@app.get("/api/health")
async def health_check():
    """Проверка здоровья API"""
    return {"status": "healthy", "items_count": len(items_db)}

# Запуск сервера
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
