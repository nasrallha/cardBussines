const CustomError = require("../config/CustomError");
const { ValidationError, UniqueConstraintError, DatabaseError } = require("sequelize");

// dev mode
const devErrors = (res, error) => {
    res.status(error.statusCode).json({
        status: error.statusCode,
        msg: error.message,
        stackTrace: error.stack,
        error
    });
};

// prod mode handlers
const duplicateKeyErrorHandler = (err) => {
    const name = err?.errors?.[0]?.path || 'field';
    const msg = `Duplicate value for ${name}. Please use another value!`;
    return new CustomError(msg, 400);
};

const validationErrorHandler = (err) => {
    const messages = err.errors.map(e => e.message).join('. ');
    const msg = `Invalid input data: ${messages}`;
    return new CustomError(msg, 400);
};

const databaseErrorHandler = (err) => {
    const msg = `Database error: ${err.message}`;
    return new CustomError(msg, 500);
};

// prod mode
const prodErrors = (res, error) => {
    if(error.isOperational){
        res.status(error.statusCode).json({
            status: error.statusCode,
            msg: error.message
        });
    } else {
        res.status(500).json({
            status: 'error',
            msg: 'Something went wrong! Please try again later.'
        });
    }
};

// middleware
module.exports = (error, req, res, next) => {
    error.statusCode = error.statusCode || 500;
    error.status = error.status || 'error';

    if(process.env.NODE_ENV === 'development'){
        devErrors(res, error);
    } else {
        // Sequelize specific errors
        if(error instanceof UniqueConstraintError) error = duplicateKeyErrorHandler(error);
        if(error instanceof ValidationError) error = validationErrorHandler(error);
        if(error instanceof DatabaseError) error = databaseErrorHandler(error);

        prodErrors(res, error);
    }
};
