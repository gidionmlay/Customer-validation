import { appConfig } from '@/config/env';
import type { ProductionSurveyDefinition } from '@/types/question';
import { SURVEY_QUESTIONS } from './questions';
import { SURVEY_SECTIONS } from './sections';

export const surveyDefinition: ProductionSurveyDefinition = {
  id: 'my-steward-financial-discovery',
  version: appConfig.surveyVersion,
  schemaVersion: '1.0.0',
  contentVersion: '2.0.0',
  sections: SURVEY_SECTIONS,
  questions: SURVEY_QUESTIONS,
};
