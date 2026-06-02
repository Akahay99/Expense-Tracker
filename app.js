let currentUser = null;

const bcrypt = require("bcryptjs");
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const User = require("./model/user");
const Expense = require("./model/expense");

const app = express();

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  }),
);

mongoose
  .connect("mongodb://localhost:27017/Expense")
  .then(() => console.log("MongoDB connected"))
  .catch((error) => console.log(error));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "register.html"));
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.post("/register", async (req, res) => {
  try {
    const existingUser = await User.findOne({
      username: req.body.username,
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Username already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const user = new User({
      username: req.body.username,
      password: hashedPassword,
    });

    await user.save();

    res.json({
      message: "User registered successfully",
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

app.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({
      username: req.body.username,
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid Credentials",
      });
    }

    const match = await bcrypt.compare(req.body.password, user.password);

    if (!match) {
      return res.status(401).json({
        message: "Invalid Credentials",
      });
    }

    currentUser = user;

    res.json({
      message: "Login successful",
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

app.post("/add-expense", async (req, res) => {
  try {
    if (!currentUser) {
      return res.status(401).send("Please login first");
    }

    const expense = new Expense({
      item: req.body.item,
      amount: req.body.amount,
      category: req.body.category,
      userId: currentUser._id,
    });

    await expense.save();

    res.send("Expense saved!");
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

app.get("/expense", async (req, res) => {
  try {
    if (!currentUser) {
      return res.status(401).send("Please login first");
    }

    const expenses = await Expense.find({
      userId: currentUser._id,
    });

    res.json(expenses);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

app.put("/expense/:id", async (req, res) => {
  try {
    await Expense.findByIdAndUpdate(req.params.id, req.body);

    res.json({
      message: "Expense updated",
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

app.delete("/expense/:id", async (req, res) => {
  try {
    await Expense.findByIdAndDelete(req.params.id);

    res.json({
      message: "Expense deleted",
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

app.get("/expense/total", async (req, res) => {
  try {
    if (!currentUser) {
      return res.status(401).json({
        message: "Please login first",
      });
    }

    const expenses = await Expense.find({
      userId: currentUser._id,
    });

    let total = 0;

    for (let expense of expenses) {
      total += expense.amount;
    }

    res.json({
      total,
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

app.get("/expense/category-summary", async (req, res) => {
  try {
    if (!currentUser) {
      return res.status(401).json({
        message: "Please login first",
      });
    }

    const expenses = await Expense.find({
      userId: currentUser._id,
    });

    const summary = {};

    for (let expense of expenses) {
      if (!summary[expense.category]) {
        summary[expense.category] = 0;
      }

      summary[expense.category] += expense.amount;
    }

    res.json(summary);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

app.listen(3000, () => {
  console.log("Server is connected");
});
