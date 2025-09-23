import User from "../models/user.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import userValidationSchema from "../validations/user.validation.js";
import HTTP_STATUS from "../constants/constant.js";

const generateToken = async (userId, next) => {
  try {
    const user = await User.findById(userId);

    const token = await user.generateAccessToken();
  
    
    return token;
  } catch (error) {
    next(error);
  }
};

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const { error } = userValidationSchema.validateAsync({
      name,
      email,
      password,
    });

    if (error) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, error.details[0].message);
    }

    const userExist = await User.findOne({ email });

    if (userExist) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "User already exits");
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    if (user) {
      delete user.password;
      res
        .status(HTTP_STATUS.CREATED)
        .json(
          new ApiResponse(HTTP_STATUS.CREATED, { user: user }, "User registered successfully")
        );
    } else {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid user");
    }
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    await userValidationSchema.validateAsync({
      email,
      password,
    });

    const user = await User.findOne({ email });

    if (!user) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "User does not exist, please register");
    }

    const isPasswordValid = await user.matchPassword(password);

    if (!isPasswordValid) {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid credientials");
    }

    if (user) {
      let token = await generateToken(user._id, next);

      delete user.password;

      user.token = token;

      res.status(HTTP_STATUS.CREATED).json(
        new ApiResponse(
          HTTP_STATUS.CREATED,
          {
            user: user,
            token,
          },
          "User registered successfully"
        )
      );
    } else {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid email or password");
    }
  } catch (error) {
    next(error);
  }
};
