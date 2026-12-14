/**
 * SpreadsheetApp repository & batch-write helpers for the My Steward workbook.
 */

function getRequiredSheets() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  if (ss.getName() !== CONFIG.EXPECTED_WORKBOOK_TITLE) {
    throw new Error('Connected workbook title does not match expected survey workbook.');
  }

  const responsesSheet = ss.getSheetByName(CONFIG.SHEETS.RESPONSES);
  const answersSheet = ss.getSheetByName(CONFIG.SHEETS.ANSWERS);
  const contactsSheet = ss.getSheetByName(CONFIG.SHEETS.CONTACTS);
  const auditSheet = ss.getSheetByName(CONFIG.SHEETS.AUDIT);

  if (!responsesSheet || !answersSheet || !contactsSheet || !auditSheet) {
    throw new Error('One or more required survey worksheets are missing.');
  }

  return {
    ss: ss,
    responsesSheet: responsesSheet,
    answersSheet: answersSheet,
    contactsSheet: contactsSheet,
    auditSheet: auditSheet,
  };
}

function findResponseSummary(responsesSheet, responseId) {
  const lastRow = responsesSheet.getLastRow();
  if (lastRow < 2) return null;

  const rows = responsesSheet.getRange(2, 1, lastRow - 1, 19).getValues();
  for (let i = 0; i < rows.length; i += 1) {
    if (String(rows[i][0]) === responseId) {
      return {
        rowNumber: i + 2,
        responseId: String(rows[i][0]),
        receivedAt: String(rows[i][6] || ''),
        followupInterest: String(rows[i][17] || ''),
        submissionStatus: String(rows[i][18] || ''),
      };
    }
  }
  return null;
}

function hasRowsForResponse(sheet, responseId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i += 1) {
    if (String(ids[i][0]) === responseId) {
      return true;
    }
  }
  return false;
}

function batchAppendRows(sheet, rows) {
  if (!rows || rows.length === 0) return 0;
  const startRow = Math.max(sheet.getLastRow() + 1, 2);
  sheet.getRange(startRow, 1, rows.length, rows[0].length).setValues(rows);
  return startRow;
}

function buildSummaryRow(validated, receivedAtIso, submissionStatus) {
  const getFirst = function (qId) {
    const ans = validated.answers[qId];
    return ans && ans.values.length > 0 ? ans.values[0] : '';
  };

  return [
    validated.responseId,
    validated.surveyId,
    validated.surveyVersion,
    validated.language,
    validated.startedAt,
    validated.completedAt,
    receivedAtIso,
    validated.durationSeconds,
    validated.researchConsent ? 'TRUE' : 'FALSE',
    validated.preferredNamePresent ? 'TRUE' : 'FALSE',
    getFirst('profile_age_group'),
    getFirst('profile_current_activity'),
    sanitizeForSheets(getFirst('profile_location')),
    getFirst('profile_income_predictability'),
    getFirst('experience_primary_challenge'),
    getFirst('experience_primary_challenge_severity'),
    getFirst('needs_primary_priority'),
    getFirst('followup_interest'),
    submissionStatus,
    validated.referralSource,
  ];
}

function buildAnswerRows(validated, createdAtIso) {
  const rows = [];
  const qIds = Object.keys(validated.answers);

  for (let i = 0; i < qIds.length; i += 1) {
    const qId = qIds[i];
    const ans = validated.answers[qId];
    const source = ans.derived ? 'derived' : 'respondent';
    const isFreeText = ans.answerType === 'short-text' || ans.answerType === 'long-text';

    for (let j = 0; j < ans.values.length; j += 1) {
      const rawVal = ans.values[j];
      const cellVal = isFreeText ? sanitizeForSheets(rawVal) : rawVal;
      rows.push([
        validated.responseId,
        validated.surveyVersion,
        qId,
        ans.answerType,
        cellVal,
        j + 1,
        source,
        createdAtIso,
      ]);
    }

    const otherKeys = Object.keys(ans.otherTexts || {});
    for (let k = 0; k < otherKeys.length; k += 1) {
      const optId = otherKeys[k];
      rows.push([
        validated.responseId,
        validated.surveyVersion,
        qId + '__other:' + optId,
        'other-text',
        sanitizeForSheets(ans.otherTexts[optId]),
        1,
        'respondent',
        createdAtIso,
      ]);
    }
  }

  return rows;
}

function buildFollowUpRow(validated, createdAtIso) {
  return [
    validated.responseId,
    sanitizeForSheets(validated.contact),
    validated.contactType,
    'TRUE',
    validated.consentedAt || createdAtIso,
    createdAtIso,
    'pending_outreach',
  ];
}

function recordAuditRow(auditSheet, params) {
  try {
    batchAppendRows(auditSheet, [
      [
        params.requestId,
        params.responseId || '',
        params.endpoint,
        params.event,
        params.status,
        params.receivedAt,
        Math.round(params.processingMs * 100) / 100,
        params.errorCode || '',
      ],
    ]);
  } catch (err) {
    // Never fail participant submission if audit append encounters a transient error
    Logger.log('Audit append skipped: ' + (err && err.message ? err.message : 'unknown'));
  }
}
