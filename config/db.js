require("dotenv").config();
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  port: Number(process.env.MYSQL_PORT),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 20000,
  maxIdle: 2,
  idleTimeout: 60000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000
});

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

const erroresDeSueno = [
  "PROTOCOL_CONNECTION_LOST",
  "ECONNRESET",
  "ECONNREFUSED",
  "ETIMEDOUT"
];

async function conReintento(fn, intentos = 8) {
  for (let i = 1; i <= intentos; i++) {
    try {
      return await fn();
    } catch (e) {
      const reintentable = erroresDeSueno.includes(e.code);
      if (!reintentable || i === intentos) throw e;
      console.log("MySQL dormida, reintento " + i + " de " + intentos);
      await esperar(2000);
    }
  }
}

const originalQuery = pool.query.bind(pool);
const originalExecute = pool.execute.bind(pool);

pool.query = (...args) => conReintento(() => originalQuery(...args));
pool.execute = (...args) => conReintento(() => originalExecute(...args));

pool.query("SELECT 1")
  .then(() => console.log("MySQL OK"))
  .catch((e) => console.error("MySQL FALLA:", e.code, e.message));

module.exports = pool;