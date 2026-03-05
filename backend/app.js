const express = require("express");
require("dotenv").config();
const cors = require("cors");
const {asyncHandler} = require("./middleware/asyncErorrHandeler");
const {sqlError} = require("./middleware/sqlErrorHandler");
const authRouter = require("./routes/authRoutes");
const personalCardardRouter = require("./routes/personalCardRoutes");
const googleCardardRouter = require("./routes/googleCardRoutes");
const sequelize = require("./config/connectDB");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("uploads"));

app.get("/api/ping", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/pcard", personalCardardRouter);
app.use("/api/gcard", googleCardardRouter);

// Catch-all for unknown routes
app.use((req, res, next) => {
  res.status(404).json({ msg: "Route not found" });
});
// Error Middleware
app.use(sqlError);
const PORT  = process.env.PORT;
 app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
sequelize.authenticate()
  .then(() => {
    console.log("DB Connected");
  })
  .catch((err) => console.log("DB Connection Error:", err));
