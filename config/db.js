require("dotenv").config();
const mysql = require("mysql2/promise");

console.log("Destino:", process.env.MYSQL_HOST, process.env.MYSQL_PORT);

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

pool.query("SELECT 1")
  .then(() => console.log("MySQL OK"))
  .catch((e) => console.error("MySQL FALLA:", e.code, e.message));

module.exports = pool;