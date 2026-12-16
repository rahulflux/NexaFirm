(() => {
  const $ = (id) => document.getElementById(id);
  let apiBase = "http://127.0.0.1:4000";
  let accessToken = "";
  let refreshToken = "";
  let page = 1;
  let totalPages = 1;
  let debounce;
  const pageSize = 20;
  const show = (id) => $(id).classList.add("open");
  const hide = (id) => $(id).classList.remove("open");
  const notify = (message) => { $("toast").textContent = message; $("toast").classList.add("show"); setTimeout(() => $("toast").classList.remove("show"), 2600); };
  const headers = () => ({ "Authorization": "Bearer " + accessToken, "Content-Type": "application/json" });
  const setConnected = (user) => {
    $("sideUser").textContent = user.name;
    $("sideRole").textContent = user.role;
    $("connectionBtn").textContent = "Connected · " + user.name.split(" ")[0];
    $("newClient").disabled = false;
    $("searchInput").disabled = false; $("statusFilter").disabled = false; $("refreshBtn").disabled = false;
    $("tableState").textContent = "CONNECTED";
    $("tableState").style.color = "#39764c";
  };
  async function request(path, options = {}) {
    let response = await fetch(apiBase + path, { ...options, headers: { ...headers(), ...(options.headers || {}) } });
    if (response.status === 401 && refreshToken && !path.includes("/auth/refresh")) {
      const renewed = await fetch(apiBase + "/api/v1/auth/refresh", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken }) });
      if (renewed.ok) { const tokens = await renewed.json(); accessToken = tokens.accessToken; refreshToken = tokens.refreshToken; response = await fetch(apiBase + path, { ...options, headers: { ...headers(), ...(options.headers || {}) } }); }
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || data.error || "Request failed (" + response.status + ")");
    return data;
  }
  function setLoading(message) { $("clientRows").innerHTML = '<tr><td colspan="6" class="empty"><b>' + message + '</b></td></tr>'; }
  function safe(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }
  async function loadClients() {
    if (!accessToken) return;
    setLoading("Loading client records…");
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    const search = $("searchInput").value.trim();
    const status = $("statusFilter").value;
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    try {
      const result = await request("/api/v1/clients?" + params.toString());
      totalPages = Math.max(1, result.pagination.pages);
      $("navCount").textContent = result.pagination.total;
      $("totalClients").textContent = result.pagination.total;
      $("shownClients").textContent = result.items.length;
      $("activeClients").textContent = result.items.filter(x => x.status === "ACTIVE").length;
      $("inactiveClients").textContent = result.items.filter(x => x.status === "INACTIVE").length;
      $("resultText").textContent = "Showing " + (result.items.length ? (page - 1) * pageSize + 1 : 0) + "–" + ((page - 1) * pageSize + result.items.length) + " of " + result.pagination.total + " clients";
      $("prevPage").disabled = page <= 1; $("nextPage").disabled = page >= totalPages;
      if (!result.items.length) { setLoading("No matching client records found."); return; }
      $("clientRows").innerHTML = result.items.map(client => '<tr><td><strong>' + safe(client.legalName) + '</strong><small>' + safe(client.email || client.phone || "No contact details") + '</small></td><td>' + safe(client.clientCode) + '</td><td>' + safe(client.panNumber || "—") + '</td><td>' + safe(client.industry || "—") + '</td><td><span class="status ' + safe(client.status) + '">' + safe(client.status) + '</span></td><td>' + new Date(client.createdAt).toLocaleDateString() + '</td></tr>').join("");
    } catch (error) { setLoading("Unable to load records: " + error.message); notify(error.message); }
  }
  $("connectionBtn").addEventListener("click", () => show("connectModal"));
  $("emptyConnect").addEventListener("click", () => show("connectModal"));
  $("newClient").addEventListener("click", () => { $("clientError").textContent = ""; $("clientForm").reset(); show("clientModal"); });
  $("dismissNotice").addEventListener("click", () => document.querySelector(".notice").remove());
  document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => hide(button.dataset.close)));
  document.querySelectorAll(".modal-backdrop").forEach(backdrop => backdrop.addEventListener("click", e => { if (e.target === backdrop) hide(backdrop.id); }));
  $("loginForm").addEventListener("submit", async e => {
    e.preventDefault(); $("loginError").textContent = ""; $("loginBtn").disabled = true; $("loginBtn").textContent = "Connecting…";
    apiBase = $("apiUrl").value.trim().replace(/\/$/, "");
    try {
      const response = await fetch(apiBase + "/api/v1/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: $("email").value.trim(), password: $("password").value }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.error || "Could not sign in (" + response.status + ")");
      accessToken = data.accessToken; refreshToken = data.refreshToken || "";
      setConnected(data.user); hide("connectModal"); page = 1; await loadClients(); notify("Connected to NexaFirm API.");
      $("password").value = "";
    } catch (error) { $("loginError").textContent = error.message + ". Check the API URL, server status and CORS origin."; }
    finally { $("loginBtn").disabled = false; $("loginBtn").textContent = "Connect & sign in"; }
  });
  $("clientForm").addEventListener("submit", async e => {
    e.preventDefault(); $("clientError").textContent = ""; $("saveClient").disabled = true; $("saveClient").textContent = "Saving…";
    const form = new FormData(e.currentTarget); const body = Object.fromEntries(form.entries());
    Object.keys(body).forEach(key => { if (!body[key]) delete body[key]; });
    try { await request("/api/v1/clients", { method: "POST", body: JSON.stringify(body) }); hide("clientModal"); page = 1; $("searchInput").value = ""; $("statusFilter").value = ""; await loadClients(); notify("Client record created."); }
    catch (error) { $("clientError").textContent = error.message; }
    finally { $("saveClient").disabled = false; $("saveClient").textContent = "Save client"; }
  });
  $("refreshBtn").addEventListener("click", loadClients);
  $("statusFilter").addEventListener("change", () => { page = 1; loadClients(); });
  $("searchInput").addEventListener("input", () => { clearTimeout(debounce); debounce = setTimeout(() => { page = 1; loadClients(); }, 350); });
  $("prevPage").addEventListener("click", () => { if (page > 1) { page--; loadClients(); } });
  $("nextPage").addEventListener("click", () => { if (page < totalPages) { page++; loadClients(); } });
  show("connectModal");
})();