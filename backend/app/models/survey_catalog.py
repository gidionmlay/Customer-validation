from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

QuestionKind = Literal[
    "single-choice",
    "multiple-choice",
    "short-text",
    "long-text",
    "frequency",
    "rating",
    "income-range",
    "dynamic-choice",
]


@dataclass(frozen=True)
class QuestionSpec:
    id: str
    kind: QuestionKind
    required: bool = True
    options: frozenset[str] = frozenset()
    exclusive_options: frozenset[str] = frozenset()
    other_options: frozenset[str] = frozenset()
    max_length: int | None = None
    min_value: int | None = None
    max_value: int | None = None
    source_question_id: str | None = None


FREQUENCY_OPTIONS = frozenset(
    {
        "never",
        "once",
        "two_to_three",
        "weekly",
        "daily_or_almost_daily",
        "not_applicable",
    }
)

FREQUENCY_ITEMS = (
    "lost_track_spending",
    "unplanned_purchase",
    "difficulty_saving",
    "ran_out_before_next_income",
    "difficulty_following_plan",
    "unexpected_expenses",
    "difficulty_debt_payment",
    "uncertain_financial_decision",
    "worried_financial_future",
)

SURVEY_QUESTION_CATALOG: dict[str, QuestionSpec] = {
    "profile_age_group": QuestionSpec(
        id="profile_age_group",
        kind="single-choice",
        required=True,
        options=frozenset({"18_24", "25_34", "35_44", "45_plus", "prefer_not_to_say"}),
    ),
    "profile_current_activity": QuestionSpec(
        id="profile_current_activity",
        kind="single-choice",
        required=True,
        options=frozenset(
            {
                "student",
                "employed",
                "freelancer",
                "self_employed",
                "business_owner",
                "seeking_work",
                "other",
            }
        ),
        other_options=frozenset({"other"}),
    ),
    "profile_location": QuestionSpec(
        id="profile_location",
        kind="short-text",
        required=False,
        max_length=100,
    ),
    "profile_income_sources": QuestionSpec(
        id="profile_income_sources",
        kind="multiple-choice",
        required=True,
        options=frozenset(
            {
                "salary",
                "student_allowance",
                "family_support",
                "business",
                "freelance",
                "casual_jobs",
                "investments",
                "no_income",
                "other",
            }
        ),
        exclusive_options=frozenset({"no_income"}),
        other_options=frozenset({"other"}),
    ),
    "profile_monthly_money_range": QuestionSpec(
        id="profile_monthly_money_range",
        kind="income-range",
        required=False,
        options=frozenset(
            {
                "no_income",
                "below_100k",
                "100k_249k",
                "250k_499k",
                "500k_999k",
                "1m_1999k",
                "2m_plus",
                "prefer_not_to_say",
            }
        ),
    ),
    "profile_income_predictability": QuestionSpec(
        id="profile_income_predictability",
        kind="single-choice",
        required=True,
        options=frozenset(
            {
                "very_predictable",
                "mostly_predictable",
                "changes_sometimes",
                "quite_unpredictable",
                "no_regular_income",
            }
        ),
    ),
    **{
        f"experience_frequency_30d_{item}": QuestionSpec(
            id=f"experience_frequency_30d_{item}",
            kind="frequency",
            required=True,
            options=FREQUENCY_OPTIONS,
        )
        for item in FREQUENCY_ITEMS
    },
    "experience_primary_challenge": QuestionSpec(
        id="experience_primary_challenge",
        kind="single-choice",
        required=True,
        options=frozenset(
            {
                "understanding_spending",
                "unnecessary_spending",
                "consistent_saving",
                "insufficient_income",
                "unpredictable_income",
                "unexpected_expenses",
                "managing_debt",
                "financial_decisions",
                "future_planning",
                "no_major_challenge",
                "other",
            }
        ),
        other_options=frozenset({"other"}),
    ),
    "experience_primary_challenge_severity": QuestionSpec(
        id="experience_primary_challenge_severity",
        kind="rating",
        required=False,  # conditionally required when primary_challenge != no_major_challenge
        min_value=1,
        max_value=5,
    ),
    "experience_consequences_30d": QuestionSpec(
        id="experience_consequences_30d",
        kind="multiple-choice",
        required=True,
        options=frozenset(
            {
                "could_not_save",
                "borrowed_money",
                "delayed_payment",
                "ran_out_of_money",
                "missed_goal",
                "felt_stressed",
                "cut_back_essentials",
                "missed_opportunity",
                "none",
                "other",
            }
        ),
        exclusive_options=frozenset({"none"}),
        other_options=frozenset({"other"}),
    ),
    "experience_recent_story": QuestionSpec(
        id="experience_recent_story",
        kind="long-text",
        required=False,
        max_length=2000,
    ),
    "behaviour_tracking_methods": QuestionSpec(
        id="behaviour_tracking_methods",
        kind="multiple-choice",
        required=True,
        options=frozenset(
            {
                "in_head",
                "notebook",
                "spreadsheets",
                "finance_app",
                "bank_mobile_statements",
                "separate_accounts",
                "friends_family",
                "not_tracking",
                "other",
            }
        ),
        exclusive_options=frozenset({"not_tracking"}),
        other_options=frozenset({"other"}),
    ),
    "behaviour_current_method_effectiveness": QuestionSpec(
        id="behaviour_current_method_effectiveness",
        kind="single-choice",
        required=True,
        options=frozenset(
            {
                "not_working",
                "could_be_better",
                "works_sometimes",
                "working_quite_well",
                "working_really_well",
                "no_method",
            }
        ),
    ),
    "behaviour_method_difficulties": QuestionSpec(
        id="behaviour_method_difficulties",
        kind="multiple-choice",
        required=True,
        options=frozenset(
            {
                "too_much_effort",
                "forget_to_track",
                "feels_complicated",
                "no_future_prep",
                "struggle_decisions",
                "irregular_income_fit",
                "lack_guidance",
                "too_expensive",
                "privacy_security",
                "nothing_really",
                "other",
            }
        ),
        exclusive_options=frozenset({"nothing_really"}),
        other_options=frozenset({"other"}),
    ),
    "behaviour_improvement_attempts": QuestionSpec(
        id="behaviour_improvement_attempts",
        kind="single-choice",
        required=True,
        options=frozenset(
            {
                "yes_consistent",
                "yes_struggled",
                "yes_stopped",
                "not_yet_like_to",
                "no_need",
            }
        ),
    ),
    "needs_desired_improvements": QuestionSpec(
        id="needs_desired_improvements",
        kind="multiple-choice",
        required=True,
        options=frozenset(
            {
                "understand_spending",
                "control_spending",
                "save_consistently",
                "prepare_unexpected",
                "manage_irregular_income",
                "reduce_debt",
                "increase_income",
                "better_decisions",
                "achieve_goals",
                "prepare_investing",
                "less_stress",
                "other",
            }
        ),
        other_options=frozenset({"other"}),
    ),
    "needs_primary_priority": QuestionSpec(
        id="needs_primary_priority",
        kind="dynamic-choice",
        required=False,  # validated against needs_desired_improvements
        source_question_id="needs_desired_improvements",
    ),
    "needs_urgency": QuestionSpec(
        id="needs_urgency",
        kind="single-choice",
        required=True,
        options=frozenset(
            {"asap", "next_month", "next_three_months", "next_year", "not_focusing_now"}
        ),
    ),
    "needs_financial_wellbeing_meaning": QuestionSpec(
        id="needs_financial_wellbeing_meaning",
        kind="long-text",
        required=False,
        max_length=2000,
    ),
    "commercial_paid_financial_support": QuestionSpec(
        id="commercial_paid_financial_support",
        kind="single-choice",
        required=True,
        options=frozenset({"yes_regularly", "yes_occasionally", "paid_before", "no"}),
    ),
    "commercial_monthly_price": QuestionSpec(
        id="commercial_monthly_price",
        kind="single-choice",
        required=True,
        options=frozenset(
            {
                "prefer_free",
                "under_1000",
                "1000_2999",
                "3000_4999",
                "5000_9999",
                "10000_plus",
                "depends_helpfulness",
                "not_interested",
            }
        ),
    ),
    "followup_interest": QuestionSpec(
        id="followup_interest",
        kind="single-choice",
        required=True,
        options=frozenset({"yes", "maybe", "no"}),
    ),
}

# Contact questions must never be submitted inside the anonymized research payload.
CONTACT_ONLY_QUESTION_IDS = frozenset({"followup_contact", "followup_contact_consent"})
