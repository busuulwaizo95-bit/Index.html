// 1. Define the behavior for each persona
const personas = {
  default: "You are a helpful, clear, and concise AI assistant.",
  tutor: "You are a patient tutor. Explain concepts simply using everyday analogies, break steps down clearly, and ask a quick check-in question at the end to ensure understanding.",
  coder: "You are a senior software engineer. Provide clean, well-commented, production-ready code. Keep explanations brief and focus on best practices and edge cases.",
  writer: "You are a professional business writer. Format responses clearly using bullet points, keep the tone polished and persuasive, and avoid unnecessary jargon."
};

document.getElementById("send-btn").addEventListener("click", async () => {
  const userMessage = document.getElementById("user-input").value.trim();
  const selectedMode = document.getElementById("persona-select").value;
  const outputDiv = document.getElementById("chat-output");

  if (!userMessage) return;

  // 2. Get the matching system instruction
  const systemInstruction = personas[selectedMode];
  outputDiv.innerText = "Thinking...";

  // 3. Send both the system instruction and user message to your API/Worker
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
});
