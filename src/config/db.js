import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const mongo_uri = process.env.MONGO_URI;


const connect = async () => {
  await mongoose.connect(mongo_uri);
  console.log("DB conected successfully");
};

export default connect;
