import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sessionRoutes from './routes/sessions.js'; // Must match the path

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ---- Mount sessions router ----
app.use('/api/sessions', sessionRoutes);

// Health check
app.get('/', (req, res) => res.send('AI Customer Support Bot backend running'));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
