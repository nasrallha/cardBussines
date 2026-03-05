const jwt = require("jsonwebtoken");

// check user is authenticated
const isAuth = (req, res, next) => {
  try {
    let token = "";

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(400).json({ msg: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ msg: "Token expired, please login again" });
    }
    return res.status(400).json({ msg: "Invalid token" });
  }
};

// generic role checker
const checkRole = (allowedRoles) => (req, res, next) => {
  const role = req.user?.role || "";
  if (allowedRoles.includes(role.toLowerCase())) {
    next();
  } else {
    return res.status(403).json({ msg: "You are not allowed to perform this action" });
  }
};

const isAuthorizedToCreate = checkRole(["supper admin", "admin", "manger"]);
const isAuthorizedToUpdate = checkRole(["supper admin", "admin", "manger"]);
const isAuthorizedToDelete = checkRole(["supper admin", "admin"]);

module.exports = {
  isAuth,
  isAuthorizedToCreate,
  isAuthorizedToUpdate,
  isAuthorizedToDelete,
};
