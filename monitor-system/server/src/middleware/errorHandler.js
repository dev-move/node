function errorHandler(err, req, res, next) {
  console.error(`[Error] ${req.method} ${req.path}`, err.stack || err);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
}

module.exports = errorHandler;
