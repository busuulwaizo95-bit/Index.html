// 1. Define built-in persona behaviors
const personas = {
  default: "You are a helpful, clear, and concise AI assistant.",
  tutor: "You are a patient tutor. Explain concepts simply using everyday analogies, break steps down clearly, and ask a quick check-in question at the end to ensure understanding.",
  coder: "You are a senior software engineer. Provide clean, well-commented, production-ready code. Keep explanations brief and focus on best practices and edge cases.",
  writer: "You are a professional business writer. Format responses clearly using bullet points, keep the tone polished and persuasive, and avoid unnecessary jargon."
};

let currentPersona = "default";

// Stores conversation turns in Gemini API format: [{ role: "user"|"model", parts: [{ text: "..." }] }]
let conversationHistory = [];

const personaButtons = document.querySelectorAll(".persona-btn");
const customPanel = document.getElementById("custom-persona-panel");
const customInstructionInput = document.getElementById("custom-instruction");
const userInput = document.getElementById("user-input");
const chatHistoryDiv = document.getElementById("chat-history");

// 2. Load saved custom instruction from localStorage
const savedCustomInstruction = localStorage.getItem("custom_ai_instruction");
if (savedCustomInstruction) {
  customInstructionInput.value = savedCustomInstruction;
}

customInstructionInput.addEventListener("input", () => {
  localStorage.setItem("custom_ai_instruction", customInstructionInput.value);
});

// 3. Handle persona button clicks
personaButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    personaButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentPersona = btn.getAttribute("data-persona");

    if (currentPersona === "custom") {
      customPanel.classList.remove("hidden");
      customInstructionInput.focus();
    } else {
      customPanel.classList.add("hidden");
    }
  });
});

// 4. Auto-expand textarea height
function adjustTextareaHeight() {
  userInput.style.height = "auto";
  const maxHeight = 150;
  if (userInput.scrollHeight > maxHeight) {
    userInput.style.height = maxHeight + "px";
    userInput.style.overflowY = "auto";
  } else {
    userInput.style.height = userInput.scrollHeight + "px";
    userInput.style.overflowY = "hidden";
  }
}

userInput.addEventListener("input", adjustTextareaHeight);

// 5. Render a message bubble in the chat window
function appendMessageBubble(role, text, isTemp = false) {
  const bubble = document.createElement("div");
  bubble.classList.add("message", role === "user" ? "user-message" : "model-message");
  if (isTemp) {
    bubble.classList.add("typing-indicator");
    bubble.id = "temp-typing-bubble";
  }
  bubble.innerText = text;
  chatHistoryDiv.appendChild(bubble);
  chatHistoryDiv.scrollTop = chatHistoryDiv.scrollHeight;
  return bubble;
}

// 6. Clear chat history
document.getElementById("clear-btn").addEventListener("click", () => {
  conversationHistory = [];
  chatHistoryDiv.innerHTML = "";
});

// 7. Send message with full conversation memory
async function sendMessage() {
  const userMessage = userInput.value.trim();
  if (!userMessage) return;

  // Clear input and reset height
  userInput.value = "";
  adjustTextareaHeight();

  // Add user message to UI and conversation history
  appendMessageBubble("user", userMessage);
  conversationHistory.push({
    role: "user",
    parts: [{ text: userMessage }]
  });

  // Determine active system instruction
  let systemInstruction = personas[currentPersona];
  if (currentPersona === "custom") {
    const customText = customInstructionInput.value.trim();
    systemInstruction = customText || personas.default;
  }

  const typingBubble = appendMessageBubble("model", "Thinking...", true);

  try {
    const response = await fetch("YOUR_CLOUDFLARE_WORKER_OR_API_URL", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: systemInstruction,
        contents: conversationHistory
      })
    });

    const data = await response.json();
    const replyText = data.reply || "No response received.";

    // Replace typing indicator with actual response
    typingBubble.remove();
    appendMessageBubble("model", replyText);

    // Save AI reply to conversation history for future turns
    conversationHistory.push({
      role: "model",
      parts: [{ text: replyText }]
    });
  } catch (error) {
    console.error("Error fetching AI response:", error);
    typingBubble.remove();
    appendMessageBubble("model", "Error: Could not reach the AI service.");
    // Remove failed user message from history so turns stay alternating
    conversationHistory.pop();
  }
}

document.getElementById("send-btn").addEventListener("click", sendMessage);

userInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});
