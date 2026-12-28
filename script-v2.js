// Replace this with your deployed Cloudflare Worker URL
const WORKER_URL = "YOUR_CLOUDFLARE_WORKER_URL_HERE";

const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatBox = document.getElementById("chatBox");
const sendBtn = document.getElementById("sendBtn");
const clearChatBtn = document.getElementById("clearChatBtn");
const promptChips = document.querySelectorAll(".prompt-chip");

// Stores conversation history for context-aware replies
let chatHistory = [];

function appendMessage(text, sender, includeCopy = false) {
  const msgDiv = document.createElement("div");
  msgDiv.classList.add("message", sender === "user" ? "user-message" : "ai-message");

  const contentDiv = document.createElement("div");
  contentDiv.classList.add("msg-content");
  contentDiv.textContent = text;
  msgDiv.appendChild(contentDiv);

  if (includeCopy) {
    const copyBtn = document.createElement("button");
    copyBtn.classList.add("copy-btn");
    copyBtn.textContent = "Copy";
    copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(contentDiv.textContent);
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
    });
    msgDiv.appendChild(copyBtn);
  }

  chatBox.appendChild(msgDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
  return contentDiv;
}

async function askAI(prompt) {
  if (!WORKER_URL || WORKER_URL === "YOUR_CLOUDFLARE_WORKER_URL_HERE") {
    return "Setup required: Please paste your Cloudflare Worker URL into script.js.";
  }

  // Send recent history along with the new prompt
  chatHistory.push({ role: "user", text: prompt });

  try {
    const response = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, history: chatHistory })
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();
    const reply = data.reply || "No answer returned from AI.";
    chatHistory.push({ role: "model", text: reply });
    return reply;
  } catch (error) {
    console.error("AI Request Error:", error);
    return "Error: Could not connect to the AI server. Check your Worker URL and try again.";
  }
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = userInput.value.trim();
  if (!question) return;

  appendMessage(question, "user", false);
  userInput.value = "";
  userInput.disabled = true;
  sendBtn.disabled = true;

  const loadingContent = appendMessage("Thinking...", "ai", true);
  const answer = await askAI(question);

  loadingContent.textContent = answer;
  chatBox.scrollTop = chatBox.scrollHeight;
  userInput.disabled = false;
  sendBtn.disabled = false;
  userInput.focus();
});

// Quick prompt buttons
promptChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    userInput.value = chip.getAttribute("data-prompt");
    userInput.focus();
  });
});

// Clear conversation history
clearChatBtn.addEventListener("click", () => {
  chatHistory = [];
  chatBox.innerHTML = "";
  appendMessage("Conversation cleared. Ask me a new question!", "ai", false);
});
