const bcrypt = require('bcrypt');

const password = '112481632';

bcrypt.hash(password, 10, (err, hashedPassword) => {
  if (err) throw err;
  console.log(hashedPassword); // This is what you insert into your SQL query
});



// SQL QUERY FOR INSERT ADMIN

// use store;
// INSERT INTO admin (email, password, created_at, updated_at)
// VALUES ('ENTER YOU EMAIL FOR ADMIN','ENTER YOU PASSWORD FOR ADMIN',NOW(),NOW());