import mongoose from "mongoose";
import { mongoConnectionString, mongoDatabaseName } from "./config";

if (!mongoConnectionString) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env"
  );
}

let isConnected = false;

async function connectDB() {
  if (isConnected) {
    return;
  }

  try {
    await mongoose.connect(mongoConnectionString, {
      bufferCommands: false,
      dbName: mongoDatabaseName,
    });
    isConnected = true;
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    throw error;
  }
}

export default connectDB;
