// Replace this with your deployed Cloudflare Worker URL
const WORKER_URL = "YOUR_CLOUDFLARE_WORKER_URL_HERE";

const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatBox = document.getElementById("chatBox");
const sendBtn = document.getElementById("sendBtn");

function appendMessage(text, sender) {
  const msgDiv = document.createElement("div");
  msgDiv.classList.add("message", sender === "user" ? "user-message" : "ai-message");
  msgDiv.textContent = text;
  chatBox.appendChild(msgDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msgDiv;
}

async function askAI(prompt) {
  if (!WORKER_URL || WORKER_URL === "YOUR_CLOUDFLARE_WORKER_URL_HERE") {
    return "Setup required: Please paste your Cloudflare Worker URL into script.js.";
  }

  try {
    const response = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();
    return data.reply || "No answer returned from AI.";
  } catch (error) {
    console.error("AI Request Error:", error);
    return "Error: Could not connect to the AI server. Check your Worker URL and try again.";
  }
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = userInput.value.trim();
  if (!question) return;

  appendMessage(question, "user");
  userInput.value = "";
  userInput.disabled = true;
  sendBtn.disabled = true;

  const loadingMsg = appendMessage("Thinking...", "ai");
  const answer = await askAI(question);

  loadingMsg.textContent = answer;
  userInput.disabled = false;
  sendBtn.disabled = false;
  userInput.focus();
});
