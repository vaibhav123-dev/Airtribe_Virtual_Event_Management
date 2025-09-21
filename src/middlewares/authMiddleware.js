import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import HTTP_STATUS from "../constants/constant.js";

const verifyJWT = async (req, res, next) => {
  try {
    const token =
      req.cookies?.token ||
      req?.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Unauthorized request");
    }
    const decodedToken = await jwt.verify(token, process.env.TOKEN_SECRET);

    const user = await User.findById(decodedToken?._id);

    if (!user) {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid Access Token");
    }

    req.user = user;
    next();
  } catch (error) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      error?.message || "Invalid Access Token"
    );
  }
};

const isOrganizer = (req, res, next) => {
  if (req?.user?.role === "organizer") {
    next();
  } else {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, "Access not allowed");
  }
};

export { verifyJWT, isOrganizer };
