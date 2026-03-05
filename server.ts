import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("rental.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    price INTEGER NOT NULL,
    status TEXT DEFAULT 'Available',
    description TEXT,
    facilities TEXT,
    image_url TEXT
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    room_id INTEGER,
    join_date TEXT,
    ktp_photo TEXT,
    customer_photo TEXT,
    kk_photo TEXT,
    nik TEXT,
    address TEXT,
    emergency_contact TEXT,
    FOREIGN KEY (room_id) REFERENCES rooms(id)
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    amount INTEGER NOT NULL,
    date TEXT NOT NULL,
    status TEXT DEFAULT 'Pending',
    notes TEXT,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
  );

  CREATE TABLE IF NOT EXISTS rental_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT,
    start_date TEXT,
    end_date TEXT,
    FOREIGN KEY (room_id) REFERENCES rooms(id)
  );
`);

// Migration: Add missing columns if table already exists
try {
  db.prepare("ALTER TABLE rooms ADD COLUMN facilities TEXT").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE rooms ADD COLUMN image_url TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE customers ADD COLUMN ktp_photo TEXT").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE customers ADD COLUMN customer_photo TEXT").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE customers ADD COLUMN kk_photo TEXT").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE customers ADD COLUMN nik TEXT").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE customers ADD COLUMN address TEXT").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE customers ADD COLUMN emergency_contact TEXT").run();
} catch (e) {}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/rooms", (req, res) => {
    const rooms = db.prepare("SELECT * FROM rooms").all();
    res.json(rooms);
  });

  app.post("/api/rooms", (req, res) => {
    const { name, type, price, description, facilities, image_url } = req.body;
    const info = db.prepare("INSERT INTO rooms (name, type, price, description, facilities, image_url) VALUES (?, ?, ?, ?, ?, ?)").run(name, type, price, description, facilities, image_url);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/rooms/:id", (req, res) => {
    const { name, type, price, status, description, facilities, image_url } = req.body;
    db.prepare("UPDATE rooms SET name = ?, type = ?, price = ?, status = ?, description = ?, facilities = ?, image_url = ? WHERE id = ?").run(name, type, price, status, description, facilities, image_url, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/rooms/:id", (req, res) => {
    db.prepare("DELETE FROM rooms WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/customers", (req, res) => {
    const customers = db.prepare(`
      SELECT customers.*, rooms.name as room_name 
      FROM customers 
      LEFT JOIN rooms ON customers.room_id = rooms.id
    `).all();
    res.json(customers);
  });

  app.post("/api/customers", (req, res) => {
    const { name, phone, email, room_id, join_date, ktp_photo, customer_photo, kk_photo, nik, address, emergency_contact } = req.body;
    const info = db.prepare("INSERT INTO customers (name, phone, email, room_id, join_date, ktp_photo, customer_photo, kk_photo, nik, address, emergency_contact) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(name, phone, email, room_id, join_date, ktp_photo, customer_photo, kk_photo, nik, address, emergency_contact);
    // Update room status
    if (room_id) {
      db.prepare("UPDATE rooms SET status = 'Occupied' WHERE id = ?").run(room_id);
      // Add to history
      db.prepare("INSERT INTO rental_history (room_id, customer_name, customer_phone, start_date) VALUES (?, ?, ?, ?)").run(room_id, name, phone, join_date || new Date().toISOString().split('T')[0]);
    }
    res.json({ id: info.lastInsertRowid });
  });

  app.delete("/api/customers/:id", (req, res) => {
    const customerId = req.params.id;
    const customer = db.prepare("SELECT room_id FROM customers WHERE id = ?").get(customerId) as any;
    
    try {
      const deleteTx = db.transaction(() => {
        if (customer && customer.room_id) {
          // Check if any other customers are still in this room
          const otherOccupants = db.prepare("SELECT id FROM customers WHERE room_id = ? AND id != ?").all(customer.room_id, customerId);
          
          if (otherOccupants.length === 0) {
            db.prepare("UPDATE rooms SET status = 'Available' WHERE id = ?").run(customer.room_id);
          }
          // Update history end_date
          db.prepare("UPDATE rental_history SET end_date = ? WHERE room_id = ? AND customer_name = (SELECT name FROM customers WHERE id = ?) AND end_date IS NULL").run(new Date().toISOString().split('T')[0], customer.room_id, customerId);
        }
        
        // Delete associated payments first to avoid foreign key constraint issues
        db.prepare("DELETE FROM payments WHERE customer_id = ?").run(customerId);
        // Delete the customer
        db.prepare("DELETE FROM customers WHERE id = ?").run(customerId);
      });

      deleteTx();
      res.json({ success: true });
    } catch (error) {
      console.error("Delete customer error:", error);
      res.status(500).json({ error: "Gagal menghapus pelanggan" });
    }
  });

  app.get("/api/payments", (req, res) => {
    const payments = db.prepare(`
      SELECT payments.*, customers.name as customer_name, customers.phone as customer_phone
      FROM payments
      JOIN customers ON payments.customer_id = customers.id
    `).all();
    res.json(payments);
  });

  app.post("/api/payments", (req, res) => {
    const { customer_id, amount, date, notes, status } = req.body;
    
    try {
      const paymentTx = db.transaction(() => {
        const info = db.prepare("INSERT INTO payments (customer_id, amount, date, notes, status) VALUES (?, ?, ?, ?, ?)").run(customer_id, amount, date, notes, status || 'Pending');
        
        if (status === 'Paid') {
          const customer = db.prepare("SELECT room_id, name FROM customers WHERE id = ?").get(customer_id) as any;
          if (customer && customer.room_id) {
            db.prepare("UPDATE rooms SET status = 'Available' WHERE id = ?").run(customer.room_id);
            // Update history end_date
            db.prepare("UPDATE rental_history SET end_date = ? WHERE room_id = ? AND customer_name = ? AND end_date IS NULL").run(new Date().toISOString().split('T')[0], customer.room_id, customer.name);
          }
        }
        return info.lastInsertRowid;
      });

      const id = paymentTx();
      res.json({ id });
    } catch (error) {
      console.error("Post payment error:", error);
      res.status(500).json({ error: "Gagal mencatat pembayaran" });
    }
  });

  app.put("/api/payments/:id", (req, res) => {
    const { status } = req.body;
    const paymentId = req.params.id;

    try {
      const updateTx = db.transaction(() => {
        db.prepare("UPDATE payments SET status = ? WHERE id = ?").run(status, paymentId);
        
        if (status === 'Paid') {
          const payment = db.prepare("SELECT customer_id FROM payments WHERE id = ?").get(paymentId) as any;
          if (payment) {
            const customer = db.prepare("SELECT room_id, name FROM customers WHERE id = ?").get(payment.customer_id) as any;
            if (customer && customer.room_id) {
              db.prepare("UPDATE rooms SET status = 'Available' WHERE id = ?").run(customer.room_id);
              // Update history end_date
              db.prepare("UPDATE rental_history SET end_date = ? WHERE room_id = ? AND customer_name = ? AND end_date IS NULL").run(new Date().toISOString().split('T')[0], customer.room_id, customer.name);
            }
          }
        }
      });

      updateTx();
      res.json({ success: true });
    } catch (error) {
      console.error("Update payment error:", error);
      res.status(500).json({ error: "Gagal memperbarui status pembayaran" });
    }
  });

  app.delete("/api/payments/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM payments WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete payment error:", error);
      res.status(500).json({ error: "Gagal menghapus riwayat pembayaran" });
    }
  });

  app.get("/api/rooms/:id/history", (req, res) => {
    const history = db.prepare("SELECT * FROM rental_history WHERE room_id = ? ORDER BY id DESC").all(req.params.id);
    res.json(history);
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
