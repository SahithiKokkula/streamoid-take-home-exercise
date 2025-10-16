const API_BASE_URL = 'http://localhost:8000';

let currentPage = 1;
let currentFilters = {};
let lastFailedRows = [];

const uploadForm = document.getElementById('uploadForm');
const csvFileInput = document.getElementById('csvFile');
const uploadResult = document.getElementById('uploadResult');
const searchForm = document.getElementById('searchForm');
const productsContainer = document.getElementById('productsContainer');
const paginationContainer = document.getElementById('paginationContainer');
const productStats = document.getElementById('productStats');
const loadAllProductsBtn = document.getElementById('loadAllProducts');
const clearFiltersBtn = document.getElementById('clearFilters');

uploadForm.addEventListener('submit', handleUpload);
searchForm.addEventListener('submit', handleSearch);
loadAllProductsBtn.addEventListener('click', () => loadProducts(1, {}));
clearFiltersBtn.addEventListener('click', clearFilters);

async function handleUpload(e) {
    e.preventDefault();
    
    const file = csvFileInput.files[0];
    if (!file) {
        showMessage('Please select a CSV file', 'error', true, false);
        return;
    }

    const formData = new FormData();
    formData.append('file', file);

    showMessage('Uploading and processing...', 'info', false, false);

    try {
        const response = await fetch(`${API_BASE_URL}/upload`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            let message = `Successfully stored ${data.stored} products!`;
            let hasErrors = false;
            
            if (data.failed && data.failed.length > 0) {
                hasErrors = true;
                lastFailedRows = data.failed;
                
                message += `\n\n${data.failed.length} products failed validation.\n`;
                message += '\nDetailed Errors:\n';
                message += '='.repeat(80) + '\n';
                
                data.failed.forEach(f => {
                    message += `\nRow ${f.row}:\n`;
                    message += `Data: ${JSON.stringify(f.data)}\n`;
                    message += `Errors: ${f.errors.map(e => e.message).join(', ')}\n`;
                    message += '-'.repeat(80) + '\n';
                });
            }

            if (data.duplicates && data.duplicates.length > 0) {
                message += `\n${data.duplicates.length} duplicate SKUs were skipped: ${data.duplicates.join(', ')}`;
            }

            showMessage(message, hasErrors ? 'warning' : 'success', true, hasErrors);
            loadProducts(1, {});
            uploadForm.reset();
        } else {
            showMessage(`Error: ${data.message || data.error}`, 'error', true, false);
        }
    } catch (error) {
        showMessage(`Upload failed: ${error.message}`, 'error', true, false);
    }
}

async function loadProducts(page = 1, filters = {}) {
    currentPage = page;
    currentFilters = filters;

    showLoading();

    try {
        const queryParams = new URLSearchParams({
            page: page,
            limit: 12,
            ...filters
        });

        const response = await fetch(`${API_BASE_URL}/products/search?${queryParams}`);
        const data = await response.json();

        if (response.ok) {
            displayProducts(data.products);
            displayPagination(data.pagination);
            updateStats(data.pagination);
        } else {
            showError('Failed to load products', true);
        }
    } catch (error) {
        showError(`Error: ${error.message}`, true);
    }
}

async function handleSearch(e) {
    e.preventDefault();

    const filters = {};
    
    const brand = document.getElementById('brandFilter').value.trim();
    const color = document.getElementById('colorFilter').value.trim();
    const minPrice = document.getElementById('minPriceFilter').value.trim();
    const maxPrice = document.getElementById('maxPriceFilter').value.trim();

    if (brand) filters.brand = brand;
    if (color) filters.color = color;
    if (minPrice) filters.minPrice = minPrice;
    if (maxPrice) filters.maxPrice = maxPrice;

    loadProducts(1, filters);
}

function displayProducts(products) {
    if (!products || products.length === 0) {
        productsContainer.innerHTML = '<p class="empty-state">No products found. Try uploading a CSV file or adjusting your filters.</p>';
        return;
    }

    const productsHTML = products.map(product => `
        <div class="product-card">
            <div class="product-header">
                <div class="product-sku">${escapeHtml(product.sku)}</div>
                <h3 class="product-name">${escapeHtml(product.name)}</h3>
                <div class="product-brand">${escapeHtml(product.brand)}</div>
            </div>
            
            <div class="product-details">
                ${product.color ? `
                    <div class="detail-item">
                        <span class="detail-label">Color</span>
                        <span class="detail-value">${escapeHtml(product.color)}</span>
                    </div>
                ` : ''}
                ${product.size ? `
                    <div class="detail-item">
                        <span class="detail-label">Size</span>
                        <span class="detail-value">${escapeHtml(product.size)}</span>
                    </div>
                ` : ''}
                <div class="detail-item">
                    <span class="detail-label">MRP</span>
                    <span class="detail-value mrp">₹${product.mrp}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Stock</span>
                    <span class="stock">${product.quantity} units</span>
                </div>
            </div>
            
            <div class="price-info">
                <div class="price">₹${product.price}</div>
                ${product.mrp > product.price ? `
                    <div style="color: var(--success-color); font-weight: 600;">
                        ${Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF
                    </div>
                ` : ''}
            </div>
        </div>
    `).join('');

    productsContainer.innerHTML = `<div class="products-grid">${productsHTML}</div>`;
}

function displayPagination(pagination) {
    if (!pagination || pagination.totalPages <= 1) {
        paginationContainer.innerHTML = '';
        return;
    }

    const { currentPage, totalPages, hasPrev, hasNext } = pagination;

    let paginationHTML = `
        <button class="page-btn" ${!hasPrev ? 'disabled' : ''} onclick="navigateToPage(${currentPage - 1})">
            Previous
        </button>
    `;

    const maxPagesToShow = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage < maxPagesToShow - 1) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    if (startPage > 1) {
        paginationHTML += `<button class="page-btn" onclick="navigateToPage(1)">1</button>`;
        if (startPage > 2) paginationHTML += `<span class="page-info">...</span>`;
    }

    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="navigateToPage(${i})">
                ${i}
            </button>
        `;
    }

    if (endPage < totalPages) {
        if (endPage < totalPages - 1) paginationHTML += `<span class="page-info">...</span>`;
        paginationHTML += `<button class="page-btn" onclick="navigateToPage(${totalPages})">${totalPages}</button>`;
    }

    paginationHTML += `
        <button class="page-btn" ${!hasNext ? 'disabled' : ''} onclick="navigateToPage(${currentPage + 1})">
            Next
        </button>
    `;

    paginationContainer.innerHTML = paginationHTML;
}

function navigateToPage(page) {
    loadProducts(page, currentFilters);
}

function updateStats(pagination, filters = {}) {
    if (!pagination) {
        productStats.innerHTML = '';
        return;
    }

    const filterText = Object.keys(currentFilters).length > 0 ? ' (filtered)' : '';
    productStats.innerHTML = `Showing ${pagination.totalProducts} product${pagination.totalProducts !== 1 ? 's' : ''}${filterText}`;
}

function clearFilters() {
    document.getElementById('brandFilter').value = '';
    document.getElementById('colorFilter').value = '';
    document.getElementById('minPriceFilter').value = '';
    document.getElementById('maxPriceFilter').value = '';
    loadProducts(1, {});
}

function showMessage(message, type = 'success', requireDismiss = true, showDownload = false) {
    uploadResult.className = `result-message ${type}`;
    uploadResult.style.whiteSpace = 'pre-wrap';
    uploadResult.style.fontFamily = 'monospace';
    uploadResult.style.fontSize = '0.9rem';
    uploadResult.style.maxHeight = '500px';
    uploadResult.style.overflowY = 'auto';
    
    let downloadButton = '';
    if (showDownload && lastFailedRows.length > 0) {
        downloadButton = '<button class="download-errors-btn" onclick="downloadErrorCSV()">Download Error Rows CSV</button>';
    }
    
    uploadResult.innerHTML = `
        <div style="padding-right: 2rem;">${message}</div>
        ${downloadButton}
        <button class="dismiss-btn" onclick="dismissMessage()">×</button>
    `;
    uploadResult.style.display = 'block';
}

function dismissMessage() {
    uploadResult.style.display = 'none';
}

function downloadErrorCSV() {
    if (lastFailedRows.length === 0) return;
    
    let csvContent = 'Row Number,Error Messages,Original Data\n';
    
    lastFailedRows.forEach(row => {
        const rowNum = row.row;
        const errors = row.errors.map(e => e.message).join('; ');
        const data = JSON.stringify(row.data).replace(/"/g, '""');
        csvContent += `${rowNum},"${errors}","${data}"\n`;
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `error-rows-${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function showLoading() {
    productsContainer.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <p style="margin-top: 1rem; color: var(--text-secondary);">Loading products...</p>
        </div>
    `;
    paginationContainer.innerHTML = '';
}

function showError(message, requireDismiss = false) {
    productsContainer.innerHTML = `
        <div class="error-state">
            <p>${message}</p>
            ${requireDismiss ? '<button class="dismiss-btn" onclick="clearError()">Dismiss</button>' : ''}
        </div>
    `;
}

function clearError() {
    loadProducts(1, currentFilters);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function checkAPIHealth() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (!response.ok) {
            showError('API is not responding. Please make sure the backend server is running on port 8000.', true);
        }
    } catch (error) {
        console.warn('API health check failed:', error);
    }
}

checkAPIHealth();
