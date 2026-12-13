import { describe, expect, it } from 'vitest';
import i18n from '@/config/i18n';
import { surveyDefinition } from '@/data/questions';
import { validateQuestionAnswer } from '@/schemas/answer.schema';
import { surveyQuestionConfigSchema } from '@/schemas/question.schema';
import {
  buildSubmissionPayload,
  calculateSurveyProgress,
  evaluateCondition,
  getDerivedAnswers,
  getVisibleQuestions,
} from '@/utils/surveyEngine';

describe('Phase 05 Survey Definition & Engine Integrity', () => {
  it('has unique section IDs, unique question IDs, valid schemas, and unique option IDs', () => {
    const sectionIds = new Set<string>();
    const referencedQuestionIds = new Set<string>();

    for (const section of surveyDefinition.sections) {
      expect(sectionIds.has(section.id)).toBe(false);
      sectionIds.add(section.id);

      for (const qId of section.questionIds) {
        expect(referencedQuestionIds.has(qId)).toBe(false);
        referencedQuestionIds.add(qId);
        expect(surveyDefinition.questions[qId]).toBeDefined();
      }
    }

    for (const [key, question] of Object.entries(surveyDefinition.questions)) {
      expect(question.id).toBe(key);
      expect(sectionIds.has(question.sectionId)).toBe(true);
      expect(referencedQuestionIds.has(question.id)).toBe(true);

      // Validate against Zod schema
      const parsed = surveyQuestionConfigSchema.safeParse(question);
      expect(parsed.success).toBe(true);

      if ('options' in question) {
        const optIds = new Set<string>();
        for (const opt of question.options) {
          expect(optIds.has(opt.id)).toBe(false);
          optIds.add(opt.id);
        }
      }

      if (question.condition) {
        expect(surveyDefinition.questions[question.condition.sourceQuestionId]).toBeDefined();
      }

      if (question.type === 'dynamic-choice') {
        const src = surveyDefinition.questions[question.sourceQuestionId];
        expect(src).toBeDefined();
        expect(src?.type).toBe('multiple-choice');
      }
    }
  });

  it('has complete English and Kiswahili translations for all sections, questions, and options', () => {
    for (const lang of ['en', 'sw'] as const) {
      expect(i18n.exists('survey.completion.titleFallback', { lng: lang })).toBe(true);

      for (const section of surveyDefinition.sections) {
        expect(i18n.exists(section.titleKey, { lng: lang })).toBe(true);
        if (section.transitionStatementKey) {
          expect(i18n.exists(section.transitionStatementKey, { lng: lang })).toBe(true);
        }
      }

      for (const question of Object.values(surveyDefinition.questions)) {
        expect(i18n.exists(question.titleKey, { lng: lang })).toBe(true);
        if (question.descriptionKey) {
          expect(i18n.exists(question.descriptionKey, { lng: lang })).toBe(true);
        }
        if ('options' in question) {
          for (const opt of question.options) {
            expect(i18n.exists(opt.labelKey, { lng: lang })).toBe(true);
          }
        }
      }
    }
  });

  it('evaluates conditional logic, derived answers, progress, and contact separation', () => {
    const tEn = i18n.getFixedT('en', 'common');

    // Required question validation
    const ageQ = surveyDefinition.questions.profile_age_group!;
    expect(validateQuestionAnswer(ageQ, undefined, tEn).valid).toBe(false);

    // Conditional severity hidden when no_major_challenge selected
    const noChallengeAnswers = {
      experience_primary_challenge: {
        questionId: 'experience_primary_challenge',
        type: 'single-choice' as const,
        value: 'no_major_challenge',
      },
    };
    const severityQ = surveyDefinition.questions.experience_primary_challenge_severity!;
    expect(evaluateCondition(severityQ.condition, noChallengeAnswers)).toBe(false);

    // Derived priority when 1 improvement is selected
    const singleImprovementAnswers = {
      needs_desired_improvements: {
        questionId: 'needs_desired_improvements',
        type: 'multiple-choice' as const,
        value: ['save_consistently'],
      },
      followup_contact: {
        questionId: 'followup_contact',
        type: 'short-text' as const,
        value: 'amina@example.com',
      },
    };
    const derived = getDerivedAnswers(singleImprovementAnswers);
    expect(derived.needs_primary_priority?.value).toBe('save_consistently');
    expect(derived.needs_primary_priority?.derived).toBe(true);

    // Progress calculation
    const visible = getVisibleQuestions(surveyDefinition, noChallengeAnswers);
    expect(
      calculateSurveyProgress(visible, 'profile_age_group', noChallengeAnswers),
    ).toBeGreaterThan(0);

    // Submission payload separates contact from research response
    const payload = buildSubmissionPayload({
      surveyId: surveyDefinition.id,
      surveyVersion: surveyDefinition.version,
      language: 'en',
      researchConsent: true,
      consentedAt: '2026-12-13T09:00:00.000Z',
      startedAt: '2026-12-13T09:00:00.000Z',
      completedAt: '2026-12-13T09:06:00.000Z',
      answers: singleImprovementAnswers,
      followUpConsent: true,
      followUpConsentedAt: '2026-12-13T09:06:00.000Z',
    });

    expect(payload.researchResponse.answers.followup_contact).toBeUndefined();
    expect(payload.researchResponse.answers.needs_primary_priority).toEqual({
      value: 'save_consistently',
      derived: true,
    });
    expect(payload.followUpContact?.contactValue).toBe('amina@example.com');
  });
});
