import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db.js';
import faqRetriever from '../services/faqRetriever.js';
import { queryLLM } from '../services/llmAdapter.js'; // New LLM adapter

const router = express.Router();

// --------------------------
// 1️⃣ Create new session
// --------------------------
router.post('/', (req, res) => {
    const sessionId = uuidv4();
    const userId = req.body.user_id || 'anonymous';
    const createdAt = new Date().toISOString();

    db.prepare(
        'INSERT INTO sessions (session_id, user_id, created_at) VALUES (?, ?, ?)'
    ).run(sessionId, userId, createdAt);

    res.json({ session_id: sessionId });
});

// --------------------------
// 2️⃣ Post message to session
// --------------------------
router.post('/:sessionId/messages', async (req, res) => {
    const { sessionId } = req.params;
    const { text } = req.body;

    // Check if session exists
    const session = db.prepare('SELECT * FROM sessions WHERE session_id = ?').get(sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    // Save user message
    const userMessageId = uuidv4();
    const timestamp = new Date().toISOString();
    db.prepare(
        'INSERT INTO messages (message_id, session_id, role, text, timestamp, confidence, escalation) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(userMessageId, sessionId, 'user', text, timestamp, null, 0);

    // --- FAQ Search ---
    const topFAQs = faqRetriever.search(text, 3);
    let botText = '';
    let confidence = 'low';
    let escalation = 0;

    if (topFAQs.length > 0 && topFAQs[0].score >= 60) {
        // Use top FAQ answer
        botText = topFAQs[0].answer;
        confidence = 'high';
    } else {
        // Fallback to LLM
        try {
            const llmResp = await queryLLM(text);
            botText = llmResp.text;

            // Simple confidence heuristic
            if (botText.toLowerCase().includes("i'm not sure") || botText.toLowerCase().includes("sorry")) {
                confidence = 'low';
                escalation = 1;
                botText += " Would you like me to escalate this?";
            } else {
                confidence = 'medium';
            }
        } catch (err) {
            botText = "Error generating response. Would you like me to escalate?";
            confidence = 'low';
            escalation = 1;
        }
    }

    // Save bot message
    const botMessageId = uuidv4();
    db.prepare(
        'INSERT INTO messages (message_id, session_id, role, text, timestamp, confidence, escalation) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(botMessageId, sessionId, 'bot', botText, new Date().toISOString(), confidence, escalation);

    res.json({
        id: botMessageId,
        role: 'bot',
        text: botText,
        timestamp: new Date().toISOString(),
        confidence,
        escalation: Boolean(escalation)
    });
});

// --------------------------
// 3️⃣ Get session history
// --------------------------
router.get('/:sessionId/history', (req, res) => {
    const { sessionId } = req.params;

    const session = db.prepare('SELECT * FROM sessions WHERE session_id = ?').get(sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const messages = db.prepare('SELECT * FROM messages WHERE session_id = ? ORDER BY timestamp ASC').all(sessionId);
    res.json(messages);
});

export default router;
