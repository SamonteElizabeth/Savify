import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const db = new Database("savify.db");
db.pragma('foreign_keys = ON');
const JWT_SECRET = process.env.JWT_SECRET || "savify-secret-key";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT DEFAULT 'User',
    pin TEXT NOT NULL,
    currency TEXT DEFAULT 'PHP',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS income (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    source TEXT NOT NULL,
    date DATE NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    category TEXT NOT NULL,
    date DATE NOT NULL,
    payment_type TEXT NOT NULL,
    notes TEXT,
    savings_id INTEGER,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (savings_id) REFERENCES budget_goals (id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS budgets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    budget_name TEXT NOT NULL,
    available_amount REAL NOT NULL,
    category TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS lent_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    borrower_name TEXT NOT NULL,
    amount REAL NOT NULL,
    due_date DATE NOT NULL,
    status TEXT DEFAULT 'Pending',
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lent_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    payment_date DATE NOT NULL,
    FOREIGN KEY (lent_id) REFERENCES lent_records (id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    tag TEXT NOT NULL,
    is_pinned INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS calendar_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    event_type TEXT NOT NULL,
    date DATE NOT NULL,
    description TEXT,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  );
`);

  // Add savings_id column to expenses if it doesn't exist
  try {
    db.exec(`ALTER TABLE expenses ADD COLUMN savings_id INTEGER`);
  } catch (e) {
    // Column might already exist
  }

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Middleware to verify JWT
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: "Unauthorized" });

    jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
      if (err) return res.status(403).json({ error: "Forbidden" });
      
      // Verify user still exists in DB (prevents FK errors if user was dropped)
      const user = db.prepare("SELECT id, name FROM users WHERE id = ?").get(decoded.id) as any;
      if (!user) return res.status(401).json({ error: "User no longer exists" });
      
      req.user = user;
      next();
    });
  };

  // Auth Routes
  app.get("/api/auth/status", (req, res) => {
    const user = db.prepare("SELECT id FROM users LIMIT 1").get();
    res.json({ isSet: !!user });
  });

  app.post("/api/auth/login", async (req, res) => {
    const { pin } = req.body;
    const user: any = db.prepare("SELECT * FROM users LIMIT 1").get();
    
    if (!user) {
      // First time setup
      const hashedPin = await bcrypt.hash(pin, 10);
      const info = db.prepare("INSERT INTO users (pin) VALUES (?)").run(hashedPin);
      const token = jwt.sign({ id: info.lastInsertRowid, name: 'User' }, JWT_SECRET);
      return res.json({ token, user: { id: info.lastInsertRowid, name: 'User' } });
    }

    if (await bcrypt.compare(pin, user.pin)) {
      const token = jwt.sign({ id: user.id, name: user.name }, JWT_SECRET);
      res.json({ token, user: { id: user.id, name: user.name } });
    } else {
      res.status(401).json({ error: "Invalid PIN" });
    }
  });

  // Dashboard Summary
  app.get("/api/dashboard", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const month = req.query.month || new Date().toISOString().slice(0, 7); // YYYY-MM

    const income = db.prepare("SELECT SUM(amount) as total FROM income WHERE user_id = ? AND strftime('%Y-%m', date) = ?").get(userId, month) as any;
    const expenses = db.prepare("SELECT SUM(amount) as total FROM expenses WHERE user_id = ? AND strftime('%Y-%m', date) = ?").get(userId, month) as any;
    const budgets = db.prepare("SELECT SUM(spent_amount) as total FROM budgets WHERE user_id = ?").get(userId) as any;
    const lent = db.prepare("SELECT SUM(amount) as total FROM lent_records WHERE user_id = ? AND status != 'Paid'").get(userId) as any;
    
    const categoryBreakdown = db.prepare("SELECT category, SUM(amount) as total FROM expenses WHERE user_id = ? AND strftime('%Y-%m', date) = ? GROUP BY category").all(userId, month);
    
    const calendarSummary = db.prepare("SELECT event_type, COUNT(*) as count FROM calendar_events WHERE user_id = ? AND strftime('%Y-%m', date) = ? GROUP BY event_type").all(userId, month);

    res.json({
      totalIncome: income?.total || 0,
      totalExpenses: expenses?.total || 0,
      totalBudgets: budgets?.total || 0,
      totalLent: lent?.total || 0,
      categoryBreakdown,
      calendarSummary
    });
  });

  // Income Routes
  app.get("/api/income", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const data = db.prepare("SELECT * FROM income WHERE user_id = ? ORDER BY date DESC").all(userId);
    res.json(data);
  });

  app.post("/api/income", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const { amount, source, date } = req.body;
    db.prepare("INSERT INTO income (user_id, amount, source, date) VALUES (?, ?, ?, ?)").run(userId, amount, source, date);
    res.json({ success: true });
  });

  app.delete("/api/income/:id", authenticateToken, (req: any, res) => {
    db.prepare("DELETE FROM income WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
    res.json({ success: true });
  });

  // Expense Routes
  app.get("/api/expenses", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const month = req.query.month;
    let query = "SELECT * FROM expenses WHERE user_id = ?";
    let params = [userId];
    if (month) {
      query += " AND strftime('%Y-%m', date) = ?";
      params.push(month);
    }
    query += " ORDER BY date DESC";
    const data = db.prepare(query).all(...params);
    res.json(data);
  });

  app.post("/api/expenses", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const { amount, category, date, payment_type, notes, savings_id } = req.body;
    const insert = db.prepare("INSERT INTO expenses (user_id, amount, category, date, payment_type, notes, savings_id) VALUES (?, ?, ?, ?, ?, ?, ?)");
    const result = insert.run(userId, amount, category, date, payment_type, notes, savings_id || null);
    
    // If savings_id is provided, deduct from budget available_amount
    if (savings_id) {
      db.prepare("UPDATE budgets SET available_amount = available_amount - ? WHERE id = ? AND user_id = ?").run(amount, savings_id, userId);
    }
    
    res.json({ success: true });
  });

  app.delete("/api/expenses/:id", authenticateToken, (req: any, res) => {
    const expenseId = req.params.id;
    const userId = req.user.id;
    
    // Get the expense data before deleting
    const expense = db.prepare("SELECT amount, savings_id FROM expenses WHERE id = ? AND user_id = ?").get(expenseId, userId);
    
    if (expense) {
      // Delete the expense
      db.prepare("DELETE FROM expenses WHERE id = ? AND user_id = ?").run(expenseId, userId);
      
      // If the expense was assigned to a budget, add the amount back to available_amount
      if (expense.savings_id) {
        db.prepare("UPDATE budgets SET available_amount = available_amount + ? WHERE id = ? AND user_id = ?").run(expense.amount, expense.savings_id, userId);
      }
    }
    
    res.json({ success: true });
  });

  // Budget Routes
  app.get("/api/budgets", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const data = db.prepare("SELECT * FROM budgets WHERE user_id = ?").all(userId);
    res.json(data);
  });

  app.post("/api/budgets", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const { budget_name, available_amount, category } = req.body;
    db.prepare("INSERT INTO budgets (user_id, budget_name, available_amount, category) VALUES (?, ?, ?, ?)").run(userId, budget_name, available_amount, category);
    res.json({ success: true });
  });

  app.patch("/api/budgets/:id", authenticateToken, (req: any, res) => {
    const { amount } = req.body;
    db.prepare("UPDATE budgets SET available_amount = available_amount - ? WHERE id = ? AND user_id = ?").run(amount, req.params.id, req.user.id);
    res.json({ success: true });
  });

  app.delete("/api/budgets/:id", authenticateToken, (req: any, res) => {
    db.prepare("DELETE FROM budgets WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
    res.json({ success: true });
  });

  // Lent Routes
  app.get("/api/lent", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const data = db.prepare("SELECT * FROM lent_records WHERE user_id = ?").all(userId);
    res.json(data);
  });

  app.post("/api/lent", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const { borrower_name, amount, due_date } = req.body;
    db.prepare("INSERT INTO lent_records (user_id, borrower_name, amount, due_date) VALUES (?, ?, ?, ?)").run(userId, borrower_name, amount, due_date);
    res.json({ success: true });
  });

  app.post("/api/lent/:id/payment", authenticateToken, (req: any, res) => {
    const { amount, date } = req.body;
    const userId = req.user.id;

    // Verify record belongs to user
    const record = db.prepare("SELECT id, amount FROM lent_records WHERE id = ? AND user_id = ?").get(req.params.id, userId) as any;
    if (!record) return res.status(404).json({ error: "Record not found" });

    db.prepare("INSERT INTO payments (lent_id, amount, payment_date) VALUES (?, ?, ?)").run(req.params.id, amount, date);
    
    // Check if fully paid
    const totalPaid: any = db.prepare("SELECT SUM(amount) as total FROM payments WHERE lent_id = ?").get(req.params.id);
    
    if (totalPaid.total >= record.amount) {
      db.prepare("UPDATE lent_records SET status = 'Paid' WHERE id = ?").run(req.params.id);
    }
    res.json({ success: true });
  });

  app.delete("/api/lent/:id", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    // With ON DELETE CASCADE, we only need to delete the parent record
    const info = db.prepare("DELETE FROM lent_records WHERE id = ? AND user_id = ?").run(req.params.id, userId);
    
    if (info.changes === 0) return res.status(404).json({ error: "Record not found" });
    res.json({ success: true });
  });

  // Notes Routes
  app.get("/api/notes", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const data = db.prepare("SELECT * FROM notes WHERE user_id = ? ORDER BY is_pinned DESC, created_at DESC").all(userId);
    res.json(data);
  });

  app.post("/api/notes", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const { content, tag } = req.body;
    db.prepare("INSERT INTO notes (user_id, content, tag) VALUES (?, ?, ?)").run(userId, content, tag);
    res.json({ success: true });
  });

  app.patch("/api/notes/:id/pin", authenticateToken, (req: any, res) => {
    db.prepare("UPDATE notes SET is_pinned = 1 - is_pinned WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
    res.json({ success: true });
  });

  app.delete("/api/notes/:id", authenticateToken, (req: any, res) => {
    db.prepare("DELETE FROM notes WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
    res.json({ success: true });
  });

  // Calendar Routes
  app.get("/api/calendar", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const month = req.query.month;
    let query = "SELECT * FROM calendar_events WHERE user_id = ?";
    let params = [userId];
    if (month) {
      query += " AND strftime('%Y-%m', date) = ?";
      params.push(month);
    }
    const data = db.prepare(query).all(...params);
    res.json(data);
  });

  app.post("/api/calendar", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const { event_type, date, description } = req.body;
    db.prepare("INSERT INTO calendar_events (user_id, event_type, date, description) VALUES (?, ?, ?, ?)").run(userId, event_type, date, description);
    res.json({ success: true });
  });

  app.delete("/api/calendar/:id", authenticateToken, (req: any, res) => {
    db.prepare("DELETE FROM calendar_events WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  // Error handling middleware
  app.use((err: any, req: any, res: any, next: any) => {
    console.error(err.stack);
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
