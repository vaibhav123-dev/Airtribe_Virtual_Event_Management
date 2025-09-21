import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose, { Schema } from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const userSchema = new Schema({
  name: { type: String, required : true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required : true},
  role: {
    type: String,
    enum: ["organizer", "attendee"],
    default: "attendee",
  },
});


userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      role: this.role
    },
    process.env.TOKEN_SECRET,
    {
      expiresIn: process.env.TOKEN_EXPIRY,
    }
  );
};


const User = mongoose.model('User', userSchema)

export default User