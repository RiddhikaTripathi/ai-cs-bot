const faqRetriever = require('../services/faqRetriever');

const postMessage = async (req, res) => {
  const { sessionId } = req.params;
  const { message } = req.body; // user's message

  // 1. Search FAQs
  const topFAQs = faqRetriever.search(message);

  // 2. Pick best match
  let reply;
  if(topFAQs.length > 0 && topFAQs[0].score > 60) {
    reply = topFAQs[0].answer; // use top FAQ answer
  } else {
    reply = "Sorry, I couldn't find an answer. Let me escalate this."; // fallback for LLM later
  }

  // 3. Save user message and bot reply to DB (or in-memory for MVP)
  // await saveMessage(sessionId, 'user', message);
  // await saveMessage(sessionId, 'bot', reply);

  res.json({ reply, topFAQs });
};

module.exports = { postMessage };
