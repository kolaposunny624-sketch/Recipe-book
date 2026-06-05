const STORAGE_KEY = "recipeBook.recipes";

const starterRecipes = [
  {
    id: 1,
    name: "Jollof Rice",
    category: "dinner",
    cuisine: "Nigerian",
    emoji: "🍚",
    ingredients: ["2 cups rice", "Tomato paste", "Onions", "Seasoning", "Chicken stock"],
    instructions: "Fry the tomato base, add stock, then cook the rice in the sauce until tender.",
    isFavorite: false
  },
  {
    id: 2,
    name: "Avocado Toast",
    category: "breakfast",
    cuisine: "International",
    emoji: "🥑",
    ingredients: ["2 slices bread", "1 ripe avocado", "Salt", "Pepper", "Lemon"],
    instructions: "Toast the bread, mash avocado with lemon, season, and spread generously.",
    isFavorite: false
  },
  {
    id: 3,
    name: "Chicken Pasta",
    category: "dinner",
    cuisine: "Italian",
    emoji: "🍝",
    ingredients: ["200g pasta", "Chicken breast", "Cream", "Garlic", "Parmesan"],
    instructions: "Cook pasta. Fry garlic and chicken, add cream, then toss everything together.",
    isFavorite: true
  },
  {
    id: 4,
    name: "Mango Smoothie",
    category: "snack",
    cuisine: "Tropical",
    emoji: "🥭",
    ingredients: ["2 mangoes", "1 cup milk", "Honey", "Ice cubes"],
    instructions: "Blend all ingredients until creamy and serve cold.",
    isFavorite: false
  },
  {
    id: 5,
    name: "Chocolate Cake",
    category: "dessert",
    cuisine: "American",
    emoji: "🎂",
    ingredients: ["Flour", "Cocoa", "Sugar", "Eggs", "Butter", "Milk", "Baking powder"],
    instructions: "Mix ingredients into a smooth batter and bake at 180C for 35 minutes.",
    isFavorite: false
  }
];

let recipes = loadRecipes();
let currentView = "all";

const elements = {
  hamburger: document.getElementById("hamburger"),
  nav: document.getElementById("nav"),
  favoritesLink: document.getElementById("favoritesLink"),
  searchInput: document.getElementById("searchInput"),
  categoryFilter: document.getElementById("categoryFilter"),
  recipeGrid: document.getElementById("recipeGrid"),
  recipeHeading: document.getElementById("recipeHeading"),
  recipeCount: document.getElementById("recipeCount"),
  addRecipeBtn: document.getElementById("addRecipeBtn"),
  addRecipeHero: document.getElementById("addRecipeHero"),
  modal: document.getElementById("recipeModal"),
  modalBackdrop: document.getElementById("modalBackdrop"),
  closeModal: document.getElementById("closeModal"),
  form: document.getElementById("recipeForm"),
  shoppingPanel: document.getElementById("shoppingPanel"),
  openShopping: document.getElementById("openShopping"),
  closeShopping: document.getElementById("closeShopping"),
  shoppingTitle: document.getElementById("shoppingTitle"),
  shoppingItems: document.getElementById("shoppingItems"),
  toast: document.getElementById("toast")
};

renderRecipes();

elements.hamburger.addEventListener("click", () => {
  const isOpen = elements.nav.classList.toggle("open");
  elements.hamburger.setAttribute("aria-expanded", String(isOpen));
});

elements.addRecipeBtn.addEventListener("click", openModal);
elements.addRecipeHero.addEventListener("click", openModal);
elements.closeModal.addEventListener("click", closeModal);
elements.modalBackdrop.addEventListener("click", closeModal);
elements.searchInput.addEventListener("input", () => {
  currentView = "all";
  renderRecipes();
});
elements.categoryFilter.addEventListener("change", renderRecipes);

elements.favoritesLink.addEventListener("click", () => {
  currentView = "favorites";
  renderRecipes();
  elements.nav.classList.remove("open");
});

elements.openShopping.addEventListener("click", () => openShoppingPanel());
elements.closeShopping.addEventListener("click", closeShoppingPanel);

elements.form.addEventListener("submit", (event) => {
  event.preventDefault();

  const ingredients = document
    .getElementById("recipeIngredients")
    .value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  const name = document.getElementById("recipeName").value.trim();

  if (!name || ingredients.length === 0) {
    showToast("Please enter a recipe name and at least one ingredient.");
    return;
  }

  recipes.unshift({
    id: Date.now(),
    name,
    category: document.getElementById("recipeCategory").value,
    cuisine: document.getElementById("recipeCuisine").value.trim() || "Homemade",
    emoji: document.getElementById("recipeEmoji").value.trim() || "🍲",
    ingredients,
    instructions: document.getElementById("recipeInstructions").value.trim() || "Cook until ready and enjoy.",
    isFavorite: false
  });

  saveRecipes();
  elements.form.reset();
  closeModal();
  currentView = "all";
  renderRecipes();
  showToast("Recipe added.");
});

elements.recipeGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "favorite") {
    recipes = recipes.map((recipe) =>
      recipe.id === id ? { ...recipe, isFavorite: !recipe.isFavorite } : recipe
    );
    saveRecipes();
    renderRecipes();
  }

  if (action === "delete") {
    recipes = recipes.filter((recipe) => recipe.id !== id);
    saveRecipes();
    renderRecipes();
    showToast("Recipe deleted.");
  }

  if (action === "shop") {
    const recipe = recipes.find((item) => item.id === id);
    if (recipe) openShoppingPanel(recipe);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
    closeShoppingPanel();
  }
});

function loadRecipes() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return starterRecipes;

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : starterRecipes;
  } catch {
    return starterRecipes;
  }
}

function saveRecipes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
}

function renderRecipes() {
  const filteredRecipes = getFilteredRecipes();

  elements.recipeHeading.textContent = currentView === "favorites" ? "Favorite Recipes" : "All Recipes";
  elements.recipeCount.textContent = `${filteredRecipes.length} recipe${filteredRecipes.length === 1 ? "" : "s"} shown`;

  if (filteredRecipes.length === 0) {
    elements.recipeGrid.innerHTML = `
      <div class="empty-state">
        <h3>No recipes found</h3>
        <p>Try another search, change the category, or add a new recipe.</p>
      </div>
    `;
    return;
  }

  elements.recipeGrid.innerHTML = filteredRecipes.map(createRecipeCard).join("");
}

function getFilteredRecipes() {
  const searchTerm = elements.searchInput.value.trim().toLowerCase();
  const selectedCategory = elements.categoryFilter.value;

  return recipes.filter((recipe) => {
    const haystack = [
      recipe.name,
      recipe.category,
      recipe.cuisine,
      recipe.instructions,
      recipe.ingredients.join(" ")
    ].join(" ").toLowerCase();

    const matchesSearch = haystack.includes(searchTerm);
    const matchesCategory = selectedCategory === "all" || recipe.category === selectedCategory;
    const matchesView = currentView === "all" || recipe.isFavorite;

    return matchesSearch && matchesCategory && matchesView;
  });
}

function createRecipeCard(recipe) {
  const ingredientsPreview = recipe.ingredients
    .slice(0, 3)
    .map((ingredient) => `<span>• ${escapeHtml(ingredient)}</span>`)
    .join("");

  return `
    <article class="recipe-card">
      <div class="card-top" aria-hidden="true">${escapeHtml(recipe.emoji)}</div>
      <div class="card-body">
        <div class="card-title-row">
          <h3>${escapeHtml(recipe.name)}</h3>
          <button class="favorite-btn ${recipe.isFavorite ? "active" : ""}" data-action="favorite" data-id="${recipe.id}" type="button" aria-label="Toggle favorite">
            ${recipe.isFavorite ? "❤" : "♡"}
          </button>
        </div>
        <div class="card-meta">
          <span class="badge">${escapeHtml(recipe.category)}</span>
          <span class="badge cuisine">${escapeHtml(recipe.cuisine)}</span>
        </div>
        <div class="ingredient-preview">${ingredientsPreview}</div>
        <p class="instructions">${escapeHtml(recipe.instructions)}</p>
        <div class="card-actions">
          <button class="btn-small shop" data-action="shop" data-id="${recipe.id}" type="button">Shop</button>
          <button class="btn-small delete" data-action="delete" data-id="${recipe.id}" type="button">Delete</button>
        </div>
      </div>
    </article>
  `;
}

function openModal() {
  elements.modal.hidden = false;
  elements.modalBackdrop.hidden = false;
  document.getElementById("recipeName").focus();
}

function closeModal() {
  elements.modal.hidden = true;
  elements.modalBackdrop.hidden = true;
}

function openShoppingPanel(recipe) {
  elements.shoppingPanel.classList.add("open");
  elements.shoppingPanel.setAttribute("aria-hidden", "false");

  if (!recipe) return;

  elements.shoppingTitle.textContent = recipe.name;
  elements.shoppingItems.innerHTML = `
    ${recipe.ingredients.map((ingredient) => `<div class="shopping-item">🛒 ${escapeHtml(ingredient)}</div>`).join("")}
    <p class="empty-text">${recipe.ingredients.length} item${recipe.ingredients.length === 1 ? "" : "s"} total</p>
  `;
}

function closeShoppingPanel() {
  elements.shoppingPanel.classList.remove("open");
  elements.shoppingPanel.setAttribute("aria-hidden", "true");
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => {
    elements.toast.classList.remove("show");
  }, 2200);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
