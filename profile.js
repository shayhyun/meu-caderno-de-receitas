
// ==========================================
// MEU CADERNO DE RECEITAS
// PERFIL + PERFIL PÚBLICO
// FOTO + NOME + BIO + ESTATÍSTICAS
// COMPARTILHAMENTO + SEGUIDORES
// CADERNOS QUE SIGO
// ==========================================

let userProfile = null;
let selectedProfilePhoto = null;

// ==========================================
// ESTILOS
// ==========================================

function addProfileStyles() {
  if (document.getElementById("profileStyles")) return;

  const style = document.createElement("style");
  style.id = "profileStyles";

  style.textContent = `
    .profile-nav-button {
      display:inline-flex;
      align-items:center;
      gap:9px;
      padding:9px 16px;
      border:1px solid #e9d9c8;
      border-radius:12px;
      background:#fffaf3;
      color:#604832;
      font-weight:600;
      cursor:pointer;
    }

    .profile-button-avatar {
      width:30px;
      height:30px;
      border-radius:50%;
      object-fit:cover;
    }

    .profile-avatar,
    .profile-avatar-placeholder {
      width:112px;
      height:112px;
      border-radius:50%;
      object-fit:cover;
      display:flex;
      align-items:center;
      justify-content:center;
      margin:0 auto 15px;
      background:#f3e9dc;
      font-size:45px;
    }

    .profile-bio {
      color:#796b5d;
      line-height:1.7;
      white-space:pre-line;
      margin:12px 0 22px;
    }

    .profile-stats {
      display:grid;
      grid-template-columns:repeat(3,1fr);
      gap:10px;
      margin:24px 0;
    }

    .profile-stat {
      background:#faf5ee;
      border-radius:12px;
      padding:15px 8px;
      text-align:center;
    }

    .profile-stat strong {
      display:block;
      color:#604832;
      font-size:22px;
      margin-bottom:4px;
    }

    .profile-stat span {
      color:#827568;
      font-size:12px;
    }

    .profile-email {
      color:#887d72;
      font-size:13px;
      overflow-wrap:anywhere;
    }

    .profile-edit-photo {
      display:flex;
      flex-direction:column;
      align-items:center;
      gap:10px;
      margin-bottom:22px;
    }

    .profile-photo-label {
      display:inline-block;
      background:#f3e9dc;
      color:#604832;
      border:1px solid #e4d3bf;
      padding:10px 16px;
      border-radius:10px;
      cursor:pointer;
      font-weight:600;
    }

    .profile-photo-input {
      display:none;
    }

    .profile-remove-photo {
      background:transparent;
      border:none;
      color:#9a6655;
      cursor:pointer;
      text-decoration:underline;
    }

    .profile-form-actions {
      display:flex;
      gap:10px;
      margin-top:20px;
    }

    .profile-form-actions button {
      flex:1;
    }

    /* PERFIL PÚBLICO */

    .public-profile-page {
      width:min(1100px,calc(100% - 32px));
      margin:40px auto;
    }

    .public-profile-header {
      position:relative;
      overflow:hidden;
      text-align:center;
      background:linear-gradient(145deg,#fffaf3,#f3e7d8);
      border:1px solid #e8d7c4;
      border-radius:26px;
      padding:48px 24px 35px;
      margin-bottom:38px;
      box-shadow:0 10px 30px rgba(96,72,50,.07);
    }

    .public-profile-header::before {
      content:"";
      position:absolute;
      width:230px;
      height:230px;
      border-radius:50%;
      background:rgba(190,151,112,.10);
      top:-130px;
      left:-80px;
    }

    .public-profile-header::after {
      content:"";
      position:absolute;
      width:190px;
      height:190px;
      border-radius:50%;
      background:rgba(190,151,112,.10);
      bottom:-120px;
      right:-60px;
    }

    .public-profile-header > * {
      position:relative;
      z-index:1;
    }

    .public-profile-header .eyebrow {
      display:block;
      color:#a17b59;
      font-size:11px;
      font-weight:700;
      letter-spacing:3px;
      margin-bottom:24px;
    }

    .public-profile-avatar,
    .public-profile-avatar-placeholder {
      width:132px;
      height:132px;
      border-radius:50%;
      object-fit:cover;
      display:flex;
      align-items:center;
      justify-content:center;
      margin:0 auto 19px;
      border:5px solid #fff;
      outline:2px solid #c5a17d;
      box-shadow:0 7px 22px rgba(96,72,50,.16);
      background:#eadbc9;
      font-size:52px;
    }

    .public-profile-header h1 {
      color:#604832;
      font-size:clamp(25px,4vw,34px);
      margin:8px 0;
    }

    .public-profile-description {
      color:#9b795b;
      font-size:13px;
      font-weight:600;
      margin:5px 0 15px;
    }

    .public-profile-header .profile-bio {
      max-width:470px;
      margin:15px auto 25px;
      color:#796b5d;
      font-size:14px;
      line-height:1.8;
    }

    .public-profile-header .profile-stats {
      max-width:550px;
      margin:28px auto 25px;
      gap:12px;
    }

    .public-profile-header .profile-stat {
      background:rgba(255,255,255,.72);
      border:1px solid #eadbc9;
      border-radius:16px;
      padding:17px 8px;
    }

    .public-profile-header .profile-stat strong {
      color:#79563a;
      font-size:25px;
    }

    .public-profile-header .profile-stat span {
      color:#887768;
      font-size:12px;
    }

    .public-profile-cta {
      display:inline-flex;
      align-items:center;
      justify-content:center;
      gap:11px;
      min-height:52px;
      padding:14px 27px;
      background:#604832;
      color:#fffaf3 !important;
      border:1px solid #604832;
      border-radius:14px;
      text-decoration:none !important;
      font-size:14px;
      font-weight:700;
      box-shadow:0 5px 13px rgba(96,72,50,.16);
      transition:all .25s ease;
    }

    .public-profile-cta:hover {
      background:#795b40;
      transform:translateY(-3px);
    }

    .public-profile-follow {
      display:inline-flex;
      align-items:center;
      justify-content:center;
      gap:9px;
      min-height:48px;
      padding:12px 27px;
      margin:8px auto 5px;
      background:#fffaf3;
      color:#604832;
      border:1px solid #c5a17d;
      border-radius:14px;
      font-size:14px;
      font-weight:700;
      cursor:pointer;
      transition:all .2s ease;
    }

    .public-profile-follow:hover {
      background:#f3e7d8;
      transform:translateY(-2px);
    }

    .public-profile-follow:disabled {
      opacity:.6;
      cursor:wait;
    }

    .public-profile-follow.following {
      background:#604832;
      color:#fffaf3;
      border-color:#604832;
    }

    .public-profile-followers {
      color:#887768;
      font-size:13px;
      margin:7px 0 18px;
    }

    .public-profile-recipes-title {
      color:#604832;
      font-size:23px;
      margin:35px 0 22px;
    }

    .public-profile-back {
      display:inline-flex;
      align-items:center;
      gap:9px;
      margin:35px 0;
      color:#79563a;
      font-weight:600;
      text-decoration:none;
    }

    .following-person {
      display:flex;
      align-items:center;
      gap:13px;
      padding:13px;
      margin-bottom:10px;
      border:1px solid #eadbc9;
      border-radius:14px;
      text-decoration:none;
      color:#604832;
      background:#fffaf3;
    }

    .following-person img,
    .following-person-avatar {
      width:52px;
      height:52px;
      border-radius:50%;
      object-fit:cover;
      flex-shrink:0;
    }

    .following-person-avatar {
      display:grid;
      place-items:center;
      background:#f3e9dc;
      font-size:25px;
    }

    .following-person-info {
      flex:1;
      min-width:0;
    }

    .following-person-info strong {
      display:block;
    }

    .following-person-info small {
      display:block;
      color:#887768;
      overflow:hidden;
      text-overflow:ellipsis;
      white-space:nowrap;
    }

    @media(max-width:480px) {
      .profile-stats {
        gap:6px;
      }

      .profile-stat {
        padding:12px 5px;
      }

      .profile-stat strong {
        font-size:19px;
      }

      .profile-stat span {
        font-size:10px;
      }

      .public-profile-header {
        padding:35px 15px 28px;
        border-radius:20px;
      }

      .public-profile-avatar,
      .public-profile-avatar-placeholder {
        width:112px;
        height:112px;
      }

      .public-profile-header .profile-stats {
        gap:7px;
      }

      .public-profile-cta,
      .public-profile-follow {
        width:100%;
      }
    }
  `;

  document.head.appendChild(style);
}

// ==========================================
// BOTÃO MEU PERFIL
// ==========================================

function setupProfileUI() {
  addProfileStyles();

  if (document.getElementById("profileButton")) return;

  const logoutButton = document.getElementById("logoutButton");

  if (!logoutButton) return;

  const button = document.createElement("button");
  button.type = "button";
  button.id = "profileButton";
  button.className = "profile-nav-button";
  button.innerHTML = "👤 Meu perfil";

  button.addEventListener("click", openUserProfile);

  logoutButton.parentNode.insertBefore(button, logoutButton);

  updateProfileButton();
}

// ==========================================
// ATUALIZAR BOTÃO DO PERFIL
// ==========================================

function updateProfileButton() {
  const button = document.getElementById("profileButton");

  if (!button) return;

  if (userProfile?.avatar_url) {
    button.innerHTML = `
      <img src="${escapeHTML(userProfile.avatar_url)}"
        class="profile-button-avatar" alt="">
      <span>Meu perfil</span>
    `;
  } else {
    button.innerHTML = "👤 Meu perfil";
  }
}

// ==========================================
// INICIALIZAR PERFIL
// ==========================================

async function initializeProfile() {
  if (!currentUser) return;

  addProfileStyles();
  setupProfileUI();

  const { data, error } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", currentUser.id)
    .maybeSingle();

  if (error) {
    console.error("Erro ao carregar perfil:", error);
    return;
  }

  if (data) {
    userProfile = data;
  } else {
    const newProfile = {
      id: currentUser.id,
      display_name: currentUser.email?.split("@")[0] || "Usuário",
      bio: "",
      avatar_url: null
    };

    const { data: createdProfile, error: insertError } =
      await supabaseClient
        .from("profiles")
        .insert(newProfile)
        .select()
        .single();

    if (insertError) {
      console.error("Erro ao criar perfil:", insertError);
      userProfile = newProfile;
    } else {
      userProfile = createdProfile;
    }
  }

  updateProfileButton();
}

// ==========================================
// ABRIR MEU PERFIL
// ==========================================

function openUserProfile() {
  if (!currentUser || !userProfile) return;

  document.getElementById("profileModal")?.remove();

  const totalRecipes = recipes.length;
  const publicRecipes = recipes.filter(recipe => recipe.isPublic).length;
  const favoriteRecipes = recipes.filter(recipe => recipe.favorite).length;

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.id = "profileModal";

  overlay.innerHTML = `
    <div class="modal profile-modal-content">

      <div class="modal-header">
        <h2>Meu perfil ❤️</h2>
        <button class="close-modal" type="button">×</button>
      </div>

      ${
        userProfile.avatar_url
          ? `<img src="${escapeHTML(userProfile.avatar_url)}"
               class="profile-avatar" alt="Minha foto">`
          : `<div class="profile-avatar-placeholder">👤</div>`
      }

      <h2>${escapeHTML(userProfile.display_name || "Meu perfil")}</h2>

      <p class="profile-email">
        ${escapeHTML(currentUser.email || "")}
      </p>

      <p class="profile-bio">
        ${escapeHTML(userProfile.bio || "Conte um pouquinho sobre você...")}
      </p>

      <div class="profile-stats">
        <div class="profile-stat">
          <strong>${totalRecipes}</strong>
          <span>Receitas</span>
        </div>

        <div class="profile-stat">
          <strong>${publicRecipes}</strong>
          <span>Compartilhadas</span>
        </div>

        <div class="profile-stat">
          <strong>${favoriteRecipes}</strong>
          <span>Favoritas</span>
        </div>
      </div>

      <button type="button" id="shareProfileButton" class="save-recipe"
        style="margin-bottom:10px">
        🔗 Compartilhar meu perfil
      </button>

      <button type="button" id="followingListButton" class="save-recipe"
        style="margin-bottom:10px">
        📚 Cadernos que sigo
      </button>

      <button type="button" id="editProfileButton" class="save-recipe">
        ✏️ Editar meu perfil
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

  document.getElementById("editProfileButton")
    .addEventListener("click", openEditProfile);

  document.getElementById("followingListButton")
    .addEventListener("click", openFollowingList);

  document.getElementById("shareProfileButton")
    .addEventListener("click", async () => {
      const url = new URL(window.location.href);
      url.search = "";
      url.searchParams.set("profile", currentUser.id);
      url.hash = "";

      try {
        await navigator.clipboard.writeText(url.toString());
        alert("Link do seu perfil copiado! ❤️");
      } catch {
        prompt("Copie o link do seu perfil:", url.toString());
      }
    });
}

// ==========================================
// EDITAR PERFIL
// ==========================================

function openEditProfile() {
  document.getElementById("profileModal")?.remove();
  document.getElementById("editProfileModal")?.remove();

  selectedProfilePhoto = null;

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.id = "editProfileModal";

  overlay.innerHTML = `
    <div class="modal">

      <div class="modal-header">
        <h2>Editar perfil ✨</h2>
        <button class="close-modal" type="button">×</button>
      </div>

      <form id="editProfileForm">

        <div class="profile-edit-photo">

          ${
            userProfile.avatar_url
              ? `<img src="${escapeHTML(userProfile.avatar_url)}"
                   id="profilePhotoPreview" class="profile-avatar" alt="">`
              : `<div id="profilePhotoPlaceholder"
                   class="profile-avatar-placeholder">👤</div>
                 <img id="profilePhotoPreview" class="profile-avatar"
                   alt="" style="display:none">`
          }

          <label class="profile-photo-label" for="profilePhotoInput">
            📷 Escolher foto
          </label>

          <input type="file" id="profilePhotoInput"
            class="profile-photo-input" accept="image/*">

          <button type="button" id="removeProfilePhoto"
            class="profile-remove-photo">
            Remover foto
          </button>
        </div>

        <div class="form-group">
          <label for="profileName">Seu nome</label>
          <input type="text" id="profileName" maxlength="60"
            value="${escapeHTML(userProfile.display_name || "")}"
            placeholder="Como você quer ser chamado?" required>
        </div>

        <div class="form-group">
          <label for="profileBio">Sobre você</label>
          <textarea id="profileBio" maxlength="250" rows="4"
            placeholder="Escreva uma pequena apresentação...">${escapeHTML(userProfile.bio || "")}</textarea>
        </div>

        <div class="profile-form-actions">
          <button type="submit" class="save-recipe" id="saveProfileButton">
            Salvar alterações ❤️
          </button>
        </div>

      </form>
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

  document.getElementById("profilePhotoInput")
    .addEventListener("change", previewProfilePhoto);

  document.getElementById("removeProfilePhoto")
    .addEventListener("click", () => {
      selectedProfilePhoto = "";

      const preview = document.getElementById("profilePhotoPreview");
      const placeholder = document.getElementById("profilePhotoPlaceholder");

      if (preview) {
        preview.src = "";
        preview.style.display = "none";
      }

      if (placeholder) placeholder.style.display = "flex";
    });

  document.getElementById("editProfileForm")
    .addEventListener("submit", saveUserProfile);
}

// ==========================================
// PRÉVIA DA FOTO
// ==========================================

function previewProfilePhoto(event) {
  const file = event.target.files?.[0];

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

  selectedProfilePhoto = file;

  const reader = new FileReader();

  reader.onload = () => {
    const preview = document.getElementById("profilePhotoPreview");
    const placeholder = document.getElementById("profilePhotoPlaceholder");

    if (preview) {
      preview.src = reader.result;
      preview.style.display = "block";
    }

    if (placeholder) placeholder.style.display = "none";
  };

  reader.readAsDataURL(file);
}

// ==========================================
// SALVAR PERFIL
// ==========================================

async function saveUserProfile(event) {
  event.preventDefault();

  if (!currentUser) return;

  const button = document.getElementById("saveProfileButton");
  button.disabled = true;
  button.textContent = "Salvando...";

  const displayName = document.getElementById("profileName").value.trim();
  const bio = document.getElementById("profileBio").value.trim();

  if (!displayName) {
    alert("Digite seu nome.");
    button.disabled = false;
    button.textContent = "Salvar alterações ❤️";
    return;
  }

  let avatarUrl = userProfile?.avatar_url || null;

  try {
    if (selectedProfilePhoto === "") {
      avatarUrl = null;
    }

    if (selectedProfilePhoto instanceof File) {
      const file = selectedProfilePhoto;
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `${currentUser.id}/avatar.${extension}`;

      const { error: uploadError } = await supabaseClient
        .storage
        .from("avatars")
        .upload(filePath, file, {
          upsert:true,
          contentType:file.type
        });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabaseClient
        .storage
        .from("avatars")
        .getPublicUrl(filePath);

      avatarUrl = publicUrlData.publicUrl + "?t=" + Date.now();
    }

    const updatedProfile = {
      id:currentUser.id,
      display_name:displayName,
      bio,
      avatar_url:avatarUrl
    };

    const { data, error } = await supabaseClient
      .from("profiles")
      .upsert(updatedProfile, { onConflict:"id" })
      .select()
      .single();

    if (error) throw error;

    userProfile = data;
    updateProfileButton();

    document.getElementById("editProfileModal")?.remove();

    openUserProfile();

    alert("Seu perfil foi atualizado com sucesso! ❤️");

  } catch (error) {
    console.error("Erro ao salvar perfil:", error);
    alert("Não foi possível salvar seu perfil: " + error.message);

    button.disabled = false;
    button.textContent = "Salvar alterações ❤️";
  }
}

// ==========================================
// CARREGAR PERFIL PÚBLICO
// ==========================================

async function loadPublicProfileFromUrl() {
  const profileId = new URLSearchParams(window.location.search)
    .get("profile");

  if (!profileId) return;

  document.getElementById("sharedRecipePage")?.remove();
  document.getElementById("publicProfilePage")?.remove();

  const authScreen = document.getElementById("authScreen");
  const appScreen = document.getElementById("appScreen");

  if (authScreen) authScreen.hidden = true;
  if (appScreen) appScreen.hidden = true;

  const page = document.createElement("main");
  page.id = "publicProfilePage";
  page.className = "public-profile-page";

  page.innerHTML = `
    <div class="empty-state">
      <span>⏳</span>
      <h3>Carregando perfil...</h3>
    </div>
  `;

  document.body.appendChild(page);

  try {
    const { data: profile, error: profileError } =
      await supabaseClient
        .from("profiles")
        .select("id, display_name, bio, avatar_url")
        .eq("id", profileId)
        .maybeSingle();

    if (profileError) throw profileError;

    if (!profile) {
      page.innerHTML = `
        <div class="shared-recipe-card">
          <h2>Perfil não encontrado 😕</h2>
          <p>Esse perfil pode não existir ou estar indisponível.</p>
          <a href="${escapeHTML(window.location.pathname)}">Voltar ao início</a>
        </div>
      `;
      return;
    }

    const { data: publicRecipes, error: recipesError } =
      await supabaseClient
        .from("recipes")
        .select("*")
        .eq("user_id", profileId)
        .eq("is_public", true)
        .order("created_at", { ascending:false });

    if (recipesError) throw recipesError;

    renderPublicProfilePage(profile, publicRecipes || []);

    await setupPublicFollow(profile.id);

  } catch (error) {
    console.error("Erro ao carregar perfil público:", error);

    page.innerHTML = `
      <div class="shared-recipe-card">
        <h2>Não foi possível carregar o perfil.</h2>
        <p>${escapeHTML(error.message)}</p>
      </div>
    `;
  }
}

// ==========================================
// RENDERIZAR PERFIL PÚBLICO
// ==========================================

function renderPublicProfilePage(profile, publicRecipes) {
  const page = document.getElementById("publicProfilePage");
  if (!page) return;

  const avatar = profile.avatar_url
    ? `
      <img src="${escapeHTML(profile.avatar_url)}"
        class="public-profile-avatar"
        alt="Foto de ${escapeHTML(profile.display_name || "usuário")}">
    `
    : `
      <div class="public-profile-avatar-placeholder">👤</div>
    `;

  page.innerHTML = `
    <section class="public-profile-header">

      <span class="eyebrow">MEU CADERNO DE RECEITAS</span>

      ${avatar}

      <h1>${escapeHTML(profile.display_name || "Usuário")}</h1>

      <p class="public-profile-description">
        ✨ Um cantinho especial de receitas
      </p>

      <p class="profile-bio">
        ${escapeHTML(profile.bio || "Apaixonado por boas receitas e momentos especiais. ❤️")}
      </p>

      <div class="profile-stats">
        <div class="profile-stat">
          <strong>${publicRecipes.length}</strong>
          <span>Receitas publicadas</span>
        </div>

        <div class="profile-stat">
          <strong>🍰</strong>
          <span>Feitas com carinho</span>
        </div>

        <div class="profile-stat">
          <strong>❤️</strong>
          <span>Compartilhadas</span>
        </div>
      </div>

      <div id="publicProfileFollowArea"></div>

      <a href="${escapeHTML(window.location.pathname)}"
        class="public-profile-cta">
        <span>📖</span>
        Conhecer meu caderno
        <span>→</span>
      </a>

    </section>

    <h2 class="public-profile-recipes-title">
      Receitas compartilhadas 🍰
    </h2>

    <div class="recipes-grid" id="publicProfileRecipes">
      ${
        publicRecipes.length
          ? publicRecipes.map(recipe => `
            <article class="recipe-card">
              ${
                recipe.photo
                  ? `<img class="recipe-photo"
                       src="${escapeHTML(recipe.photo)}"
                       alt="${escapeHTML(recipe.name)}">`
                  : `<div class="recipe-photo"
                       style="display:flex;align-items:center;justify-content:center;font-size:55px">
                       🍽️
                     </div>`
              }

              <div class="recipe-card-content">
                <span class="recipe-category">
                  ${escapeHTML(recipe.category || "Outros")}
                </span>

                <h3>${escapeHTML(recipe.name)}</h3>

                <div class="recipe-rating">
                  ${"★".repeat(Math.min(5, Math.max(0, Number(recipe.rating || 0))))}
                  ${"☆".repeat(5 - Math.min(5, Math.max(0, Number(recipe.rating || 0))))}
                </div>

                <p class="recipe-info">
                  ⏱️ ${escapeHTML(recipe.time || "Tempo não informado")}
                  ${recipe.yield ? ` · 🍽️ ${escapeHTML(recipe.yield)}` : ""}
                </p>

                <a class="save-recipe"
                  style="display:block;text-align:center;text-decoration:none"
                  href="${escapeHTML(createShareUrl(recipe.id))}">
                  Ver receita ❤️
                </a>
              </div>
            </article>
          `).join("")
          : `
            <div class="empty-state">
              <span>📔</span>
              <h3>Nenhuma receita publicada ainda.</h3>
              <p>Quando esse usuário compartilhar receitas, elas aparecerão aqui!</p>
            </div>
          `
      }
    </div>

    <div style="text-align:center">
      <a href="${escapeHTML(window.location.pathname)}"
        class="public-profile-back">
        ← Voltar ao Meu Caderno
      </a>
    </div>
  `;
}

// ==========================================
// SEGUIR / DEIXAR DE SEGUIR
// ==========================================

async function setupPublicFollow(profileId) {
  const area = document.getElementById("publicProfileFollowArea");
  if (!area) return;

  if (currentUser?.id === profileId) return;

  area.innerHTML = `
    <button type="button" class="public-profile-follow"
      id="followProfileButton" disabled>
      Carregando...
    </button>
    <p class="public-profile-followers" id="profileFollowersCount"></p>
  `;

  const button = document.getElementById("followProfileButton");
  const followersText = document.getElementById("profileFollowersCount");

  async function updateFollowStatus() {
    const { count, error: countError } = await supabaseClient
      .from("profile_follows")
      .select("*", { count:"exact", head:true })
      .eq("following_id", profileId);

    if (countError) {
      console.error("Erro ao contar seguidores:", countError);
      followersText.textContent = "Seguidores";
    } else {
      followersText.textContent =
        `${count || 0} ${(count || 0) === 1 ? "seguidor" : "seguidores"}`;
    }

    if (!currentUser) {
      button.textContent = "♡ Entrar para seguir";
      button.disabled = false;
      return;
    }

    const { data, error } = await supabaseClient
      .from("profile_follows")
      .select("id")
      .eq("follower_id", currentUser.id)
      .eq("following_id", profileId)
      .maybeSingle();

    if (error) throw error;

    const following = Boolean(data);

    button.dataset.following = following ? "true" : "false";
    button.textContent = following ? "✓ Seguindo" : "♡ Seguir";
    button.classList.toggle("following", following);
    button.disabled = false;
  }

  try {
    await updateFollowStatus();
  } catch (error) {
    console.error("Erro ao verificar seguimento:", error);
    button.textContent = "♡ Seguir";
    button.disabled = false;
  }

  button.addEventListener("click", async () => {
    if (!currentUser) {
      alert("Entre na sua conta para seguir este caderno. ❤️");
      return;
    }

    button.disabled = true;

    try {
      const following = button.dataset.following === "true";

      if (following) {
        const { error } = await supabaseClient
          .from("profile_follows")
          .delete()
          .eq("follower_id", currentUser.id)
          .eq("following_id", profileId);

        if (error) throw error;

      } else {
        const { error } = await supabaseClient
          .from("profile_follows")
          .insert({
            follower_id:currentUser.id,
            following_id:profileId
          });

        if (error) throw error;
      }

      await updateFollowStatus();

    } catch (error) {
      console.error("Erro ao atualizar seguimento:", error);
      alert("Não foi possível atualizar: " + error.message);
      button.disabled = false;
    }
  });
}

// ==========================================
// ABRIR LISTA DE CADERNOS SEGUIDOS
// ==========================================

async function openFollowingList() {
  if (!currentUser) {
    alert("Entre na sua conta para ver os cadernos que segue.");
    return;
  }

  document.getElementById("followingListModal")?.remove();

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.id = "followingListModal";

  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2>📚 Cadernos que sigo</h2>
        <button class="close-modal" type="button">×</button>
      </div>

      <div id="followingListContent">
        <p style="text-align:center">Carregando seus cadernos...</p>
      </div>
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

  const content = document.getElementById("followingListContent");

  try {
    const { data: follows, error } = await supabaseClient
      .from("profile_follows")
      .select("following_id, created_at")
      .eq("follower_id", currentUser.id)
      .order("created_at", { ascending:false });

    if (error) throw error;

    if (!follows || follows.length === 0) {
      content.innerHTML = `
        <div class="empty-state">
          <span>📔</span>
          <h3>Você ainda não segue ninguém.</h3>
          <p>Visite um perfil e clique em Seguir para guardar aquele caderno aqui.</p>
        </div>
      `;
      return;
    }

    const ids = follows.map(item => item.following_id);

    const { data: profiles, error: profilesError } = await supabaseClient
      .from("profiles")
      .select("id, display_name, avatar_url, bio")
      .in("id", ids);

    if (profilesError) throw profilesError;

    const orderedProfiles = ids
      .map(id => profiles.find(profile => profile.id === id))
      .filter(Boolean);

    if (!orderedProfiles.length) {
      content.innerHTML = "<p>Não encontramos os perfis seguidos.</p>";
      return;
    }

    content.innerHTML = orderedProfiles.map(profile => {
      const avatar = profile.avatar_url
        ? `<img src="${escapeHTML(profile.avatar_url)}" alt="">`
        : `<div class="following-person-avatar">👤</div>`;

      return `
        <a class="following-person"
          href="${escapeHTML(window.location.pathname)}?profile=${encodeURIComponent(profile.id)}">
          ${avatar}
          <span class="following-person-info">
            <strong>${escapeHTML(profile.display_name || "Usuário")}</strong>
            <small>${escapeHTML(profile.bio || "Conheça este caderno de receitas")}</small>
          </span>
          <span>→</span>
        </a>
      `;
    }).join("");

  } catch (error) {
    console.error("Erro ao carregar cadernos seguidos:", error);

    content.innerHTML = `
      <p>Não foi possível carregar seus cadernos.</p>
      <small>${escapeHTML(error.message)}</small>
    `;
  }
}

// ==========================================
// FIM DO PROFILE.JS
// ==========================================
