const stages = [
    "ORDERED",
    "PRINTING",
    "CLEANING",
    "PRIMING",
    "PAINTING",
    "VARNISHING",
    "PACKING",
    "SHIPPED"
];

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const clearSearchButton = document.getElementById("clearSearchButton");


async function loadOrders() {
    const response = await fetch("/api/orders");
    const orders = await response.json();
    renderBoard(orders);
}

function renderBoard(orders) {
    kanbanBoard.innerHTML = "";

    stages.forEach(stage => {
        const column = document.createElement("section");
        column.className = "column";
        column.dataset.stage = stage;

        column.addEventListener("dragover", allowDrop);
        column.addEventListener("dragleave", removeDragHighlight);
        column.addEventListener("drop", dropCard);

        const title = document.createElement("h3");
        title.textContent = formatStageName(stage);
        column.appendChild(title);

        orders
            .filter(order => order.stage === stage)
            .forEach(order => column.appendChild(createOrderCard(order)));

        kanbanBoard.appendChild(column);
    });
}

function createOrderCard(order) {
    const card = document.createElement("article");
    card.className = `card ${getDeadlineClass(order.deadline)}`;
    card.draggable = true;
    card.dataset.id = order.id;

    card.addEventListener("dragstart", dragStart);

    card.innerHTML = `
        <div class="card-header">
            <h4>${order.productName}</h4>
            <button class="edit-btn" onclick="showEditForm(${order.id})">✎</button>
        </div>
        <p><strong>Customer:</strong> ${order.customerAlias}</p>
        <p><strong>Quantity:</strong> ${order.quantity}</p>
        <p><strong>Price:</strong> €${order.price}</p>
        <p><strong>Deadline:</strong> ${formatDate(order.deadline)}</p>
        <p class="notes"><strong>Notes:</strong> ${order.notes || "No notes"}</p>
        <button class="delete-btn" onclick="deleteOrder(${order.id})">Delete</button>
    `;

    return card;
}

async function showEditForm(id) {
    const response = await fetch(`/api/orders/${id}`);
    const order = await response.json();

    const card = document.querySelector(`.card[data-id="${id}"]`);

    card.draggable = false;

    card.innerHTML = `
    <form class="edit-form" onsubmit="updateOrder(event, ${id}, '${order.deadline}')">

        <div class="edit-field">
            <label>Customer</label>
            <input
                type="text"
                id="editCustomerAlias${id}"
                value="${order.customerAlias}"
            >
        </div>

        <div class="edit-field">
            <label>Product</label>
            <input
                type="text"
                id="editProductName${id}"
                value="${order.productName}"
            >
        </div>

        <div class="edit-field">
            <label>Quantity</label>
            <input
                type="number"
                id="editQuantity${id}"
                value="${order.quantity}"
                min="1"
            >
        </div>

        <div class="edit-field">
            <label>Price</label>
            <input
                type="number"
                id="editPrice${id}"
                value="${order.price}"
                step="0.01"
            >
        </div>

        <div class="edit-field">
            <label>Deadline</label>
            <input
                type="date"
                id="editDeadline${id}"
                value="${order.deadline || ""}"
            >
        </div>

        <div class="edit-field">
            <label>Stage</label>
            <select id="editStage${id}">
                ${stages.map(stage => `
                    <option
                        value="${stage}"
                        ${stage === order.stage ? "selected" : ""}
                    >
                        ${formatStageName(stage)}
                    </option>
                `).join("")}
            </select>
        </div>

        <div class="edit-field edit-field-full">
            <label>Notes</label>
            <textarea id="editNotes${id}">${order.notes || ""}</textarea>
        </div>

        <div class="edit-actions">
            <button type="submit">Save</button>
            <button type="button" onclick="loadOrders()">Cancel</button>
        </div>
    </form>
`;
}

async function updateOrder(event, id, originalDeadline) {
    event.preventDefault();

    const updatedOrder = {
        customerAlias: document.getElementById(`editCustomerAlias${id}`).value || "Customer Name",
        productName: document.getElementById(`editProductName${id}`).value || "New Order",
        quantity: Number(document.getElementById(`editQuantity${id}`).value) || 1,
        price: Number(document.getElementById(`editPrice${id}`).value) || 0,
        deadline: document.getElementById(`editDeadline${id}`).value || null,
        stage: document.getElementById(`editStage${id}`).value,
        notes: document.getElementById(`editNotes${id}`).value || "No notes yet"
    };

    await fetch(`/api/orders/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(updatedOrder)
    });

    loadOrders();
}

function dragStart(event) {
    event.dataTransfer.setData("orderId", event.target.dataset.id);
}

function allowDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.add("drag-over");
}

function removeDragHighlight(event) {
    event.currentTarget.classList.remove("drag-over");
}

async function dropCard(event) {
    event.preventDefault();

    const orderId = event.dataTransfer.getData("orderId");
    const newStage = event.currentTarget.dataset.stage;

    event.currentTarget.classList.remove("drag-over");

    await fetch(`/api/orders/${orderId}/stage?stage=${newStage}`, {
        method: "PATCH"
    });

    loadOrders();
}

async function deleteOrder(id) {
    await fetch(`/api/orders/${id}`, {
        method: "DELETE"
    });

    loadOrders();
}

function formatStageName(stage) {
    return stage
        .toLowerCase()
        .replace("_", " ")
        .replace(/\b\w/g, letter => letter.toUpperCase());
}

function formatDate(dateString) {
    if (!dateString || dateString === "null" || dateString === "undefined") {
        return "No deadline";
    }

    const date = new Date(dateString + "T00:00:00");

    if (isNaN(date.getTime())) {
        return "No deadline";
    }

    return date.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric"
    });
}
function getDeadlineClass(deadline) {
    if (!deadline) {
        return "";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadlineDate = new Date(deadline + "T00:00:00");

    if (isNaN(deadlineDate.getTime())) {
        return "";
    }

    const differenceInDays = Math.ceil(
        (deadlineDate - today) / (1000 * 60 * 60 * 24)
    );

    if (differenceInDays < 3) {
        return "deadline-red";
    }

    if (differenceInDays < 7) {
        return "deadline-yellow";
    }

    return "";

}
async function searchOrders(event) {
    if (event) {
        event.preventDefault();
    }

    const input = document.getElementById("searchInput");
    const query = input.value.trim();

    const url = query
        ? `/api/orders?query=${encodeURIComponent(query)}`
        : "/api/orders";

    console.log("Search URL:", url);

    const response = await fetch(url);

    if (!response.ok) {
        console.error("Search failed:", response.status);
        return false;
    }

    const orders = await response.json();

    console.log("Found orders:", orders);

    renderBoard(orders);

    return false;
}

async function clearSearch() {
    const input = document.getElementById("searchInput");
    input.value = "";

    const response = await fetch("/api/orders");
    const orders = await response.json();

    renderBoard(orders);
}

searchForm.addEventListener("submit", searchOrders);

clearSearchButton.addEventListener("click", clearSearch);
loadOrders();