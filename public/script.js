
const chatBox = document.getElementById("chat-box");
const input = document.getElementById("message");
const sendBtn = document.getElementById("send-btn");

let messages = [];

async function sendMessage() {
    const question = input.value.trim();

    if (!question) {
        alert("Please enter a question!");
        return;
    }

    addMessage(question, "user");
    messages.push({ role: "user", content: question });

    input.value = "";
    sendBtn.disabled = true;
    sendBtn.textContent = "Thinking...";

    const loading = addMessage("Thinking...", "bot");

    try {
        console.log("Sending question to server:", question);

        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ messages })
        });

        const data = await response.json();

        console.log("Server response:", data);

        if (!response.ok) {
            throw new Error(data.reply || "Server error");
        }

        loading.textContent = data.reply;

        messages.push({
            role: "assistant",
            content: data.reply
        });

    } catch (error) {
        console.error("Error:", error);
        loading.textContent = "Error: " + error.message;
        messages.pop();

    } finally {
        sendBtn.disabled = false;
        sendBtn.textContent = "Send ➤";
        input.focus();
    }
}

function addMessage(text, sender) {
    const div = document.createElement("div");
    div.className = "message " + sender;
    div.textContent = text;

    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;

    return div;
}

sendBtn.addEventListener("click", sendMessage);

input.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        sendMessage();
    }
});
