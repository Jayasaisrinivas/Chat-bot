// backend/server.js
const express = require("express");
const cors = require("cors");
const db = require("./db");
const { generateAIReply } = require("./ai");

const app = express();
const PORT = process.env.PORT || 5000;


// Middleware
app.use(cors());
app.use(express.json());

// Utility: get all messages
function getAllMessages() {
  return new Promise((resolve, reject) => {
    db.all(
      "SELECT id, role, content, created_at FROM messages ORDER BY created_at ASC",
      (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      }
    );
  });
}

// Utility: insert message
function insertMessage(role, content) {
  return new Promise((resolve, reject) => {
    const query = `
      INSERT INTO messages (role, content)
      VALUES (?, ?)
    `;
    db.run(query, [role, content], function (err) {
      if (err) return reject(err);
      resolve({
        id: this.lastID,
        role,
        content,
        // For simplicity; DB has created_at default too
        created_at: new Date().toISOString()
      });
    });
  });
}

/**
 * GET /api/messages
 * Returns full chat history
 */
app.get("/api/messages", async (req, res) => {
  try {
    const messages = await getAllMessages();
    res.json(messages);
  } catch (err) {
    console.error("Error fetching messages:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * POST /api/messages
 * Body: { content: string }
 * 1. Save user message
 * 2. Build history
 * 3. Get AI reply
 * 4. Save AI message
 * 5. Return full conversation
 */
app.post("/api/messages", async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: "Content is required" });
    }

    // 1. Insert user message
    await insertMessage("user", content.trim());

    // 2. Get updated history
    const history = await getAllMessages();

    // 3. Generate AI reply based on history
    const aiText = await generateAIReply(history);

    // 4. Insert AI message
    await insertMessage("assistant", aiText);

    // 5. Get final updated history and return
    const finalHistory = await getAllMessages();
    res.json(finalHistory);
  } catch (err) {
    console.error("Error in POST /api/messages:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
