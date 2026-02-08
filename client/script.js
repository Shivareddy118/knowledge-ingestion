/* Upload Form */
const form = document.getElementById("uploadForm");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append(
      "pdf",
      document.querySelector("input[type=file]").files[0]
    );

    const res = await fetch("/upload", {
      method: "POST",
      body: formData
    });

    const data = await res.json();
    alert(data.message);
  });
}

/* Chat */
async function ask() {
  const input = document.getElementById("query");
  const chatBox = document.getElementById("chatBox");
  const question = input.value;

  if (!question) return;

  chatBox.innerHTML += `<div class="user-msg">${question}</div>`;
  input.value = "";

  const res = await fetch(`/chat?q=${question}`);
  const data = await res.json();

  chatBox.innerHTML += `<div class="bot-msg">${data.answer}</div>`;
  chatBox.scrollTop = chatBox.scrollHeight;
}
