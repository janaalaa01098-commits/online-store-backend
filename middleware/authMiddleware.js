const jwt = require("jsonwebtoken");
const db = require("../config/db");
const winston = require("winston");

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: "auth.log" }),
  ],
});



const generateToken = (user) => {
  return jwt.sign({ id: user.id }, SECRET_KEY, { expiresIn: "1d" });
};

const SECRET_KEY = process.env.SECRET_KEY;
if (!SECRET_KEY) {
  throw new Error("Missing SECRET_KEY in environment variables");
}

const authenticateJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    return res.status(401).json({ error: "Authorization header missing" });
  }

  const token = authHeader.split(' ')[1];
  
  // Verify token with proper error handling
  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      logger.error("JWT verification failed", {
        error: err.message,
        token: token,
        secretKey: SECRET_KEY // For debugging
      });
      return res.status(403).json({ 
        error: "Invalid token",
        details: err.message 
      });
    }

    // Handle decoded token properly
req.user = {
  userId: decoded.userId || decoded.id, // Handle generateToken's "id"
  adminId: decoded.adminId
};
    
    logger.info("Token verified successfully", { user: req.user });
    next();
  });
};




// const authenticateJWT = (req, res, next) => {
//   const token =
//     req.headers.authorization && req.headers.authorization.split(" ")[1];
//   if (!token) {
//     logger.warn("No token provided");
//     return res.sendStatus(401);
//   }

//   jwt.verify(token, SECRET_KEY, (err, decodedToken) => {
//     if (err) {
//       logger.warn("JWT verification error", { error: err.message });
//       return res.status(403).json({ error: "Invalid token" }); // Send explicit error
//     }

//     // Correctly capture adminId or userId from token
//     req.user = {
//       adminId: decodedToken.adminId,    // For admin tokens
//       userId: decodedToken.id || decodedToken.userId  // For user tokens (using 'id' from generateToken)
//     };

//     logger.info("User authenticated", { user: req.user });
//     next();
//   });
// };

// const authorizeRole = (tableName, columnName, userKey) => {
//   return (req, res, next) => {
//     const userId = req.user && req.user[userKey];
//     if (!userId) {
//       logger.warn(`Authorization failed: No ${userKey} found in token`);
//       return res.sendStatus(403);
//     }

//     db.query(
//       `SELECT * FROM ${tableName} WHERE ${columnName} = ?`,
//       [userId],
//       (err, results) => {
//         if (err) {
//           logger.error(`Database query error on ${tableName}`, {
//             error: err.message,
//           });
//           return res.sendStatus(500);
//         }

//         if (results.length === 0) {
//           logger.warn(
//             `Authorization failed: ${userKey} not found in ${tableName}`
//           );
//           return res.sendStatus(403);
//         }

//         logger.info(`${userKey} authorized`, { userId });
//         next();
//       }
//     );
//   };
// };



const authorizeRole = (tableName, columnName, userKey) => {
  return async (req, res, next) => { // Make it async
    const userId = req.user && req.user[userKey];
    if (!userId) {
      logger.warn(`Authorization failed: No ${userKey} found in token`);
      return res.sendStatus(403);
    }

    try {
      // Use promise-based query
      const [results] = await db.query(
        `SELECT * FROM ${tableName} WHERE ${columnName} = ?`,
        [userId]
      );

      if (results.length === 0) {
        logger.warn(`Authorization failed: ${userKey} not found in ${tableName}`);
        return res.sendStatus(403);
      }

      logger.info(`${userKey} authorized`, { userId });
      next();
    } catch (err) {
      logger.error(`Database query error on ${tableName}`, { error: err.message });
      return res.sendStatus(500);
    }
  };
};

const authorizeAdmin = authorizeRole("admin", "admin_id", "adminId");
const authorizeCustomer = authorizeRole("user", "user_id", "userId");



module.exports = {
  generateToken,
  authenticateJWT,
  authorizeAdmin,
  authorizeCustomer,
};
