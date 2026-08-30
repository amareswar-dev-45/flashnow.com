import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

// Connect to MongoDB and start HTTP server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`[Server] FlashNow Quick-Commerce Backend running at http://localhost:${PORT}`);
    console.log(`[Health] Health Endpoint: http://localhost:${PORT}/api/health`);
  });
});
