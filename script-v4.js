// 1. Define built-in persona behaviors
const personas = {
  default: "You are a helpful, clear, and concise AI assistant.",
  tutor: "You are a patient tutor. Explain concepts simply using everyday analogies, break steps down clearly, and ask a quick check-in question at the end to ensure understanding.",
  coder: "You are a senior software engineer. Provide clean, well-commented, production-ready code. Keep explanations brief and focus on best practices and edge cases.",
  writer: "You are a professional business writer. Format responses clearly using bullet points, keep the tone polished and persuasive, and avoid unnecessary jargon."
};

let currentPersona = "default";

const personaButtons = document.querySelectorAll(".persona-btn");
const customPanel = document.getElementById("custom-persona-panel");
const customInstructionInput = document.getElementById("custom-instruction");
const userInput = document.getElementById("user-input");

// 2. Load any saved custom instruction from localStorage
const savedCustomInstruction = localStorage.getItem("custom_ai_instruction");
if (savedCustomInstruction) {
  customInstructionInput.value = savedCustomInstruction;
}

// Save custom instruction automatically as the user types
customInstructionInput.addEventListener("input", () => {
  localStorage.setItem("custom_ai_instruction", customInstructionInput.value);
});

// 3. Handle persona button clicks and toggle custom panel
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

// 4. Auto-expand textarea height as user types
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

// 5. Send message function
async function sendMessage() {
  const userMessage = userInput.value.trim();
  const outputDiv = document.getElementById("chat-output");

  if (!userMessage) return;

  // Clear input and reset height immediately
  userInput.value = "";
  adjustTextareaHeight();

  // Determine which system instruction to use
  let systemInstruction = personas[currentPersona];
  if (currentPersona === "custom") {
    const customText = customInstructionInput.value.trim();
    systemInstruction = customText || personas.default;
  }

  outputDiv.innerText = "Thinking...";

  try {
    const response = await fetch("YOUR_CLOUDFLARE_WORKER_OR_API_URL", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: systemInstruction,
        prompt: userMessage
      })
    });

    const data = await response.json();
    outputDiv.innerText = data.reply;
  } catch (error) {
    console.error("Error fetching AI response:", error);
    outputDiv.innerText = "Error: Could not reach the AI service.";
  }
}

document.getElementById("send-btn").addEventListener("click", sendMessage);

// Submit on Enter, insert newline on Shift + Enter
userInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});
