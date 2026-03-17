const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('d:/android studio/Tawasul Global/database.sqlite');

db.all("SELECT name FROM sqlite_master WHERE type='table';", (err, tables) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log('Tables:', tables);
  
  if (tables.length > 0) {
    const tableNames = tables.map(t => t.name).filter(n => !n.startsWith('sqlite_'));
    tableNames.forEach(table => {
      db.all(`SELECT count(*) as count FROM ${table}`, (err, rows) => {
        if (!err) {
          console.log(`Table ${table}: ${rows[0].count} records`);
        }
      });
    });
  }
});

setTimeout(() => db.close(), 2000);
