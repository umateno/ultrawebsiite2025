// Конфигурация API
const API_BASE_URL = 'http://localhost:8000';

// Функция для загрузки данных с бэкенда
async function loadItems() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/items`);
        const items = await response.json();
        console.log('Загружены элементы:', items);
        updateItemsDisplay(items);
    } catch (error) {
        console.error('Ошибка загрузки данных:', error);
        showError('Не удалось загрузить данные с сервера');
    }
}

// Функция для обновления отображения элементов
function updateItemsDisplay(items) {
    const container = document.querySelector('.container');
    container.innerHTML = '';
    
    items.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'item';
        itemElement.style.backgroundColor = item.color;
        itemElement.textContent = item.name;
        itemElement.title = item.description;
        
        // Добавляем обработчик клика
        itemElement.addEventListener('click', () => {
            showItemDetails(item);
        });
        
        container.appendChild(itemElement);
    });
}

// Функция для показа деталей элемента
function showItemDetails(item) {
    const details = `
        <div class="modal-content">
            <h3>${item.name}</h3>
            <p>${item.description}</p>
            <p>ID: ${item.id}</p>
            <div class="modal-buttons">
                <button class="modal-button modal-button-edit" onclick="editItem(${item.id})">Редактировать</button>
                <button class="modal-button modal-button-delete" onclick="deleteItem(${item.id})">Удалить</button>
                <button class="modal-button modal-button-close" onclick="closeModal()">Закрыть</button>
            </div>
        </div>
    `;
    
    // Создаем модальное окно
    const modal = document.createElement('div');
    modal.id = 'itemModal';
    modal.className = 'modal-overlay';
    modal.innerHTML = details;
    document.body.appendChild(modal);
}

// Функция для создания нового элемента
async function createItem(itemData) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(itemData)
        });
        
        if (response.ok) {
            const newItem = await response.json();
            console.log('Создан новый элемент:', newItem);
            await loadItems(); // Перезагружаем список
            showSuccess('Элемент успешно создан!');
        } else {
            throw new Error('Ошибка создания элемента');
        }
    } catch (error) {
        console.error('Ошибка создания элемента:', error);
        showError('Не удалось создать элемент');
    }
}

// Функция для редактирования элемента
async function editItem(itemId) {
    const newName = prompt('Новое название:');
    const newDescription = prompt('Новое описание:');
    const newColor = prompt('Новый цвет (hex):', '#4A90E2');
    
    if (newName && newDescription) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/items/${itemId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: newName,
                    description: newDescription,
                    color: newColor
                })
            });
            
            if (response.ok) {
                await loadItems();
                showSuccess('Элемент успешно обновлен!');
            } else {
                throw new Error('Ошибка обновления элемента');
            }
        } catch (error) {
            console.error('Ошибка обновления элемента:', error);
            showError('Не удалось обновить элемент');
        }
    }
    closeModal();
}

// Функция для удаления элемента
async function deleteItem(itemId) {
    if (confirm('Вы уверены, что хотите удалить этот элемент?')) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/items/${itemId}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                await loadItems();
                showSuccess('Элемент успешно удален!');
            } else {
                throw new Error('Ошибка удаления элемента');
            }
        } catch (error) {
            console.error('Ошибка удаления элемента:', error);
            showError('Не удалось удалить элемент');
        }
    }
    closeModal();
}

// Функция для закрытия модального окна
function closeModal() {
    const modal = document.getElementById('itemModal');
    if (modal) {
        modal.remove();
    }
}

// Функция для показа успешных сообщений
function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'notification notification-success';
    successDiv.textContent = message;
    document.body.appendChild(successDiv);
    
    // Убираем сообщение через 3 секунды
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

// Функция для показа ошибок
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'notification notification-error';
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
    
    // Убираем сообщение через 5 секунд
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

// Функция для проверки здоровья API
async function checkAPIHealth() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/health`);
        const health = await response.json();
        console.log('Статус API:', health);
    } catch (error) {
        console.error('API недоступен:', error);
        showError('Бэкенд недоступен. Убедитесь, что сервер запущен на порту 8000');
    }
}

// Функция для обновления превью цвета
function updateColorPreview() {
    const colorInput = document.getElementById('itemColor');
    const colorPreview = document.getElementById('colorPreview');
    colorPreview.style.backgroundColor = colorInput.value;
}

// Функция для выбора предустановленного цвета
function selectPresetColor(color) {
    const colorInput = document.getElementById('itemColor');
    const colorPreview = document.getElementById('colorPreview');
    
    // Обновляем цветовой инпут
    colorInput.value = color;
    colorPreview.style.backgroundColor = color;
    
    // Убираем выделение с других опций
    document.querySelectorAll('.color-option').forEach(option => {
        option.classList.remove('selected');
    });
    
    // Выделяем выбранную опцию
    event.target.classList.add('selected');
}

// Настройка цветового селектора
function setupColorPicker() {
    const colorInput = document.getElementById('itemColor');
    const colorPreview = document.getElementById('colorPreview');
    const colorOptions = document.querySelectorAll('.color-option');
    
    // Обновляем превью при изменении цвета
    colorInput.addEventListener('input', updateColorPreview);
    
    // Обработчики для предустановленных цветов
    colorOptions.forEach(option => {
        option.addEventListener('click', function() {
            const color = this.getAttribute('data-color');
            selectPresetColor(color);
        });
    });
    
    // Инициализируем превью
    updateColorPreview();
}

// Обработчик формы создания элементов
function setupFormHandler() {
    document.getElementById('createForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const itemData = {
            name: document.getElementById('itemName').value,
            description: document.getElementById('itemDescription').value,
            color: document.getElementById('itemColor').value
        };
        
        await createItem(itemData);
        
        // Очищаем форму
        document.getElementById('createForm').reset();
        document.getElementById('itemColor').value = '#4A90E2';
        updateColorPreview();
        
        // Сбрасываем выделение предустановленных цветов
        document.querySelectorAll('.color-option').forEach(option => {
            option.classList.remove('selected');
        });
    });
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Страница загружена, подключаемся к бэкенду...');
    await checkAPIHealth();
    await loadItems();
    
    // Инициализация выбора цвета
    setupColorPicker();
    
    // Настройка обработчика формы
    setupFormHandler();
});
