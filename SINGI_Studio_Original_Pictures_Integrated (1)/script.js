/* SINGI Studio shopping cart */
(() => {
  const WHATSAPP_NUMBER = "27734962973";
  const STORAGE_KEY = "singiStudioCartV1";
  const drawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("cart-overlay");
  const itemsContainer = document.getElementById("cart-items");
  const countElement = document.getElementById("cart-count");
  const totalElement = document.getElementById("cart-total");
  const checkoutButton = document.getElementById("whatsapp-checkout");
  if (!drawer || !overlay || !itemsContainer) return;

  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch (_) { cart = []; }

  const money = value => "R" + Number(value).toFixed(0);
  const save = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (_) {}
  };

  // Turn every existing price-list row into a cart item.
  document.querySelectorAll(".price-card").forEach(card => {
    const category = card.querySelector("h3")?.textContent.trim() || "SINGI Studio service";
    card.querySelectorAll(".price-list li").forEach((li, index) => {
      if (li.querySelector(".add-to-cart")) return;
      const nameNode = li.querySelector("span");
      const priceNode = li.querySelector("strong");
      if (!nameNode || !priceNode) return;

      const itemName = nameNode.textContent.trim();
      const priceText = priceNode.textContent.trim();
      const numbers = priceText.match(/\d+/g);
      const price = numbers ? Number(numbers[0]) : 0;
      const isRange = /[-–]/.test(priceText);
      const id = (category + "-" + itemName + "-" + index).toLowerCase().replace(/[^a-z0-9]+/g, "-");

      nameNode.classList.add("item-name");
      const addButton = document.createElement("button");
      addButton.type = "button";
      addButton.className = "add-to-cart";
      addButton.textContent = "Add to cart";
      addButton.setAttribute("aria-label", "Add " + itemName + " to cart");
      addButton.addEventListener("click", () => {
        const existing = cart.find(item => item.id === id);
        if (existing) existing.quantity += 1;
        else cart.push({ id, category, name: itemName, price, priceText, isRange, quantity: 1 });
        save();
        render();
        addButton.textContent = "Added ✓";
        addButton.classList.add("added");
        window.setTimeout(() => {
          addButton.textContent = "Add to cart";
          addButton.classList.remove("added");
        }, 900);
      });
      li.appendChild(addButton);
    });
  });

  function openCart() {
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    overlay.hidden = false;
    document.body.classList.add("cart-open");
    document.querySelector(".cart-close")?.focus();
  }
  function closeCart() {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
    document.body.classList.remove("cart-open");
  }

  function render() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (countElement) countElement.textContent = count;
    if (totalElement) totalElement.textContent = money(total);
    checkoutButton.disabled = cart.length === 0;

    if (!cart.length) {
      itemsContainer.innerHTML = `
        <div class="cart-empty">
          <span class="empty-bag" aria-hidden="true">🛍</span>
          <h3>Your cart is waiting</h3>
          <p>Explore our services and add something you love.</p>
          <button class="button button-dark" type="button" data-close-cart>Continue shopping</button>
        </div>`;
      return;
    }

    itemsContainer.innerHTML = cart.map(item => `
      <article class="cart-line">
        <div>
          <div class="cart-line-title">${escapeHTML(item.name)}</div>
          <div class="cart-line-meta">${escapeHTML(item.category)}${item.isRange ? " · starting price" : ""}</div>
        </div>
        <div class="cart-line-price">${money(item.price * item.quantity)}</div>
        <div class="cart-line-actions">
          <div class="quantity-control" aria-label="Quantity controls">
            <button type="button" data-action="decrease" data-id="${escapeHTML(item.id)}" aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-action="increase" data-id="${escapeHTML(item.id)}" aria-label="Increase quantity">+</button>
          </div>
          <button class="remove-item" type="button" data-action="remove" data-id="${escapeHTML(item.id)}">Remove</button>
        </div>
      </article>`).join("");
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  itemsContainer.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const item = cart.find(entry => entry.id === button.dataset.id);
    if (!item) return;
    if (button.dataset.action === "increase") item.quantity += 1;
    if (button.dataset.action === "decrease") item.quantity -= 1;
    if (button.dataset.action === "remove" || item.quantity <= 0) {
      cart = cart.filter(entry => entry.id !== item.id);
    }
    save();
    render();
  });

  document.addEventListener("click", event => {
    if (event.target.closest(".cart-trigger, [data-open-cart]")) openCart();
    if (event.target.closest(".cart-close, [data-close-cart]")) closeCart();
  });
  overlay.addEventListener("click", closeCart);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && drawer.classList.contains("open")) closeCart();
  });

  checkoutButton.addEventListener("click", () => {
    if (!cart.length) return;
    const lines = cart.map(item =>
      `• ${item.name} (${item.category}) x${item.quantity} — ${money(item.price * item.quantity)}${item.isRange ? " (starting price; please confirm final design price)" : ""}`
    );
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const message = [
      "Hi SINGI Studio! I would like to place an order:",
      "",
      ...lines,
      "",
      `Estimated subtotal: ${money(total)}`,
      "",
      "Please confirm availability, final prices for design ranges, and any house-call fee. Thank you!"
    ].join("\n");
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  });

  // Mobile navigation
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }));
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  render();
})();
