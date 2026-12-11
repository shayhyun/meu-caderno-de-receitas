// ==========================================
// MEU CADERNO DE RECEITAS
// SUPABASE + LOGIN + RECEITAS INDIVIDUAIS
// + COMPARTILHAMENTO + GALERIA PÚBLICA
// + PERFIL DE USUÁRIO
// ==========================================

const SUPABASE_URL = "https://yrmgdmrfisnloxexcjur.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ZYi2qf2Vo_bJcz66IvkbIQ_KD7wIlYp";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

let recipes = [];
let currentUser = null;
let selectedCategory = "Todas";
let selectedRating = 0;
let selectedPhoto = "";
let loadedUserId = null;
let sharedRecipeLoading = false;

// Elementos
const authScreen = document.getElementById("authScreen");
const appScreen = document.getElementById("appScreen");
const authMessage = document.getElementById("authMessage");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");

const recipesGrid = document.getElementById("recipesGrid");
const searchInput = document.getElementById("searchInput");
const categories = document.getElementById("categories");

// ==========================================
// FUNÇÕES AUXILIARES
// ==========================================

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function showAuthMessage(message, type = "") {
  authMessage.textContent = message;
  authMessage.className = `auth-message ${type}`;
}

function showLoginScreen() {
  authScreen.hidden = false;
  appScreen.hidden = true;
}

function showAppScreen() {
  authScreen.hidden = true;
  appScreen.hidden = false;

  document.getElementById("userEmail").textContent =
    currentUser?.email || "";
}

function getSharedRecipeId() {
  return new URLSearchParams(window.location.search).get("recipe");
}

function getPublicProfileId() {
  return new URLSearchParams(window.location.search).get("profile");
}

function createShareUrl(recipeId) {
  const url = new URL(window.location.href);
  url.search = "";
  url.searchParams.set("recipe", recipeId);
  url.hash = "";
  return url.toString();
}

// ==========================================
// LOGIN E CADASTRO
// ==========================================

loginTab.addEventListener("click", () => {
  loginTab.classList.add("active");
  signupTab.classList.remove("active");

  loginForm.hidden = false;
  signupForm.hidden = true;

  showAuthMessage("");
});

signupTab.addEventListener("click", () => {
  signupTab.classList.add("active");
  loginTab.classList.remove("active");

  signupForm.hidden = false;
  loginForm.hidden = true;

  showAuthMessage("");
});

// ==========================================
// CADASTRAR CONTA
// ==========================================

signupForm.addEventListener("submit", async event => {
  event.preventDefault();

  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value;
  const confirmation = document.getElementById("signupPasswordConfirm").value;

  if (password !== confirmation) {
    showAuthMessage("As senhas não são iguais.", "error");
    return;
  }

  if (password.length < 6) {
    showAuthMessage("A senha precisa ter pelo menos 6 caracteres.", "error");
    return;
  }

  const button = signupForm.querySelector("button[type='submit']");
  button.disabled = true;
  button.textContent = "Criando sua conta...";

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password
    });

    if (error) {
      showAuthMessage("Não foi possível criar a conta: " + error.message, "error");
      return;
    }

    if (data.session) {
      showAuthMessage("Conta criada! Entrando no seu caderno...", "success");
    } else {
      showAuthMessage(
        "Conta criada! Se o Supabase solicitar confirmação, confira seu e-mail.",
        "success"
      );
    }
  } catch (error) {
    showAuthMessage("Erro inesperado: " + error.message, "error");
  } finally {
    button.disabled = false;
    button.textContent = "Criar minha conta ❤️";
  }
});

// ==========================================
// ENTRAR NA CONTA
// ==========================================

loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  const button = loginForm.querySelector("button[type='submit']");

  button.disabled = true;
  button.textContent = "Entrando...";

  showAuthMessage("Verificando seus dados...", "");

  try {
    const { error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.error("Erro detalhado no login:", error);
      showAuthMessage("Erro ao entrar: " + error.message, "error");
      return;
    }

    showAuthMessage("Login realizado com sucesso! ❤️", "success");
  } catch (error) {
    console.error("Erro inesperado:", error);
    showAuthMessage("Erro de conexão: " + error.message, "error");
  } finally {
    button.disabled = false;
    button.textContent = "Entrar no meu caderno ❤️";
  }
});

// ==========================================
// SAIR DA CONTA
// ==========================================

document.getElementById("logoutButton").addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    alert("Não foi possível sair da conta: " + error.message);
  }
});

// ==========================================
// VERIFICAR USUÁRIO CONECTADO
// ==========================================

async function handleAuthSession(session) {
  const user = session?.user || null;

  if (!user) {
    currentUser = null;
    loadedUserId = null;
    recipes = [];
    userProfile = null;

    document.getElementById("profileButton")?.remove();

    if (getPublicProfileId()) {
      await loadPublicProfileFromUrl();
    } else if (getSharedRecipeId()) {
      await loadSharedRecipeFromUrl();
    } else {
      showLoginScreen();
    }

    return;
  }

  if (loadedUserId !== user.id) {
    currentUser = user;
    loadedUserId = user.id;

    showAppScreen();
    setupSharedRecipesUI();

    await loadRecipes();

    // INICIALIZAR PERFIL DO USUÁRIO
    await initializeProfile();

  } else {
    currentUser = user;

    // GARANTIR QUE O BOTÃO DO PERFIL EXISTA
    setupProfileUI();

    if (!userProfile) {
      await initializeProfile();
    }
  }

  if (getPublicProfileId()) {
    await loadPublicProfileFromUrl();
  } else if (getSharedRecipeId()) {
    await loadSharedRecipeFromUrl();
  }
}

supabaseClient.auth.onAuthStateChange((_event, session) => {
  setTimeout(() => {
    handleAuthSession(session);
  }, 0);
});

// ==========================================
// CARREGAR RECEITAS DO USUÁRIO
// ==========================================

async function loadRecipes() {
  recipesGrid.innerHTML = `
    <div class="empty-state">
      <span>⏳</span>
      <h3>Carregando suas receitas...</h3>
      <p>Um instante, estamos preparando seu caderno.</p>
    </div>
  `;

  const { data, error } = await supabaseClient
    .from("recipes")
    .select("*")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);

    recipesGrid.innerHTML = `
      <div class="empty-state">
        <span>⚠️</span>
        <h3>Não foi possível carregar as receitas.</h3>
        <p>${escapeHTML(error.message)}</p>
      </div>
    `;
    return;
  }

  recipes = (data || []).map(row => ({
    id: row.id,
    name: row.name,
    category: row.category || "Outros",
    time: row.time || "",
    yield: row.yield || "",
    ingredients: row.ingredients || "",
    preparation: row.preparation || "",
    rating: Number(row.rating || 0),
    comment: row.comment || "",
    date: row.recipe_date || "",
    again: row.again || "yes",
    photo: row.photo || "",
    favorite: Boolean(row.favorite),
    isPublic: Boolean(row.is_public),
    sharedFromId: row.shared_from_id || null
  }));

  await importOldRecipesIfNeeded();
  renderRecipes();
}

// ==========================================
// IMPORTAR RECEITAS ANTIGAS DO NAVEGADOR
// ==========================================

async function importOldRecipesIfNeeded() {
  const migrationKey = "myRecipesMigratedToSupabase";

  if (localStorage.getItem(migrationKey) === "true") return;

  const oldRecipes = JSON.parse(
    localStorage.getItem("myRecipes") || "[]"
  );

  if (!Array.isArray(oldRecipes) || oldRecipes.length === 0) {
    localStorage.setItem(migrationKey, "true");
    return;
  }

  if (recipes.length > 0) {
    localStorage.setItem(migrationKey, "true");
    return;
  }

  const shouldImport = confirm(
    `Encontramos ${oldRecipes.length} receita(s) antigas neste navegador.\n\nDeseja importar essas receitas para a conta ${currentUser.email}?`
  );

  if (!shouldImport) return;

  const rows = oldRecipes.map(recipe => ({
    user_id: currentUser.id,
    name: recipe.name || "Receita sem nome",
    category: recipe.category || "Outros",
    time: recipe.time || "",
    yield: recipe.yield || "",
    ingredients: recipe.ingredients || "",
    preparation: recipe.preparation || "",
    rating: Number(recipe.rating || 0),
    comment: recipe.comment || "",
    recipe_date: recipe.date || null,
    again: recipe.again || "yes",
    photo: recipe.photo || null,
    favorite: Boolean(recipe.favorite)
  }));

  const { error } = await supabaseClient
    .from("recipes")
    .insert(rows);

  if (error) {
    console.error(error);
    alert("Não foi possível importar as receitas: " + error.message);
    return;
  }

  localStorage.setItem(migrationKey, "true");

  alert("Suas receitas antigas foram importadas com sucesso! ❤️");
}

// ==========================================
// SALVAR NOVA RECEITA
// ==========================================

async function saveRecipeToDatabase(recipe) {
  const row = {
    user_id: currentUser.id,
    name: recipe.name,
    category: recipe.category,
    time: recipe.time,
    yield: recipe.yield,
    ingredients: recipe.ingredients,
    preparation: recipe.preparation,
    rating: recipe.rating,
    comment: recipe.comment,
    recipe_date: recipe.date || null,
    again: recipe.again,
    photo: recipe.photo || null,
    favorite: recipe.favorite
  };

  const { data, error } = await supabaseClient
    .from("recipes")
    .insert(row)
    .select()
    .single();

  if (error) {
    console.error(error);
    alert("Erro ao salvar a receita: " + error.message);
    return false;
  }

  recipes.unshift({
    id: data.id,
    name: data.name,
    category: data.category,
    time: data.time || "",
    yield: data.yield || "",
    ingredients: data.ingredients,
    preparation: data.preparation,
    rating: Number(data.rating || 0),
    comment: data.comment || "",
    date: data.recipe_date || "",
    again: data.again || "yes",
    photo: data.photo || "",
    favorite: Boolean(data.favorite),
    isPublic: Boolean(data.is_public),
    sharedFromId: data.shared_from_id || null
  });

  return true;
}

// ==========================================
// CRIAR FORMULÁRIO
// ==========================================

function openRecipeModal() {
  selectedRating = 0;
  selectedPhoto = "";

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.id = "recipeModal";

  overlay.innerHTML = `
    <div class="modal">

      <div class="modal-header">
        <h2>Nova receita 🍰</h2>
        <button class="close-modal" type="button">×</button>
      </div>

      <form id="recipeForm">

        <div class="form-group">
          <label>Foto da receita</label>
          <label class="photo-upload">
            <span>📷</span>
            Clique para escolher uma foto
            <input type="file" id="recipePhoto" accept="image/*">
          </label>
          <img id="photoPreview" class="photo-preview">
        </div>

        <div class="form-group">
          <label for="recipeName">Nome da receita *</label>
          <input type="text" id="recipeName" placeholder="Ex.: Bolo de cenoura" required>
        </div>

        <div class="form-group">
          <label for="recipeCategory">Categoria *</label>
          <select id="recipeCategory" required>
            <option value="">Selecione uma categoria</option>
            <option value="Bolos">🍰 Bolos</option>
            <option value="Sobremesas">🍮 Sobremesas</option>
            <option value="Massas">🍝 Massas</option>
            <option value="Carnes">🍗 Carnes</option>
            <option value="Saladas">🥗 Saladas</option>
            <option value="Outros">🍽️ Outros</option>
          </select>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="recipeTime">Tempo de preparo</label>
            <input type="text" id="recipeTime" placeholder="Ex.: 40 minutos">
          </div>
          <div class="form-group">
            <label for="recipeYield">Rendimento</label>
            <input type="text" id="recipeYield" placeholder="Ex.: 8 porções">
          </div>
        </div>

        <div class="form-group">
          <label for="recipeIngredients">Ingredientes *</label>
          <textarea id="recipeIngredients" placeholder="Digite um ingrediente por linha..." required></textarea>
        </div>

        <div class="form-group">
          <label for="recipePreparation">Modo de preparo *</label>
          <textarea id="recipePreparation" placeholder="Descreva o passo a passo..." required></textarea>
        </div>

        <div class="form-group">
          <label>Minha avaliação</label>
          <div class="rating-picker" id="ratingPicker">
            ${[1, 2, 3, 4, 5].map(number => `
              <button type="button" data-rating="${number}" aria-label="${number} estrelas">★</button>
            `).join("")}
          </div>
        </div>

        <div class="form-group">
          <label for="recipeComment">O que achei da receita?</label>
          <textarea id="recipeComment" placeholder="Conte como ficou, o que mudaria..."></textarea>
        </div>

        <div class="form-group">
          <label for="recipeDate">Data em que preparei</label>
          <input type="date" id="recipeDate" value="${new Date().toLocaleDateString("en-CA")}">
        </div>

        <div class="form-group">
          <label for="recipeAgain">Faria novamente?</label>
          <select id="recipeAgain">
            <option value="yes">❤️ Sim!</option>
            <option value="maybe">🤔 Talvez</option>
            <option value="no">Não</option>
          </select>
        </div>

        <button type="submit" class="save-recipe">Salvar receita ❤️</button>

      </form>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector(".close-modal").addEventListener(
    "click", closeRecipeModal
  );

  overlay.addEventListener("click", event => {
    if (event.target === overlay) closeRecipeModal();
  });

  document.getElementById("recipePhoto")
    .addEventListener("change", handlePhoto);

  document.querySelectorAll("#ratingPicker button")
    .forEach(button => {
      button.addEventListener("click", () => {
        selectedRating = Number(button.dataset.rating);
        updateRatingStars();
      });
    });

  document.getElementById("recipeForm")
    .addEventListener("submit", handleRecipeSubmit);
}

// ==========================================
// FECHAR FORMULÁRIO
// ==========================================

function closeRecipeModal() {
  document.getElementById("recipeModal")?.remove();
}

// ==========================================
// FOTO DA RECEITA
// ==========================================

function handlePhoto(event) {
  const file = event.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Escolha um arquivo de imagem.");
    event.target.value = "";
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    alert("A foto deve ter no máximo 2 MB.");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    selectedPhoto = reader.result;

    const preview = document.getElementById("photoPreview");
    preview.src = selectedPhoto;
    preview.style.display = "block";
  };

  reader.readAsDataURL(file);
}

// ==========================================
// ESTRELAS
// ==========================================

function updateRatingStars() {
  document.querySelectorAll("#ratingPicker button")
    .forEach(button => {
      const number = Number(button.dataset.rating);

      button.classList.toggle(
        "selected",
        number <= selectedRating
      );
    });
}

// ==========================================
// CADASTRAR RECEITA
// ==========================================

async function handleRecipeSubmit(event) {
  event.preventDefault();

  if (!currentUser) {
    alert("Entre na sua conta antes de salvar uma receita.");
    return;
  }

  const button = document.querySelector("#recipeForm .save-recipe");
  button.disabled = true;
  button.textContent = "Salvando...";

  const recipe = {
    name: document.getElementById("recipeName").value.trim(),
    category: document.getElementById("recipeCategory").value,
    time: document.getElementById("recipeTime").value.trim(),
    yield: document.getElementById("recipeYield").value.trim(),
    ingredients: document.getElementById("recipeIngredients").value.trim(),
    preparation: document.getElementById("recipePreparation").value.trim(),
    rating: selectedRating,
    comment: document.getElementById("recipeComment").value.trim(),
    date: document.getElementById("recipeDate").value,
    again: document.getElementById("recipeAgain").value,
    photo: selectedPhoto,
    favorite: false
  };

  const success = await saveRecipeToDatabase(recipe);

  if (!success) {
    button.disabled = false;
    button.textContent = "Salvar receita ❤️";
    return;
  }

  renderRecipes();
  closeRecipeModal();

  alert("Receita adicionada com sucesso! ❤️");
}

// ==========================================
// MOSTRAR RECEITAS DO MEU CADERNO
// ==========================================

function renderRecipes() {
  const search = searchInput.value.toLowerCase().trim();

  const filteredRecipes = recipes.filter(recipe => {
    const matchesCategory =
      selectedCategory === "Todas" ||
      recipe.category === selectedCategory;

    const matchesSearch =
      recipe.name.toLowerCase().includes(search) ||
      recipe.ingredients.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  if (filteredRecipes.length === 0) {
    recipesGrid.innerHTML = `
      <div class="empty-state">
        <span>📔</span>
        <h3>Seu caderno está esperando!</h3>
        <p>
          ${recipes.length === 0
            ? "Adicione sua primeira receita e comece sua coleção."
            : "Nenhuma receita encontrada nesta busca ou categoria."}
        </p>
      </div>
    `;
  } else {
    recipesGrid.innerHTML = filteredRecipes.map(recipe => `
      <article class="recipe-card">

        ${recipe.photo
          ? `<img class="recipe-photo" src="${escapeHTML(recipe.photo)}" alt="${escapeHTML(recipe.name)}">`
          : `<div class="recipe-photo" style="display:flex;align-items:center;justify-content:center;font-size:55px">🍽️</div>`
        }

        <div class="recipe-card-content">
          <span class="recipe-category">${escapeHTML(recipe.category)}</span>
          <h3>${escapeHTML(recipe.name)}</h3>

          <div class="recipe-rating">
            ${"★".repeat(recipe.rating)}
            ${"☆".repeat(5 - recipe.rating)}
          </div>

          <p class="recipe-info">
            ⏱️ ${escapeHTML(recipe.time || "Tempo não informado")}
            ${recipe.yield ? ` · 🍽️ ${escapeHTML(recipe.yield)}` : ""}
          </p>

          ${recipe.comment
            ? `<p class="recipe-comment">"${escapeHTML(recipe.comment)}"</p>`
            : ""}

          <div class="recipe-actions">

            <button class="favorite-button"
              data-action="favorite"
              data-id="${escapeHTML(recipe.id)}"
              aria-label="Favoritar receita">
              ${recipe.favorite ? "❤️" : "♡"}
            </button>

            <button data-action="details"
              data-id="${escapeHTML(recipe.id)}">
              Ver receita
            </button>

            <button data-action="share"
              data-id="${escapeHTML(recipe.id)}">
              ${recipe.isPublic ? "🔗 Copiar link" : "↗ Compartilhar"}
            </button>

            ${recipe.isPublic ? `
              <button data-action="unshare"
                data-id="${escapeHTML(recipe.id)}">
                Tornar privada
              </button>
            ` : ""}

            <button class="delete-button"
              data-action="delete"
              data-id="${escapeHTML(recipe.id)}">
              Excluir
            </button>

          </div>
        </div>
      </article>
    `).join("");
  }

  updateStatistics();
}

// ==========================================
// ESTATÍSTICAS
// ==========================================

function updateStatistics() {
  document.getElementById("totalRecipes").textContent = recipes.length;

  document.getElementById("totalFavorites").textContent =
    recipes.filter(recipe => recipe.favorite).length;

  const ratedRecipes = recipes.filter(recipe => recipe.rating > 0);

  const average = ratedRecipes.length
    ? ratedRecipes.reduce((sum, recipe) => sum + recipe.rating, 0) / ratedRecipes.length
    : 0;

  document.getElementById("averageRating").textContent =
    average ? average.toFixed(1) : "—";
}

// ==========================================
// COMPARTILHAR RECEITA
// ==========================================

async function enableRecipeSharing(recipe) {
  const { error } = await supabaseClient
    .from("recipes")
    .update({ is_public: true })
    .eq("id", recipe.id)
    .eq("user_id", currentUser.id);

  if (error) {
    console.error(error);
    alert("Não foi possível compartilhar a receita: " + error.message);
    return;
  }

  recipe.isPublic = true;

  renderRecipes();

  const shareUrl = createShareUrl(recipe.id);
  openShareModal(recipe, shareUrl);
}

async function disableRecipeSharing(recipe) {
  const confirmed = confirm(
    `Deseja tornar "${recipe.name}" privada novamente?\n\nO link deixará de funcionar.`
  );

  if (!confirmed) return;

  const { error } = await supabaseClient
    .from("recipes")
    .update({ is_public: false })
    .eq("id", recipe.id)
    .eq("user_id", currentUser.id);

  if (error) {
    alert("Não foi possível tornar a receita privada: " + error.message);
    return;
  }

  recipe.isPublic = false;
  renderRecipes();

  alert("Receita privada novamente! ❤️");
}

// ==========================================
// JANELA DE COMPARTILHAMENTO
// ==========================================

function openShareModal(recipe, shareUrl) {
  document.getElementById("shareModal")?.remove();

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.id = "shareModal";

  const whatsappMessage =
    `Olha essa receita que quero compartilhar com você! 🍰\n\n${recipe.name}\n\n${shareUrl}`;

  overlay.innerHTML = `
    <div class="modal share-modal">

      <div class="modal-header">
        <h2>Compartilhar receita ❤️</h2>
        <button class="close-modal" type="button">×</button>
      </div>

      <p>
        Sua receita agora pode ser acessada por quem tiver o link.
      </p>

      <div class="form-group">
        <label for="shareLink">Link da receita</label>
        <input
          type="text"
          id="shareLink"
          value="${escapeHTML(shareUrl)}"
          readonly
        >
      </div>

      <button type="button" id="copyShareLink" class="save-recipe">
        📋 Copiar link
      </button>

      <button type="button" id="whatsappShare" class="save-recipe">
        💬 Compartilhar pelo WhatsApp
      </button>

    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector(".close-modal").addEventListener(
    "click",
    () => overlay.remove()
  );

  overlay.addEventListener("click", event => {
    if (event.target === overlay) overlay.remove();
  });

  document.getElementById("copyShareLink").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      alert("Link copiado! Agora é só enviar. ❤️");
    } catch (error) {
      const input = document.getElementById("shareLink");
      input.select();
      document.execCommand("copy");
      alert("Link copiado! ❤️");
    }
  });

  document.getElementById("whatsappShare").addEventListener("click", () => {
    const whatsappUrl =
      "https://wa.me/?text=" + encodeURIComponent(whatsappMessage);

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });
}

// ==========================================
// PÁGINA PÚBLICA DA RECEITA COMPARTILHADA
// ==========================================

async function loadSharedRecipeFromUrl() {
  const recipeId = getSharedRecipeId();

  if (!recipeId || sharedRecipeLoading) return;

  sharedRecipeLoading = true;

  authScreen.hidden = true;
  appScreen.hidden = true;

  document.getElementById("sharedRecipePage")?.remove();

  const page = document.createElement("main");
  page.id = "sharedRecipePage";
  page.className = "shared-recipe-page";

  page.innerHTML = `
    <div class="empty-state">
      <span>⏳</span>
      <h3>Carregando receita...</h3>
      <p>Estamos preparando essa delícia para você.</p>
    </div>
  `;

  document.body.appendChild(page);

  try {
    const { data: recipe, error } = await supabaseClient
      .from("recipes")
      .select("*")
      .eq("id", recipeId)
      .eq("is_public", true)
      .maybeSingle();

    if (error) throw error;

    if (!recipe) {
      page.innerHTML = `
        <div class="shared-recipe-card">
          <h2>Receita não encontrada 😕</h2>
          <p>Esse link pode ter sido desativado ou a receita não está mais disponível.</p>
          <a href="${escapeHTML(window.location.pathname)}">
            Ir para o meu caderno
          </a>
        </div>
      `;
      return;
    }

    renderSharedRecipePage(recipe);
  } catch (error) {
    console.error("Erro ao carregar receita compartilhada:", error);

    page.innerHTML = `
      <div class="shared-recipe-card">
        <h2>Não foi possível abrir a receita.</h2>
        <p>${escapeHTML(error.message)}</p>
      </div>
    `;
  } finally {
    sharedRecipeLoading = false;
  }
}

// ==========================================
// EXIBIR RECEITA COMPARTILHADA
// ==========================================

function renderSharedRecipePage(recipe) {
  const page = document.getElementById("sharedRecipePage");

  if (!page) return;

  const isOwner = currentUser && currentUser.id === recipe.user_id;

  page.innerHTML = `
    <article class="shared-recipe-card">

      <div style="text-align:center;margin-bottom:24px">
        <span style="font-size:40px">🍰</span>
        <h2>Uma receita compartilhada com você!</h2>
        <p>Meu Caderno de Receitas</p>
      </div>

      ${recipe.photo
        ? `<img class="shared-recipe-photo" src="${escapeHTML(recipe.photo)}" alt="${escapeHTML(recipe.name)}">`
        : ""
      }

      <span class="recipe-category">${escapeHTML(recipe.category || "Outros")}</span>

      <h1>${escapeHTML(recipe.name)}</h1>

      <p class="recipe-rating">
        ${"★".repeat(Number(recipe.rating || 0))}
        ${"☆".repeat(5 - Number(recipe.rating || 0))}
      </p>

      <p class="recipe-info">
        ⏱️ ${escapeHTML(recipe.time || "Tempo não informado")}
        · 🍽️ ${escapeHTML(recipe.yield || "Rendimento não informado")}
      </p>

      <hr>

      <h3>Ingredientes</h3>
      <p style="white-space:pre-line;line-height:1.8">
        ${escapeHTML(recipe.ingredients)}
      </p>

      <hr>

      <h3>Modo de preparo</h3>
      <p style="white-space:pre-line;line-height:1.8">
        ${escapeHTML(recipe.preparation)}
      </p>

      <div id="sharedRecipeAction" style="margin-top:28px">
        ${isOwner
          ? `<p>Essa receita pertence ao seu caderno. ❤️</p>`
          : currentUser
            ? `<button type="button" id="saveSharedRecipe" class="save-recipe">❤️ Adicionar ao meu caderno</button>`
            : `
              <p>Entre na sua conta para guardar essa receita no seu caderno.</p>
              <button type="button" id="goToLogin" class="save-recipe">
                Entrar para salvar receita
              </button>
            `
        }
      </div>

    </article>
  `;

  const saveButton = document.getElementById("saveSharedRecipe");

  if (saveButton) {
    saveButton.addEventListener("click", async () => {
      await saveSharedRecipeToAccount(recipe);
    });
  }

  const loginButton = document.getElementById("goToLogin");

  if (loginButton) {
    loginButton.addEventListener("click", () => {
      page.remove();
      showLoginScreen();
      showAuthMessage(
        "Entre na sua conta. Depois você poderá salvar essa receita. ❤️",
        "success"
      );
    });
  }
}

// ==========================================
// SALVAR CÓPIA NO CADERNO DE OUTRA PESSOA
// ==========================================

async function saveSharedRecipeToAccount(recipe) {
  if (!currentUser) {
    alert("Entre na sua conta para salvar essa receita.");
    return;
  }

  if (currentUser.id === recipe.user_id) {
    alert("Essa receita já pertence ao seu caderno. ❤️");
    return;
  }

  const button = document.getElementById("saveSharedRecipe");

  if (button) {
    button.disabled = true;
    button.textContent = "Salvando no seu caderno...";
  }

  try {
    const { data: existing, error: searchError } = await supabaseClient
      .from("recipes")
      .select("id")
      .eq("user_id", currentUser.id)
      .eq("shared_from_id", recipe.id)
      .maybeSingle();

    if (searchError) throw searchError;

    if (existing) {
      if (button) {
        button.textContent = "❤️ Receita já salva no seu caderno";
      }

      alert("Você já adicionou essa receita ao seu caderno! ❤️");
      return;
    }

    const newRecipe = {
      user_id: currentUser.id,
      name: recipe.name,
      category: recipe.category || "Outros",
      time: recipe.time || "",
      yield: recipe.yield || "",
      ingredients: recipe.ingredients || "",
      preparation: recipe.preparation || "",
      rating: Number(recipe.rating || 0),
      photo: recipe.photo || null,
      favorite: false,
      shared_from_id: recipe.id
    };

    const { error } = await supabaseClient
      .from("recipes")
      .insert(newRecipe);

    if (error) throw error;

    if (button) {
      button.textContent = "❤️ Adicionada ao seu caderno!";
    }

    alert("Receita adicionada ao seu caderno com sucesso! ❤️");
  } catch (error) {
    console.error(error);

    alert("Não foi possível salvar a receita: " + error.message);

    if (button) {
      button.disabled = false;
      button.textContent = "❤️ Adicionar ao meu caderno";
    }
  }
}

// ==========================================
// GALERIA DE RECEITAS COMPARTILHADAS
// ==========================================

function setupSharedRecipesUI() {
  if (document.getElementById("sharedRecipesSection")) return;

  const recipesSection = document.getElementById("recipesSection");

  if (!recipesSection) {
    console.error("Não encontrei a seção de receitas.");
    return;
  }

  const navigation = document.createElement("div");
  navigation.id = "sharedRecipesNavigation";
  navigation.style.cssText = `
    display:flex;
    justify-content:center;
    margin:20px 0;
  `;

  navigation.innerHTML = `
    <button type="button" id="openSharedRecipes" class="save-recipe">
      🌎 Explorar receitas compartilhadas
    </button>
  `;

  const section = document.createElement("section");
  section.id = "sharedRecipesSection";
  section.hidden = true;
  section.style.cssText = "margin:30px 0;";

  section.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:24px">
      <div>
        <h2>Receitas compartilhadas 🌎</h2>
        <p>Descubra receitas de outras pessoas e guarde suas favoritas!</p>
      </div>

      <button type="button" id="backToMyRecipes" class="save-recipe">
        ← Meu caderno
      </button>
    </div>

    <div id="sharedRecipesGrid" class="recipes-grid">
      <div class="empty-state">
        <span>⏳</span>
        <h3>Carregando receitas...</h3>
      </div>
    </div>
  `;

  recipesSection.parentNode.insertBefore(navigation, recipesSection);
  recipesSection.parentNode.insertBefore(section, recipesSection);

  document.getElementById("openSharedRecipes")
    .addEventListener("click", openSharedRecipes);

  document.getElementById("backToMyRecipes")
    .addEventListener("click", () => {
      section.hidden = true;
      recipesSection.hidden = false;
      navigation.hidden = false;
    });

  document.getElementById("sharedRecipesGrid")
    .addEventListener("click", handleSharedRecipeClick);
}

// ==========================================
// BUSCAR RECEITAS PÚBLICAS
// ==========================================

async function openSharedRecipes() {
  const section = document.getElementById("sharedRecipesSection");
  const recipesSection = document.getElementById("recipesSection");
  const navigation = document.getElementById("sharedRecipesNavigation");
  const grid = document.getElementById("sharedRecipesGrid");

  recipesSection.hidden = true;
  navigation.hidden = true;
  section.hidden = false;

  grid.innerHTML = `
    <div class="empty-state">
      <span>⏳</span>
      <h3>Buscando receitas...</h3>
      <p>Preparando uma seleção deliciosa!</p>
    </div>
  `;

  try {
    const { data, error } = await supabaseClient
      .from("recipes")
      .select("*")
      .eq("is_public", true)
      .neq("user_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    renderSharedRecipesGallery(data || []);

  } catch (error) {
    console.error(error);

    grid.innerHTML = `
      <div class="empty-state">
        <span>⚠️</span>
        <h3>Não foi possível carregar as receitas.</h3>
        <p>${escapeHTML(error.message)}</p>
      </div>
    `;
  }
}

// ==========================================
// MOSTRAR GALERIA DE RECEITAS PÚBLICAS
// ==========================================

function renderSharedRecipesGallery(sharedRecipes) {
  const grid = document.getElementById("sharedRecipesGrid");

  if (!sharedRecipes.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <span>🍰</span>
        <h3>Ainda não há receitas por aqui!</h3>
        <p>Quando outras pessoas compartilharem receitas, elas aparecerão nesta área.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = sharedRecipes.map(recipe => `
    <article class="recipe-card">

      ${recipe.photo
        ? `<img class="recipe-photo" src="${escapeHTML(recipe.photo)}" alt="${escapeHTML(recipe.name)}">`
        : `<div class="recipe-photo" style="display:flex;align-items:center;justify-content:center;font-size:55px">🍽️</div>`
      }

      <div class="recipe-card-content">

        <span class="recipe-category">
          ${escapeHTML(recipe.category || "Outros")}
        </span>

        <h3>${escapeHTML(recipe.name)}</h3>

        <div class="recipe-rating">
          ${"★".repeat(Number(recipe.rating || 0))}
          ${"☆".repeat(5 - Number(recipe.rating || 0))}
        </div>

        <p class="recipe-info">
          ⏱️ ${escapeHTML(recipe.time || "Tempo não informado")}
          ${recipe.yield ? ` · 🍽️ ${escapeHTML(recipe.yield)}` : ""}
        </p>

        <div class="recipe-actions">
          <button
            type="button"
            data-shared-action="details"
            data-id="${escapeHTML(recipe.id)}">
            Ver receita
          </button>

          <button
            type="button"
            data-shared-action="save"
            data-id="${escapeHTML(recipe.id)}">
            ❤️ Salvar no meu caderno
          </button>
        </div>

      </div>
    </article>
  `).join("");
}

// ==========================================
// AÇÕES DA GALERIA COMPARTILHADA
// ==========================================

async function handleSharedRecipeClick(event) {
  const button = event.target.closest("button[data-shared-action]");

  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.sharedAction;

  button.disabled = true;

  try {
    const { data: recipe, error } = await supabaseClient
      .from("recipes")
      .select("*")
      .eq("id", id)
      .eq("is_public", true)
      .maybeSingle();

    if (error) throw error;

    if (!recipe) {
      alert("Essa receita não está mais disponível.");
      await openSharedRecipes();
      return;
    }

    if (action === "details") {
      showSharedRecipeDetails(recipe);
    }

    if (action === "save") {
      showSharedRecipeDetails(recipe, true);
    }

  } catch (error) {
    console.error(error);
    alert("Não foi possível abrir essa receita: " + error.message);
  } finally {
    button.disabled = false;
  }
}

// ==========================================
// DETALHES DA RECEITA DA GALERIA
// ==========================================

function showSharedRecipeDetails(recipe, focusSave = false) {
  document.getElementById("sharedDetailsModal")?.remove();

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.id = "sharedDetailsModal";

  const alreadySaved = recipes.some(item =>
    item.sharedFromId === recipe.id
  );

  const isOwner = currentUser.id === recipe.user_id;

  overlay.innerHTML = `
    <div class="modal">

      <div class="modal-header">
        <h2>${escapeHTML(recipe.name)}</h2>
        <button class="close-modal" type="button">×</button>
      </div>

      ${recipe.photo
        ? `<img src="${escapeHTML(recipe.photo)}" alt="${escapeHTML(recipe.name)}" style="width:100%;max-height:230px;object-fit:cover;border-radius:12px;margin-bottom:20px">`
        : ""
      }

      <span class="recipe-category">
        ${escapeHTML(recipe.category || "Outros")}
      </span>

      <p class="recipe-rating" style="margin:15px 0">
        ${"★".repeat(Number(recipe.rating || 0))}
        ${"☆".repeat(5 - Number(recipe.rating || 0))}
      </p>

      <p class="recipe-info">
        ⏱️ ${escapeHTML(recipe.time || "Tempo não informado")}
        · 🍽️ ${escapeHTML(recipe.yield || "Rendimento não informado")}
      </p>

      <hr>

      <h3>Ingredientes</h3>
      <p style="white-space:pre-line;line-height:1.8;margin:12px 0 25px">
        ${escapeHTML(recipe.ingredients)}
      </p>

      <h3>Modo de preparo</h3>
      <p style="white-space:pre-line;line-height:1.8;margin:12px 0 25px">
        ${escapeHTML(recipe.preparation)}
      </p>

      <div style="margin-top:25px">
        ${isOwner
          ? `<p>Essa receita já pertence ao seu caderno. ❤️</p>`
          : alreadySaved
            ? `<button type="button" class="save-recipe" disabled>❤️ Já está no seu caderno!</button>`
            : `<button type="button" id="saveSharedRecipe" class="save-recipe">❤️ Salvar no meu caderno</button>`
        }
      </div>

    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector(".close-modal")
    .addEventListener("click", () => overlay.remove());

  overlay.addEventListener("click", event => {
    if (event.target === overlay) overlay.remove();
  });

  const saveButton = document.getElementById("saveSharedRecipe");

  if (saveButton) {
    saveButton.addEventListener("click", async () => {
      await saveSharedRecipeToAccount(recipe);
      await loadRecipes();

      if (recipes.some(item => item.sharedFromId === recipe.id)) {
        saveButton.textContent = "❤️ Já está no seu caderno!";
        saveButton.disabled = true;
      }
    });

    if (focusSave) {
      saveButton.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }
  }
}

// ==========================================
// AÇÕES DOS CARTÕES DO MEU CADERNO
// ==========================================

recipesGrid.addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const id = button.dataset.id;
  const recipe = recipes.find(item => String(item.id) === id);

  if (!recipe) return;

  const action = button.dataset.action;

  if (action === "favorite") {
    const newFavorite = !recipe.favorite;

    const { error } = await supabaseClient
      .from("recipes")
      .update({ favorite: newFavorite })
      .eq("id", id)
      .eq("user_id", currentUser.id);

    if (error) {
      alert("Não foi possível atualizar a favorita: " + error.message);
      return;
    }

    recipe.favorite = newFavorite;
    renderRecipes();
  }

  if (action === "delete") {
    if (confirm(`Deseja excluir "${recipe.name}"?`)) {
      const { error } = await supabaseClient
        .from("recipes")
        .delete()
        .eq("id", id)
        .eq("user_id", currentUser.id);

      if (error) {
        alert("Não foi possível excluir: " + error.message);
        return;
      }

      recipes = recipes.filter(item => String(item.id) !== id);
      renderRecipes();
    }
  }

  if (action === "details") {
    showRecipeDetails(recipe);
  }

  if (action === "share") {
    if (recipe.isPublic) {
      openShareModal(recipe, createShareUrl(recipe.id));
    } else {
      await enableRecipeSharing(recipe);
    }
  }

  if (action === "unshare") {
    await disableRecipeSharing(recipe);
  }
});

// ==========================================
// DETALHES DA RECEITA PARTICULAR
// ==========================================

function showRecipeDetails(recipe) {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";

  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2>${escapeHTML(recipe.name)}</h2>
        <button class="close-modal" type="button">×</button>
      </div>

      ${recipe.photo
        ? `<img src="${escapeHTML(recipe.photo)}" alt="${escapeHTML(recipe.name)}" style="width:100%;max-height:230px;object-fit:cover;border-radius:12px;margin-bottom:20px">`
        : ""
      }

      <span class="recipe-category">${escapeHTML(recipe.category)}</span>

      <p class="recipe-rating" style="margin:18px 0">
        ${"★".repeat(recipe.rating)}
        ${"☆".repeat(5 - recipe.rating)}
        ${recipe.rating ? `${recipe.rating}/5` : "Sem avaliação"}
      </p>

      <h3>Ingredientes</h3>
      <p style="white-space:pre-line;line-height:1.8;margin:12px 0 25px">
        ${escapeHTML(recipe.ingredients)}
      </p>

      <h3>Modo de preparo</h3>
      <p style="white-space:pre-line;line-height:1.8;margin:12px 0 25px">
        ${escapeHTML(recipe.preparation)}
      </p>

      <h3>Minha experiência</h3>
      <p style="margin:12px 0;line-height:1.7">
        ${escapeHTML(recipe.comment || "Nenhum comentário registrado.")}
      </p>

      <p class="recipe-info">Preparada em: ${escapeHTML(recipe.date || "Não informada")}</p>

      <p class="recipe-info">
        Faria novamente:
        ${recipe.again === "yes" ? "❤️ Sim!" : recipe.again === "maybe" ? "🤔 Talvez" : "Não"}
      </p>

      <p class="recipe-info">
        ⏱️ ${escapeHTML(recipe.time || "Tempo não informado")}
        · 🍽️ ${escapeHTML(recipe.yield || "Rendimento não informado")}
      </p>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector(".close-modal").addEventListener(
    "click", () => overlay.remove()
  );

  overlay.addEventListener("click", event => {
    if (event.target === overlay) overlay.remove();
  });
}

// ==========================================
// FILTRO DE CATEGORIAS
// ==========================================

categories.addEventListener("click", event => {
  const button = event.target.closest(".category");

  if (!button) return;

  selectedCategory = button.dataset.category;

  document.querySelectorAll(".category").forEach(category => {
    category.classList.remove("active");
  });

  button.classList.add("active");

  renderRecipes();
});

// ==========================================
// PESQUISA
// ==========================================

searchInput.addEventListener("input", renderRecipes);

// ==========================================
// BOTÕES PRINCIPAIS
// ==========================================

document.getElementById("addRecipeButton")
  .addEventListener("click", openRecipeModal);

document.getElementById("exploreButton")
  .addEventListener("click", () => {
    document.getElementById("recipesSection")
      .scrollIntoView({ behavior: "smooth" });
  });

// ==========================================
// INICIALIZAÇÃO
// ==========================================

async function initializeApp() {
  showLoginScreen();

  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    showAuthMessage(
      "Não foi possível verificar a sessão. Tente entrar novamente.",
      "error"
    );
    return;
  }

  await handleAuthSession(data.session);
}

initializeApp();
