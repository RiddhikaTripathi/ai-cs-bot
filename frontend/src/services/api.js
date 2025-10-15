const API_BASE_URL = "http://localhost:5000/api"; // Backend URL

// Create new session
export const createSession = async (userId) => {
  const response = await fetch(`${API_BASE_URL}/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId }),
  });
  return response.json();
};

// Send message to AI bot
export const sendMessage = async (sessionId, message) => {
  const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/message`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  return response.json();
};
