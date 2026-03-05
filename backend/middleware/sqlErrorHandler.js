// middleware/sqlErrorHandler.js
const { ValidationError, UniqueConstraintError, DatabaseError } = require("sequelize");
const CustomError = require("../config/CustomError");

const sqlError = (err, req, res, next) => {
  console.error("ERROR:", err);

  if (!err) {
    return res.status(400).json({
      status: "fail",
      msg: "حدث خطأ غير متوقع"
    });
  }

  // Sequelize Unique Constraint Error
  if (err instanceof UniqueConstraintError) {
    return res.status(400).json({
      status: "fail",
      msg: "البيانات موجودة بالفعل"
    });
  }

  // Sequelize Validation Error
  if (err instanceof ValidationError) {
    return res.status(400).json({
      status: "fail",
      msg: "بيانات غير صالحة",
      details: err.errors.map(e => e.message)
    });
  }

  // Sequelize Database Error (مثل Unknown column)
  if (err instanceof DatabaseError) {
    // نمسك Unknown column
    const match = err.message.match(/Unknown column '(.*)' in 'field list'/);
    if (match) {
      return res.status(400).json({
        status: "fail",
        msg: `Column '${match[1]}' does not exist in database`
      });
    }

    // باقي Database Errors
    return res.status(503).json({
      status: "error",
      msg: "حدث خطأ في قاعدة البيانات"
    });
  }

  // Custom Errors
  if (err instanceof CustomError) {
    return res.status(err.statusCode || 400).json({
      status: err.status || "fail",
      msg: err.message
    });
  }

  // Unknown fallback error
  return res.status(500).json({
    status: "error",
    msg: "حدث خطأ غير متوقع. حاول مرة أخرى لاحقاً."
  });
};

module.exports = {sqlError};
