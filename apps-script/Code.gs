/**
 * Google Apps Script Web App Entrypoint (doGet / doPost).
 */

function doGet(e) {
  const action = e && e.parameter && e.parameter.action ? String(e.parameter.action) : 'health';

  if (action === 'health') {
    return handleHealthAction();
  }
  if (action === 'config') {
    return handleConfigAction();
  }

  return jsonResponse({
    ok: false,
    status: 'validation_error',
    code: 'UNKNOWN_ACTION',
  });
}

function doPost(e) {
  const startMs = Date.now();
  const requestId = Utilities.getUuid();

  try {
    if (!e || !e.postData || typeof e.postData.contents !== 'string') {
      return jsonResponse({
        ok: false,
        status: 'validation_error',
        code: 'MALFORMED_REQUEST',
        requestId: requestId,
      });
    }

    let body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (_parseErr) {
      return jsonResponse({
        ok: false,
        status: 'validation_error',
        code: 'MALFORMED_JSON',
        requestId: requestId,
      });
    }

    const action = body && body.action ? String(body.action) : '';
    const payload = body && body.payload ? body.payload : {};

    if (action === 'health') {
      return handleHealthAction();
    }
    if (action === 'config') {
      return handleConfigAction();
    }
    if (action === 'submit_response') {
      return handleSubmitResponse(payload, requestId, startMs);
    }
    if (action === 'submit_followup') {
      return handleSubmitFollowUp(payload, requestId, startMs);
    }

    return jsonResponse({
      ok: false,
      status: 'validation_error',
      code: 'UNKNOWN_ACTION',
      requestId: requestId,
    });
  } catch (err) {
    if (err instanceof DomainValidationError) {
      return jsonResponse({
        ok: false,
        status: err.status || 'validation_error',
        code: err.code || 'VALIDATION_ERROR',
        message: err.message,
        requestId: requestId,
      });
    }

    return jsonResponse({
      ok: false,
      status: 'temporary_error',
      code: 'SUBMISSION_FAILED',
      requestId: requestId,
    });
  }
}
