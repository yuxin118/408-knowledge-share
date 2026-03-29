function createSuccessResponse(data, message = 'OK') {
  return {
    success: true,
    code: 'OK',
    message,
    data,
  };
}

function createErrorResponse(error, defaultMessage = 'Internal error') {
  const code = error && error.code ? error.code : 'INTERNAL_ERROR';
  const message = error && error.message ? error.message : defaultMessage;

  return {
    success: false,
    code,
    message,
    data: null,
  };
}

module.exports = {
  createSuccessResponse,
  createErrorResponse,
};
