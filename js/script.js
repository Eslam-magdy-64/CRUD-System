"use strict";

const element = id => document.getElementById(id);
const form = element("product-form");
const fields = Object.fromEntries(
    ["title", "category", "price", "taxis", "ads", "discount", "count"].map(id => [id, element(id)])
);
const storageKey = "product-crud-v1";
let products = [];
let editingId = null;

try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(saved)) products = saved;
} catch {
    element("form-error").textContent = "Saved products could not be loaded.";
}

function saveProducts() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(products));
        return true;
    } catch {
        element("form-error").textContent = "Browser storage is unavailable. Changes will last until the page closes.";
        return false;
    }
}

function readValues() {
    const values = {
        title: fields.title.value.trim(),
        category: fields.category.value.trim()
    };
    for (const key of ["price", "taxis", "ads", "discount", "count"]) {
        values[key] = Number(fields[key].value);
    }
    values.total = Math.round((values.price + values.taxis + values.ads - values.discount) * 100) / 100;
    return values;
}

function updateTotal() {
    element("span").textContent = fields.price.value === "" ? "—" : readValues().total.toFixed(2);
}

function resetForm() {
    editingId = null;
    form.reset();
    element("form-heading").textContent = "Add a product";
    element("create").textContent = "Add product";
    element("cancel").hidden = true;
    element("form-error").textContent = "";
    updateTotal();
}

function editProduct(id) {
    const product = products.find(item => item.id === id);
    if (!product) return;
    editingId = id;
    for (const key of Object.keys(fields)) fields[key].value = product[key];
    element("form-heading").textContent = "Edit product";
    element("create").textContent = "Save changes";
    element("cancel").hidden = false;
    element("form-error").textContent = "";
    updateTotal();
    fields.title.focus();
}

function deleteProduct(id) {
    const product = products.find(item => item.id === id);
    if (!product || !window.confirm(`Delete "${product.title}"?`)) return;
    products = products.filter(item => item.id !== id);
    if (editingId === id) resetForm();
    saveProducts();
    showProducts();
}

function showProducts() {
    const query = element("search").value.trim().toLowerCase();
    const field = element("search-field").value;
    const visible = products.filter(product => String(product[field]).toLowerCase().includes(query));
    const body = element("tbody");
    body.replaceChildren();
    for (const product of visible) {
        const row = document.createElement("tr");
        for (const key of ["id", "title", "price", "taxis", "ads", "discount", "total", "count", "category"]) {
            const cell = document.createElement("td");
            cell.textContent = ["price", "taxis", "ads", "discount", "total"].includes(key)
                ? Number(product[key]).toFixed(2) : product[key];
            row.append(cell);
        }
        const actions = document.createElement("td");
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "secondary";
        edit.textContent = "Edit";
        edit.addEventListener("click", () => editProduct(product.id));
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "delete";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => deleteProduct(product.id));
        actions.append(edit, " ", remove);
        row.append(actions);
        body.append(row);
    }
    element("product-count").textContent = `${visible.length} of ${products.length} products`;
    element("empty").hidden = visible.length > 0;
    element("empty").textContent = query ? "No matching products." : "No products yet. Add your first product above.";
}

form.addEventListener("input", updateTotal);
form.addEventListener("submit", event => {
    event.preventDefault();
    const values = readValues();
    if (!values.title || !values.category || values.total < 0) {
        element("form-error").textContent = "Enter a title and category, and ensure the total is not negative.";
        return;
    }
    if (editingId === null) {
        const id = Math.max(0, ...products.map(product => Number(product.id))) + 1;
        products.push({ id, ...values });
    } else {
        products = products.map(product => product.id === editingId ? { id: editingId, ...values } : product);
    }
    resetForm();
    saveProducts();
    element("search").value = "";
    showProducts();
});
element("cancel").addEventListener("click", resetForm);
element("search").addEventListener("input", showProducts);
element("search-field").addEventListener("change", showProducts);
showProducts();
