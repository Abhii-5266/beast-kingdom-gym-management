const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

// Serve static files from Frontend folder
const frontendDir = path.join(__dirname, "../Frontend");
app.use(express.static(frontendDir));

// MySQL Connection Pool (matches your existing beast_kingdom database)
const PORT = Number(process.env.PORT) || 8080;

const useSsl =
  process.env.DB_SSL === "true" || Number(process.env.DB_PORT) === 4000;

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "abhi",
  database: process.env.DB_NAME || "beast_kingdom",
  ssl: useSsl ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Auto-create tables if they don't exist yet (Hibernate-compatible schema)
async function initDatabase() {
  const conn = await pool.getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS plan (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        duration INT NOT NULL,
        price DOUBLE NOT NULL
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS trainer (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(15) NOT NULL,
        speciality VARCHAR(120)
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS member (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(15) NOT NULL,
        gender VARCHAR(20),
        age INT,
        height DOUBLE,
        weight DOUBLE,
        plan_name VARCHAR(100),
        plan_duration INT,
        trainer_id BIGINT NULL,
        start_date VARCHAR(20),
        end_date VARCHAR(20)
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS payment (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        member_id BIGINT NOT NULL,
        member_name VARCHAR(100),
        plan_name VARCHAR(100),
        amount DOUBLE NOT NULL,
        mode VARCHAR(30),
        paid_on VARCHAR(20)
      )
    `);
    console.log("MySQL tables verified/ready in 'beast_kingdom'.");
  } finally {
    conn.release();
  }
}

// ==================== FRONTEND ENTRY & HEALTH ====================
app.get("/", (req, res) => {
  res.sendFile(path.join(frontendDir, "login.html"));
});

app.get("/api/health", (req, res) => {
  res.json({ status: "Beast Kingdom Node.js + Express API is running", port: PORT });
});

// ==================== AUTH API ====================
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body || {};
  if (username === "abhi" && password === "abhi123") {
    return res.json({ status: "ok", message: "Login successful" });
  }
  return res.status(401).json({ message: "Wrong username or password." });
});

// ==================== PLANS API ====================
app.get("/api/plans", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT id, name, duration, price FROM plan ORDER BY id ASC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/plans", async (req, res) => {
  try {
    const { name, duration, price } = req.body;
    const [result] = await pool.query(
      "INSERT INTO plan (name, duration, price) VALUES (?, ?, ?)",
      [name, Number(duration), Number(price)]
    );
    res.status(201).json({ id: result.insertId, name, duration: Number(duration), price: Number(price) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete("/api/plans/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM plan WHERE id = ?", [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== TRAINERS API ====================
app.get("/api/trainers", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT id, name, phone, speciality FROM trainer ORDER BY id ASC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/trainers", async (req, res) => {
  try {
    const { name, phone, speciality } = req.body;
    const [result] = await pool.query(
      "INSERT INTO trainer (name, phone, speciality) VALUES (?, ?, ?)",
      [name, phone, speciality]
    );
    res.status(201).json({ id: result.insertId, name, phone, speciality });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put("/api/trainers/:id", async (req, res) => {
  try {
    const { name, phone, speciality } = req.body;
    await pool.query(
      "UPDATE trainer SET name = ?, phone = ?, speciality = ? WHERE id = ?",
      [name, phone, speciality, req.params.id]
    );
    res.json({ id: Number(req.params.id), name, phone, speciality });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete("/api/trainers/:id", async (req, res) => {
  try {
    const [assigned] = await pool.query("SELECT COUNT(*) AS cnt FROM member WHERE trainer_id = ?", [req.params.id]);
    if (assigned[0].cnt > 0) {
      return res.status(400).send(`Cannot delete: this trainer is assigned to ${assigned[0].cnt} member(s).`);
    }
    await pool.query("DELETE FROM trainer WHERE id = ?", [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== MEMBERS API ====================
function mapMemberRow(r) {
  return {
    id: r.id,
    name: r.name,
    phone: r.phone,
    gender: r.gender,
    age: r.age,
    height: r.height,
    weight: r.weight,
    planName: r.plan_name,
    planDuration: r.plan_duration,
    trainerId: r.trainer_id,
    startDate: r.start_date,
    endDate: r.end_date
  };
}

app.get("/api/members", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM member ORDER BY id ASC");
    res.json(rows.map(mapMemberRow));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/members", async (req, res) => {
  try {
    const m = req.body;
    const [result] = await pool.query(
      `INSERT INTO member (name, phone, gender, age, height, weight, plan_name, plan_duration, trainer_id, start_date, end_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [m.name, m.phone, m.gender, m.age, m.height, m.weight, m.planName, m.planDuration, m.trainerId || null, m.startDate, m.endDate]
    );
    res.status(201).json({ id: result.insertId, ...m });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put("/api/members/:id", async (req, res) => {
  try {
    const m = req.body;
    await pool.query(
      `UPDATE member
       SET name = ?, phone = ?, gender = ?, age = ?, height = ?, weight = ?,
           plan_name = ?, plan_duration = ?, trainer_id = ?, start_date = ?, end_date = ?
       WHERE id = ?`,
      [m.name, m.phone, m.gender, m.age, m.height, m.weight, m.planName, m.planDuration, m.trainerId || null, m.startDate, m.endDate, req.params.id]
    );
    res.json({ id: Number(req.params.id), ...m });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete("/api/members/:id", async (req, res) => {
  try {
    const [pays] = await pool.query("SELECT COUNT(*) AS cnt FROM payment WHERE member_id = ?", [req.params.id]);
    if (pays[0].cnt > 0) {
      return res.status(400).send("Cannot delete: this member has payment records.");
    }
    await pool.query("DELETE FROM member WHERE id = ?", [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== PAYMENTS API ====================
function mapPaymentRow(r) {
  return {
    id: r.id,
    memberId: r.member_id,
    memberName: r.member_name,
    planName: r.plan_name,
    amount: r.amount,
    mode: r.mode,
    paidOn: r.paid_on
  };
}

app.get("/api/payments", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM payment ORDER BY id ASC");
    res.json(rows.map(mapPaymentRow));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/api/payments/:id", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM payment WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Payment not found" });
    res.json(mapPaymentRow(rows[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/payments", async (req, res) => {
  try {
    const p = req.body;
    const [result] = await pool.query(
      "INSERT INTO payment (member_id, member_name, plan_name, amount, mode, paid_on) VALUES (?, ?, ?, ?, ?, ?)",
      [p.memberId, p.memberName, p.planName, Number(p.amount), p.mode, p.paidOn]
    );
    res.status(201).json({ id: result.insertId, ...p });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete("/api/payments/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM payment WHERE id = ?", [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== AI DIET GENERATOR API ====================
app.post("/api/diet/generate", (req, res) => {
  const prompt = (req.body && req.body.prompt) || "";
  const isVegan = prompt.includes("Vegan");
  const isNonVeg = prompt.includes("Non-vegetarian");

  const match = prompt.match(/Daily target:\s*(\d+)\s*kcal/i);
  const target = match ? Number(match[1]) : 2200;

  let meals;
  if (isVegan) {
    meals = [
      { meal: "Breakfast", items: "Oats cooked in soy milk with chia seeds, almonds, and 1 banana", calories: Math.round(target * 0.25) },
      { meal: "Lunch", items: "2 multigrain rotis, 1 bowl toor dal, tofu bhurji, and cucumber salad", calories: Math.round(target * 0.35) },
      { meal: "Snack", items: "Roasted makhana and chana with black coffee or green tea", calories: Math.round(target * 0.12) },
      { meal: "Dinner", items: "Brown rice, rajma or chickpea curry, and stir-fried broccoli", calories: Math.round(target * 0.28) }
    ];
  } else if (isNonVeg) {
    meals = [
      { meal: "Breakfast", items: "4 egg whites + 2 whole eggs omelette, 2 whole-wheat toasts, and papaya", calories: Math.round(target * 0.25) },
      { meal: "Lunch", items: "150g grilled chicken breast, steamed rice, dal, and green salad", calories: Math.round(target * 0.35) },
      { meal: "Snack", items: "Whey protein shake or 2 boiled eggs with a handful of walnuts", calories: Math.round(target * 0.12) },
      { meal: "Dinner", items: "2 rotis, grilled fish or chicken curry, and sauteed vegetables", calories: Math.round(target * 0.28) }
    ];
  } else {
    meals = [
      { meal: "Breakfast", items: "Paneer besan chilla (2) with mint chutney and 1 glass low-fat milk", calories: Math.round(target * 0.25) },
      { meal: "Lunch", items: "2 multigrain rotis, 100g kadhai paneer, moong dal, curd, and salad", calories: Math.round(target * 0.35) },
      { meal: "Snack", items: "Sprouts chaat with peanuts and lemon juice", calories: Math.round(target * 0.12) },
      { meal: "Dinner", items: "1 bowl quinoa or brown rice, soya chunk curry, and steamed veggies", calories: Math.round(target * 0.28) }
    ];
  }

  res.json({
    meals,
    tips: [
      "Drink 3 to 3.5 liters of water daily to support muscle recovery.",
      "Consume 25–30g protein within 60 minutes post-workout."
    ]
  });
});

// Start Server
initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Beast Kingdom Full-Stack App running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MySQL:", err.message);
    process.exit(1);
  });