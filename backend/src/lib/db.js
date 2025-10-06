import mongoose from "mongoose";

export const connectDB = async () => {
  const URL = process.env.MONGODB_URI;
  console.log(URL);

  try {
    const conn = await mongoose.connect(URL);
    console.log("Connected to MongoDB on " + conn.connection.host);
  } catch (error) {
    console.log("Failed to connect to MongoDB on " + error.message);
  }
};
