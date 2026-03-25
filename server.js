import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

// 🧠 Import DB connection function
import { connectDB } from "./config/db.js";

// 🧠 Import routes
import userRoutes from "./routes/user.routes.js";


// 🧠 Step 1: Load env variables (.env)
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 🧠 Step 2: CORS middleware (frontend requests allow)
app.use(
  cors({
    origin: "http://localhost:8080", 
    credentials: true,
    methods: ["GET", "POST", "DELETE", "PUT", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);


app.use(express.json()); // JSON body parse
app.use(express.urlencoded({ extended: true })); // form data parse
app.use(cookieParser()); // cookie parse

// 🧪 Test route (debugging ke liye)
app.get("/", (req, res) => {
  res.send("Server is working 🚀");
});

// use routes
app.use("/api/v1/users", userRoutes);



// 🧠 Connect to DB
connectDB();


// 🧠 Server start
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});