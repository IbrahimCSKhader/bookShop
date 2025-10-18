let siteName = document.querySelector(".siteName");
let siteURL = document.querySelector(".siteUrl");
let userEmail = document.querySelector(".userEmail");
let userPass = document.querySelector(".userPassword");

let btnAdd = document.querySelector(".add");
let btnReset = document.querySelector(".reset");
let btnRemoveAll = document.querySelector(".removeAll");

const regEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const regURL =
  /^(https?:\/\/)([\w-]+\.)+[\w-]+(\/[\w\-._~:/?#[\]@!$&'()*+,;=]*)?$/i;
const regPass = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
const regName = /^[\p{L}\p{N}\s\-_\.]{1,100}$/u;

btnAdd.addEventListener("click", () => {
  handleAdd();
});
btnReset.addEventListener("click", () => {
  handleReset();
});
btnRemoveAll.addEventListener("click", () => {
  handleRemoveAll();
});

function setValidityClass(inputEl, valid) {
  inputEl.classList.remove("is-valid", "is-invalid");
  if (valid === true) inputEl.classList.add("is-valid");
  else if (valid === false) inputEl.classList.add("is-invalid");
}

siteName.addEventListener("input", () => {
  const ok = regName.test(siteName.value.trim());
  setValidityClass(siteName, ok);
});
siteURL.addEventListener("input", () => {
  const ok = regURL.test(siteURL.value.trim());
  setValidityClass(siteURL, ok);
});
userEmail.addEventListener("input", () => {
  const ok = regEmail.test(userEmail.value.trim());
  setValidityClass(userEmail, ok);
});
userPass.addEventListener("input", () => {
  const ok = regPass.test(userPass.value);
  setValidityClass(userPass, ok);
});

function loadSites() {
  try {
    return JSON.parse(localStorage.getItem("sites")) || [];
  } catch {
    return [];
  }
}

function saveSites(arr) {
  try {
    localStorage.setItem("sites", JSON.stringify(arr));
    return true;
  } catch {
    return false;
  }
}

function createSiteObject() {
  return {
    name: siteName.value.trim(),
    url: siteURL.value.trim(),
    email: userEmail.value.trim(),
    password: userPass.value,
    id: Date.now(),
  };
}

function validateSite(site) {
  const errors = [];
  if (!regName.test(site.name)) errors.push("Invalid site name");
  if (!regURL.test(site.url)) errors.push("Invalid URL");
  if (!regEmail.test(site.email)) errors.push("Invalid email");
  if (!regPass.test(site.password))
    errors.push(
      "Password must be at least 8 chars and include letters and numbers"
    );
  return errors;
}

function clearForm() {
  siteName.value = "";
  siteURL.value = "";
  userEmail.value = "";
  userPass.value = "";
  [siteName, siteURL, userEmail, userPass].forEach((el) =>
    el.classList.remove("is-valid", "is-invalid")
  );
  if (btnAdd) {
    delete btnAdd.dataset.editIndex;
    btnAdd.textContent = "Add";
  }
}

function renderTable() {
  const tbody = document.getElementById("data");
  const sites = loadSites();
  const rows = sites
    .map(
      (s, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(s.name)}</td>
      <td><a href="${escapeHtml(
        s.url
      )}" target="_blank" rel="noopener">${escapeHtml(s.url)}</a></td>
      <td>${escapeHtml(s.email)}</td>
      <td>${maskPassword(s.password)}</td>
      <td>
        <button class="btn btn-sm btn-primary edit" data-index="${i}">Edit</button>
        <button class="btn btn-sm btn-danger ms-1 delete" data-id="${
          s.id
        }">Delete</button>
        <input type="hidden" class="row-index" value="${i}">
      </td>
    </tr>
  `
    )
    .join("");
  tbody.innerHTML = rows;
}

function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function maskPassword(pw) {
  if (!pw) return "";
  return "*".repeat(Math.min(pw.length, 8));
}

function handleAdd() {
  const site = createSiteObject();
  const errors = validateSite(site);
  if (errors.length) {
    alert(errors.join("\n"));
    return;
  }
  const sites = loadSites();
  const editIdx =
    btnAdd && btnAdd.dataset.editIndex ? Number(btnAdd.dataset.editIndex) : -1;
  if (Number.isFinite(editIdx) && editIdx >= 0 && editIdx < sites.length) {
    sites[editIdx] = { ...sites[editIdx], ...site };
  } else {
    sites.push(site);
  }
  if (!saveSites(sites)) {
    alert("Failed to save site to localStorage");
    return;
  }
  renderTable();
  clearForm();
}

function handleReset() {
  clearForm();
}

function handleRemoveAll() {
  if (!confirm("Remove ALL saved sites?")) return;
  saveSites([]);
  renderTable();
}

function removeSite(id) {
  const all = loadSites();
  const numId = Number(id);
  const sites = all.filter((s) => {
    if (!Number.isNaN(numId)) return s.id !== numId;
    return String(s.id) !== String(id);
  });
  saveSites(sites);
  renderTable();
}

document.addEventListener("DOMContentLoaded", () => {
  renderTable();
  const tbody = document.getElementById("data");
  if (!tbody) return;
  tbody.addEventListener("click", (e) => {
    const editBtn = e.target.closest("button.edit");
    if (editBtn) {
      const idx = Number(editBtn.dataset.index);
      const sites = loadSites();
      if (Number.isFinite(idx) && idx >= 0 && idx < sites.length) {
        const s = sites[idx];
        siteName.value = s.name;
        siteURL.value = s.url;
        userEmail.value = s.email;
        userPass.value = s.password;
        btnAdd.dataset.editIndex = String(idx);
        if (btnAdd) btnAdd.textContent = "Update";
        setValidityClass(siteName, regName.test(siteName.value.trim()));
        setValidityClass(siteURL, regURL.test(siteURL.value.trim()));
        setValidityClass(userEmail, regEmail.test(userEmail.value.trim()));
        setValidityClass(userPass, regPass.test(userPass.value));
      }
      return;
    }
    const delBtn = e.target.closest("button.delete");
    if (delBtn) {
      const id = delBtn.dataset.id;
      if (id) removeSite(id);
    }
  });
});
