// utils/cleanupUnverifiedRecords.js
const db = require('../config/db'); // Adjust path as needed
const cron = require('node-cron');
// const { sendOtp, generateOtp } = require('./otpUtils');
const { sendEmailReminder, sendPhoneReminder } = require('./notifyUnverifiedUsers');
const cleanupUnverifiedRecords = () => {
  let tickCount = 0;

  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      tickCount++;

      // 1. Send OTP reminder after 10 minutes
      const [usersForOtp] = await db.query(`
        SELECT user_id, email, phone FROM user
        WHERE 
          is_email_otp = 0 AND
          is_phone_otp = 0 AND
          is_id_verified = 0 AND
          create_at <= NOW() - INTERVAL 10 MINUTE AND
          create_at > NOW() - INTERVAL 11 MINUTE
      `);

      for (const user of usersForOtp) {
        // const otp = generateOtp();

        // // Send OTP via both email and phone if available
        // if (user.email) await sendOtp(user.email, user.phone, otp, 'email');
        // if (user.phone) await sendOtp(user.email, user.phone, otp, 'phone');


        // Inside your loop for users after 10 minutes
        if (user.email) await sendEmailReminder(user.email);
        if (user.phone) await sendPhoneReminder(user.phone);

        console.log(`Sent OTP reminder to user_id: ${user.user_id}`);
      }

      // 2. Delete unverified accounts after 30 minutes
      const [usersToDelete] = await db.query(`
        SELECT user_id FROM user
        WHERE 
          is_email_otp = 0 AND
          is_phone_otp = 0 AND
          is_id_verified = 0 AND
          create_at <= NOW() - INTERVAL 30 MINUTE
      `);

      if (usersToDelete.length > 0) {
        const userIds = usersToDelete.map(u => u.user_id);
        await db.query(`DELETE FROM profile WHERE user_id IN (?)`, [userIds]);
        await db.query(`DELETE FROM user WHERE user_id IN (?)`, [userIds]);

        userIds.forEach(id => {
          console.log(`Account Deleted: user_id ${id}`);
        });
      }

      // 3. Log every 10 minutes to show the function is running
      if (tickCount >= 10) {
        console.log('[CLEANUP] Running periodic check...');
        tickCount = 0;
      }

    } catch (err) {
      console.error('[CLEANUP ERROR]', err);
    }
  });
};

module.exports = cleanupUnverifiedRecords;




















//------------------------------------------------------------- 2 YES TERMINAL-----------------------------------------------------


// // utils/cleanupUnverifiedRecords.js
// const db = require('../config/db'); // Update path if needed
// const cron = require('node-cron');

// const cleanupUnverifiedRecords = () => {
//   let tickCount = 0;

//   // Run every minute
//   cron.schedule('* * * * *', async () => {
//     try {
//       tickCount++;

//       const [users] = await db.query(`
// SELECT user_id FROM user WHERE is_email_otp = 0 AND is_phone_otp = 0 AND is_id_verified = 0 AND create_at <= NOW() - INTERVAL 10 MINUTE`);

//       if (users.length > 0) {
//         const userIds = users.map(u => u.user_id);

//         await db.query(`DELETE FROM profile WHERE user_id IN (?)`, [userIds]);
//         await db.query(`DELETE FROM user WHERE user_id IN (?)`, [userIds]);

//         console.log(`Account Deleted: ${userIds.length} user(s) removed.`);
//       }

//       // Log a "still running" message every 10 minutes
//       if (tickCount >= 10) {
//         console.log('[CLEANUP] Running cleanup check...');
//         tickCount = 0;
//       }
//     } catch (err) {
//       console.error('[CLEANUP ERROR]', err);
//     }
//   });
// };

// module.exports = cleanupUnverifiedRecords;





















// ------------------------------------------------------------- 1 NO TERMINAL-----------------------------------------------------

// // utils/cleanupUnverifiedRecords.js
// const db = require('../config/db'); // adjust to your DB connection module
// const cron = require('node-cron');

// const cleanupUnverifiedRecords = () => {
//   // Run this task every minute
//   cron.schedule('* * * * *', async () => {
//     try {
//       const [users] = await db.query(`
//         SELECT user_id FROM user
//         WHERE 
//           is_email_otp = 0 AND
//           is_phone_otp = 0 AND
//           is_id_verified = 0 AND
//           create_at <= NOW() - INTERVAL 10 MINUTE
//       `);

//       if (users.length === 0) return;

//       const userIds = users.map(u => u.user_id);

//       // Delete related profiles
//       await db.query(`DELETE FROM profile WHERE user_id IN (?)`, [userIds]);

//       // Delete users
//       await db.query(`DELETE FROM user WHERE user_id IN (?)`, [userIds]);

//       console.log(`[CLEANUP] Deleted ${userIds.length} unverified user(s).`);
//     } catch (err) {
//       console.error('[CLEANUP ERROR]', err);
//     }
//   });
// };

// module.exports = cleanupUnverifiedRecords;
