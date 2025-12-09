require("dotenv").config();
const express = require("express");
const connectDB = require("./config/dbCon");
const cookieParser = require("cookie-parser");
const path = require("path");
const morgan = require("morgan");
const session = require("express-session");
const flash = require("connect-flash");
const expressLayouts = require("express-ejs-layouts");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");

const app = express();
app.use(morgan("dev"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(expressLayouts);
app.set("layout", "layout");

//session for flash
app.use(
  session({
    secret: process.env.SESSION_SECRET || "supersecret1234",
    resave: false,
    saveUninitialized: false,
  })
);
app.use(flash());

//global variables for all views
app.use((req, res, next) => {
  res.locals.success_msg = req.flash("success_msg");
  res.locals.error_msg = req.flash("error_msg");
  res.locals.title = "Project Management App";
  next();
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

// MongoDB
connectDB();

// Routes
app.use("/", authRoutes);
app.use("/admin", adminRoutes);
app.use("/user", userRoutes);
app.use("/project", projectRoutes);

// Home route
app.get("/", (req, res) =>
  res.render("home", { title: "TaskFlow Management App" })
);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`)
);
