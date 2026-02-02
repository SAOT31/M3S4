let products = [];
let editId = null;

const productForm = document.getElementById('productForm');
const productNameInput = document.getElementById('productName');
const productPriceInput = document.getElementById('productPrice');
const productDescriptionInput = document.getElementById('productDescription');
const submitBtn = productForm.querySelector('button[type="submit"]');
const productsList = document.getElementById('productsList');
const syncButton = document.getElementById('syncButton');

const API_URL = 'http://localhost:3000/products';

// Handle product creation and updates
productForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = productNameInput.value.trim();
    const price = parseFloat(productPriceInput.value);
    const description = productDescriptionInput.value.trim();

    if (!name || !description || isNaN(price) || price < 0) {
        console.error('Invalid input data');
        return;
    }

    const productData = {
        name,
        price,
        description,
        createdAt: new Date().toISOString()
    };

    if (editId) {
        // Update existing record
        await updateProduct(editId, productData);
        editId = null;
        submitBtn.textContent = 'Add Product';
        submitBtn.className = 'btn btn-primary btn-lg w-100';
    } else {
        // Create new record
        productData.id = Date.now().toString();
        await createProduct(productData);
    }

    productForm.reset();
    await syncWithAPI();
});

// Create list item and inject into DOM
function renderProduct(product) {
    const li = document.createElement('li');
    li.className = 'list-group-item d-flex justify-content-between align-items-center';
    li.innerHTML = `
        <div>
            <h5 class="mb-1">${product.name}</h5>
            <p class="mb-1">$${parseFloat(product.price).toFixed(2)}</p>
            <small class="text-muted">${product.description}</small>
        </div>
        <div>
            <button class="btn btn-sm btn-outline-warning edit-btn me-2" data-id="${product.id}">Edit</button>
            <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${product.id}">Delete</button>
        </div>
    `;
    productsList.appendChild(li);
}

// Global click handler for actions
productsList.addEventListener('click', async (e) => {
    const productId = e.target.getAttribute('data-id');
    if (!productId) return;

    if (e.target.classList.contains('delete-btn')) {
        if (confirm('Delete this product?')) {
            await deleteProduct(productId);
            await syncWithAPI();
        }
    }
    
    if (e.target.classList.contains('edit-btn')) {
        const product = products.find(p => p.id == productId);
        if (product) {
            productNameInput.value = product.name;
            productPriceInput.value = product.price;
            productDescriptionInput.value = product.description;
            
            editId = productId;
            submitBtn.textContent = 'Update Product';
            submitBtn.className = 'btn btn-warning btn-lg w-100';
            window.scrollTo(0, 0);
        }
    }
});

// Fetch all products from server
async function syncWithAPI() {
    try {
        const res = await fetch(API_URL);
        products = await res.json();
        productsList.innerHTML = '';
        products.forEach(p => renderProduct(p));
        saveToLocalStorage();
        console.log('GET: Success');
    } catch (err) {
        console.error('GET: Error', err);
    }
}

// API POST
async function createProduct(product) {
    try {
        await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        console.log('POST: Success');
    } catch (err) {
        console.error('POST: Error', err);
    }
}

// API PUT
async function updateProduct(id, productData) {
    try {
        await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });
        console.log('PUT: Success');
    } catch (err) {
        console.error('PUT: Error', err);
    }
}

// API DELETE
async function deleteProduct(id) {
    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        console.log('DELETE: Success');
    } catch (err) {
        console.error('DELETE: Error', err);
    }
}

// Sync with browser storage
function saveToLocalStorage() {
    localStorage.setItem('products', JSON.stringify(products));
}

// Initial data load
function loadFromLocalStorage() {
    const saved = localStorage.getItem('products');
    if (saved) {
        products = JSON.parse(saved);
        products.forEach(p => renderProduct(p));
    }
}

syncButton.addEventListener('click', syncWithAPI);
loadFromLocalStorage();