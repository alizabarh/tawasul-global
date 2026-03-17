const fs = require('fs');
const backup = JSON.parse(fs.readFileSync('d:/android studio/Tawasul Global/backup_app500.sql', 'utf8'));
fs.writeFileSync('d:/android studio/Tawasul Global/pure_backup.sql', backup.data);
console.log('Pure SQL extracted to pure_backup.sql');
