// Code der Seite: die Liste der Notizen und der Button „Hinzufügen“. Die Seite spricht nur mit ihrem eigenen Server, und der spricht mit der API.
const list = document.getElementById("notes");
const status = document.getElementById("status");
const form = document.getElementById("form");
const input = document.getElementById("text");

async function load() {
  try {
    const response = await fetch("/api/notes");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const notes = await response.json();
    list.replaceChildren(...notes.map((note) => {
      const item = document.createElement("li");
      item.textContent = note.text;
      return item;
    }));
    status.textContent = "";
  } catch {
    status.textContent = "Notizen konnten nicht geladen werden";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  try {
    const response = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    input.value = "";
    await load();
  } catch {
    status.textContent = "Notiz konnte nicht gespeichert werden";
  }
});

load();
