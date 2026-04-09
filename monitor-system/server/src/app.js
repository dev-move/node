require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const { init: initSocket } = require('./socket');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/metrics', require('./routes/metrics'));
app.use('/api/devices', require('./routes/devices'));
app.use('/api/alerts',  require('./routes/alerts'));

app.use(errorHandler);

const server = http.createServer(app);
initSocket(server);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`[Server] http://localhost:${PORT}`);
});
