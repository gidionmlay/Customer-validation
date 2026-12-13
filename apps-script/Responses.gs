/**
 * Request handlers for submit_response, submit_followup, health, and config.
 */

function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function handleHealthAction() {
  try {
    getRequiredSheets();
    return jsonResponse({
      ok: true,
      status: 'available',
    });
  } catch (_err) {
    return jsonResponse({
      ok: false,
      status: 'temporary_error',
      code: 'SHEETS_UNAVAILABLE',
    });
  }
}

function handleConfigAction() {
  return jsonResponse({
    ok: true,
    surveyId: CONFIG.SURVEY_ID,
    surveyVersion: CONFIG.SURVEY_VERSION,
    acceptedLanguages: CONFIG.ACCEPTED_LANGUAGES,
  });
}

function handleSubmitResponse(payload, requestId, startMs) {
  const validated = validateSurveySubmission(payload);
  const receivedAtIso = new Date().toISOString();

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(CONFIG.LOCK_TIMEOUT_MS);
  } catch (_lockErr) {
    return jsonResponse({
      ok: false,
      status: 'temporary_error',
      code: 'LOCK_TIMEOUT',
      requestId: requestId,
    });
  }

  try {
    const sheets = getRequiredSheets();
    const existing = findResponseSummary(sheets.responsesSheet, validated.responseId);

    if (existing) {
      if (existing.submissionStatus === 'complete') {
        recordAuditRow(sheets.auditSheet, {
          requestId: requestId,
          responseId: validated.responseId,
          endpoint: 'submit_response',
          event: 'survey_duplicate',
          status: 'already_received',
          receivedAt: receivedAtIso,
          processingMs: Date.now() - startMs,
          errorCode: '',
        });
        return jsonResponse({
          ok: true,
          status: 'already_received',
          responseId: validated.responseId,
          receivedAt: existing.receivedAt || receivedAtIso,
        });
      }

      // Partial-write recovery without duplicating summary row
      if (!hasRowsForResponse(sheets.answersSheet, validated.responseId)) {
        const missingRows = buildAnswerRows(validated, receivedAtIso);
        batchAppendRows(sheets.answersSheet, missingRows);
      }
      sheets.responsesSheet.getRange(existing.rowNumber, 19).setValue('complete');

      recordAuditRow(sheets.auditSheet, {
        requestId: requestId,
        responseId: validated.responseId,
        endpoint: 'submit_response',
        event: 'survey_repaired',
        status: 'already_received',
        receivedAt: receivedAtIso,
        processingMs: Date.now() - startMs,
        errorCode: '',
      });
      return jsonResponse({
        ok: true,
        status: 'already_received',
        responseId: validated.responseId,
        receivedAt: existing.receivedAt || receivedAtIso,
      });
    }

    const summaryRow = buildSummaryRow(validated, receivedAtIso, 'processing');
    const summaryRowNum = batchAppendRows(sheets.responsesSheet, [summaryRow]);

    try {
      const answerRows = buildAnswerRows(validated, receivedAtIso);
      batchAppendRows(sheets.answersSheet, answerRows);
      sheets.responsesSheet.getRange(summaryRowNum, 19).setValue('complete');
    } catch (_writeErr) {
      sheets.responsesSheet.getRange(summaryRowNum, 19).setValue('partial');
      recordAuditRow(sheets.auditSheet, {
        requestId: requestId,
        responseId: validated.responseId,
        endpoint: 'submit_response',
        event: 'sheets_failure',
        status: 'partial',
        receivedAt: receivedAtIso,
        processingMs: Date.now() - startMs,
        errorCode: 'SHEETS_WRITE_FAILED',
      });
      return jsonResponse({
        ok: false,
        status: 'temporary_error',
        code: 'SHEETS_WRITE_FAILED',
        requestId: requestId,
      });
    }

    recordAuditRow(sheets.auditSheet, {
      requestId: requestId,
      responseId: validated.responseId,
      endpoint: 'submit_response',
      event: 'survey_written',
      status: 'received',
      receivedAt: receivedAtIso,
      processingMs: Date.now() - startMs,
      errorCode: '',
    });

    return jsonResponse({
      ok: true,
      status: 'received',
      responseId: validated.responseId,
      receivedAt: receivedAtIso,
    });
  } finally {
    lock.releaseLock();
  }
}

function handleSubmitFollowUp(payload, requestId, startMs) {
  const validated = validateFollowUpSubmission(payload);
  const receivedAtIso = new Date().toISOString();

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(CONFIG.LOCK_TIMEOUT_MS);
  } catch (_lockErr) {
    return jsonResponse({
      ok: false,
      status: 'temporary_error',
      code: 'LOCK_TIMEOUT',
      requestId: requestId,
    });
  }

  try {
    const sheets = getRequiredSheets();
    const existingSummary = findResponseSummary(sheets.responsesSheet, validated.responseId);
    if (!existingSummary) {
      return jsonResponse({
        ok: false,
        status: 'validation_error',
        code: 'SURVEY_RESPONSE_NOT_FOUND',
        message: 'A matching survey response must be submitted before follow-up contact.',
        requestId: requestId,
      });
    }

    if (existingSummary.followupInterest === 'no') {
      return jsonResponse({
        ok: false,
        status: 'validation_error',
        code: 'FOLLOWUP_NOT_ELIGIBLE',
        message: 'Follow-up contact cannot be accepted when follow-up interest was declined.',
        requestId: requestId,
      });
    }

    if (hasRowsForResponse(sheets.contactsSheet, validated.responseId)) {
      recordAuditRow(sheets.auditSheet, {
        requestId: requestId,
        responseId: validated.responseId,
        endpoint: 'submit_followup',
        event: 'followup_duplicate',
        status: 'already_received',
        receivedAt: receivedAtIso,
        processingMs: Date.now() - startMs,
        errorCode: '',
      });
      return jsonResponse({
        ok: true,
        status: 'already_received',
        responseId: validated.responseId,
        receivedAt: receivedAtIso,
      });
    }

    const row = buildFollowUpRow(validated, receivedAtIso);
    batchAppendRows(sheets.contactsSheet, [row]);

    recordAuditRow(sheets.auditSheet, {
      requestId: requestId,
      responseId: validated.responseId,
      endpoint: 'submit_followup',
      event: 'followup_written',
      status: 'received',
      receivedAt: receivedAtIso,
      processingMs: Date.now() - startMs,
      errorCode: '',
    });

    return jsonResponse({
      ok: true,
      status: 'received',
      responseId: validated.responseId,
      receivedAt: receivedAtIso,
    });
  } finally {
    lock.releaseLock();
  }
}
