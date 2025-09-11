"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createErrorResponse = exports.createResponse = exports.CORS_HEADERS = exports.HTTP_STATUS = void 0;
exports.HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500
};
exports.CORS_HEADERS = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'OPTIONS,POST,GET,PUT,DELETE'
};
const createResponse = (statusCode, body) => ({
    statusCode,
    headers: exports.CORS_HEADERS,
    body: JSON.stringify(body)
});
exports.createResponse = createResponse;
const createErrorResponse = (statusCode, message) => ({
    statusCode,
    headers: exports.CORS_HEADERS,
    body: JSON.stringify({ error: message })
});
exports.createErrorResponse = createErrorResponse;
