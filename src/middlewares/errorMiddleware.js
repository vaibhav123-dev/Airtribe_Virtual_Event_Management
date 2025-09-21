import HTTP_STATUS from "../constants/constant";

const routeNotFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(HTTP_STATUS.NOT_FOUND);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let message = err.message || "Something went wrong";

  // Special case for invalid MongoDB ObjectId
  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = HTTP_STATUS.NOT_FOUND;
    message = "Resource not found";
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || [],
  });
};


export default errorHandler;

export { routeNotFound, errorHandler };