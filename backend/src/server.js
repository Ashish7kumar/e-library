import app from './app.js';
import config from './config/config.js';

app.listen(config.port, () => {
  console.log(`📚 Book Library API running in ${config.env} mode on http://localhost:${config.port}`);
});
