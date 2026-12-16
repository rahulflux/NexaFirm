(() => {
  const toast = document.getElementById("toast");
  let toastTimer;
  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }
  document.getElementById("newTask").addEventListener("click", () => {
    const title = window.prompt("Enter a task title for the demo:");
    if (!title || !title.trim()) return;
    const item = document.createElement("label");
    item.className = "task";
    const input = document.createElement("input");
    input.type = "checkbox";
    const text = document.createElement("span");
    const strong = document.createElement("strong");
    strong.textContent = title.trim();
    const small = document.createElement("small");
    small.textContent = "Demo workspace · Just now";
    text.append(strong, small);
    const tag = document.createElement("em");
    tag.className = "tag blue-tag";
    tag.textContent = "New";
    item.append(input, text, tag);
    document.getElementById("taskList").prepend(item);
    notify("Demo task added. Connect the API to persist real tasks.");
  });
  document.querySelectorAll(".nav-item, .module-grid a").forEach(link => {
    link.addEventListener("click", event => {
      const target = link.getAttribute("href");
      if (target && target !== "#overview") {
        event.preventDefault();
        notify(link.textContent.trim() + " module is represented in this UI preview; its production workflow is not connected yet.");
      }
    });
  });
  document.querySelectorAll(".task input").forEach(input => {
    input.addEventListener("change", () => {
      const label = input.closest(".task");
      label.style.opacity = input.checked ? ".48" : "1";
      notify(input.checked ? "Task marked complete in this demo." : "Task reopened in this demo.");
    });
  });
})();