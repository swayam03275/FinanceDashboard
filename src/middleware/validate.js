const validate =
  (schema, source = "body") =>
  (req, res, next) => {
    const parsed = schema.parse(req[source]);
    if (source === "query") {
      req.validated = req.validated || {};
      req.validated.query = parsed;
    } else {
      req[source] = parsed;
    }
    next();
  };

export default validate;
