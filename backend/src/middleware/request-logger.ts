export const requestLogger: RequestHandler = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    logger.info('request', { method: req.method, url: req.originalUrl, status: res.statusCode, ms: Date.now() - start });
  });
  next();
};