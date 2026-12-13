import { useState } from 'react';
import { Compass, PiggyBank, Shield, Sparkles, TrendingUp, Wallet } from 'lucide-react';
import {
  BalanceGraphic,
  ConnectionGraphic,
  GrowthGraphic,
  JourneyGraphic,
} from '@/assets/graphics';
import {
  BalancedSurveyLayout,
  BrandVisualPanel,
  CompletionLayout,
  ConversationalLayout,
  EditorialSplitLayout,
  ModularSelectionLayout,
  SectionTransitionLayout,
  SurveyHeader,
  SurveyNavigation,
  SurveyProgress,
  SurveyShell,
  WrittenResponseLayout,
} from '@/components/layout';
import { LayoutTransition } from '@/components/motion/LayoutTransition';
import {
  Badge,
  Button,
  Divider,
  EditorialLabel,
  SelectionCard,
  Surface,
  Textarea,
  TextInput,
} from '@/components/ui';

const SHOWCASE_SECTIONS = [
  { id: 'sec-01', label: '01. Overview' },
  { id: 'sec-02-balanced', label: '02. Balanced Survey (Production)' },
  { id: 'sec-02', label: 'Archived: Editorial Split' },
  { id: 'sec-03', label: '03. Conversational' },
  { id: 'sec-04', label: '04. Modular Selection' },
  { id: 'sec-05', label: '05. Written Response' },
  { id: 'sec-06', label: '06. Section Transition' },
  { id: 'sec-07', label: '07. Completion' },
  { id: 'sec-08', label: '08. Responsive' },
  { id: 'sec-09', label: '09. Motion' },
  { id: 'sec-10', label: '10. Accessibility' },
] as const;

const PREDICTABILITY_OPTIONS = [
  { id: 'steady', title: 'Very predictable', desc: 'Regular monthly salary or fixed stipend' },
  { id: 'mostly', title: 'Mostly predictable', desc: 'Base income with occasional variation' },
  {
    id: 'irregular',
    title: 'Irregular or seasonal',
    desc: 'Freelance, gig, or project-based income',
  },
] as const;

const IMPROVEMENT_OPTIONS = [
  {
    id: 'savings',
    title: 'Build consistent savings',
    desc: 'Kujenga akiba thabiti kila mwezi bila msongo',
    icon: <PiggyBank className="h-5 w-5" strokeWidth={1.5} />,
  },
  {
    id: 'visibility',
    title: 'Understand where my money goes',
    desc: 'Kuelewa vizuri jinsi pesa zangu zinavyotumika',
    icon: <Wallet className="h-5 w-5" strokeWidth={1.5} />,
  },
  {
    id: 'planning',
    title: 'Plan ahead for irregular months',
    desc: 'Kupanga mapema kwa miezi yenye mapato yasiyotabirika',
    icon: <TrendingUp className="h-5 w-5" strokeWidth={1.5} />,
  },
  {
    id: 'calm',
    title: 'Reduce financial stress & gain clarity',
    desc: 'Kupunguza msongo wa kifedha na kupata utulivu wa akili',
    icon: <Compass className="h-5 w-5" strokeWidth={1.5} />,
  },
] as const;

export function LayoutSystemPage() {
  const [sampleName, setSampleName] = useState('');
  const [predictability, setPredictability] = useState('mostly');
  const [improvements, setImprovements] = useState<string[]>(['savings', 'visibility']);
  const [reflection, setReflection] = useState('');
  const [motionStep, setMotionStep] = useState(0);

  const toggleImprovement = (id: string) => {
    setImprovements((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      <SurveyHeader brandName="my steward." sectionContext="Phase 02 — Creative Layout System" />

      {/* Section Navigation */}
      <nav
        aria-label="Layout system sections"
        className="border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-primary)]"
      >
        <div className="mx-auto flex max-w-[var(--layout-max)] gap-2 overflow-x-auto px-4 py-2.5 sm:px-8 lg:px-12">
          {SHOWCASE_SECTIONS.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="shrink-0 rounded-[var(--radius-full)] border border-[var(--color-border-default)] bg-[var(--color-bg-page)] px-3 py-1.5 text-caption font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-border-interactive)] hover:text-[var(--color-text-primary)]"
            >
              {sec.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="mx-auto flex max-w-[var(--layout-max)] flex-col gap-20 px-4 py-10 sm:px-8 lg:px-12 lg:py-16">
        {/* Section 01 — Overview */}
        <section id="sec-01" className="scroll-mt-24">
          <div className="max-w-3xl">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant="brand">Phase 02 — Dev Showcase</Badge>
              <Badge variant="accent">Demonstration Only</Badge>
            </div>
            <h1 className="text-display-l text-[var(--color-text-primary)]">
              Centered Editorial Conversational Experience
            </h1>
            <p className="mt-4 text-body-large text-[var(--color-text-secondary)]">
              A unified, single-column layout architecture for the My Steward Financial Discovery
              Survey. Typography, generous whitespace, and content-aware widths create a calm,
              focused experience without decorative illustrations or split panels.
            </p>
          </div>
        </section>

        <Divider />

        {/* Section 02 — Balanced Survey Layout (Production) */}
        <section id="sec-02-balanced" className="scroll-mt-24 flex flex-col gap-6">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Badge variant="accent">Recommended Production Architecture</Badge>
            </div>
            <EditorialLabel>Section 02 — BalancedSurveyLayout</EditorialLabel>
            <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
              Unified single-column composition with content-aware widths (reflective: 640px,
              single/welcome: 720px, multiple-choice: 840px) inside a 960px shell.
            </p>
          </div>

          <Surface variant="flat" className="bg-[var(--color-bg-page)] p-4 sm:p-8 lg:p-12">
            <BalancedSurveyLayout
              variant="reflective"
              accent="mint"
              sectionLabel="Personal Introduction • Production"
              question="First things first, what should we call you?"
              description="Share a first name or nickname you feel comfortable with—or skip this step."
              reassurance="Preserved automatically if you switch between English and Kiswahili."
              navigation={
                <SurveyNavigation
                  onContinue={() => {}}
                  onSkip={() => {}}
                  skipLabel="Skip for now"
                />
              }
            >
              <TextInput
                label="Preferred first name"
                placeholder="e.g. Amina"
                value={sampleName}
                onChange={(e) => setSampleName(e.target.value)}
                leadingIcon={<Sparkles className="h-4 w-4" strokeWidth={1.5} />}
              />
            </BalancedSurveyLayout>
          </Surface>
        </section>

        <Divider />

        {/* Archived Exploration — Editorial Split Layout */}
        <section id="sec-02" className="scroll-mt-24 flex flex-col gap-6 opacity-80">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Badge variant="neutral">Archived Exploration</Badge>
            </div>
            <EditorialLabel>Archived — Editorial Split Layout (40:60)</EditorialLabel>
            <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
              Deprecated from production participant screens in favor of the unified single-column
              BalancedSurveyLayout. Retained for historical reference only.
            </p>
          </div>

          <Surface variant="flat" className="bg-[var(--color-bg-page)] p-4 sm:p-8 lg:p-12">
            <EditorialSplitLayout
              visualPanel={
                <BrandVisualPanel
                  label="01 / Your Journey"
                  heading="Every financial story starts with clarity."
                  supportingText="We use your preferred name naturally so this feels like a calm conversation."
                  contextualStatement="Your answers stay private and shape My Steward."
                  graphic={<JourneyGraphic />}
                />
              }
              sectionLabel="Personal Introduction • Demo"
              question="First things first, what should we call you?"
              description="Share a first name or nickname you feel comfortable with—or skip this step."
              reassurance="Preserved automatically if you switch between English and Kiswahili."
              navigation={
                <SurveyNavigation
                  onContinue={() => {}}
                  onSkip={() => {}}
                  skipLabel="Skip for now"
                />
              }
            >
              <TextInput
                label="Preferred first name"
                placeholder="e.g. Amina"
                value={sampleName}
                onChange={(e) => setSampleName(e.target.value)}
                leadingIcon={<Sparkles className="h-4 w-4" strokeWidth={1.5} />}
              />
            </EditorialSplitLayout>
          </Surface>
        </section>

        <Divider />

        {/* Section 03 — Conversational Layout */}
        <section id="sec-03" className="scroll-mt-24 flex flex-col gap-6">
          <div>
            <EditorialLabel>Section 03 — Conversational Layout (640px)</EditorialLabel>
            <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
              Focused single-column rhythm for sensitive financial, frequency, or rating questions.
            </p>
          </div>

          <Surface variant="flat" className="bg-[var(--color-bg-page)] p-4 sm:p-8 lg:p-12">
            <SurveyProgress
              globalProgress={38}
              currentSectionNumber={2}
              totalSections={6}
              sectionTitle="Your everyday experience"
              className="mb-8"
            />
            <ConversationalLayout
              sectionLabel="Income & Cash Flow • Demo"
              question="How predictable is the money you receive?"
              description="There is no right or wrong answer—choose what best reflects your typical month."
              sideGraphic={<BalanceGraphic />}
              navigation={<SurveyNavigation onBack={() => {}} onContinue={() => {}} />}
            >
              <div
                role="radiogroup"
                aria-label="Income predictability"
                className="flex flex-col gap-3"
              >
                {PREDICTABILITY_OPTIONS.map((opt) => (
                  <SelectionCard
                    key={opt.id}
                    mode="single"
                    title={opt.title}
                    description={opt.desc}
                    selected={predictability === opt.id}
                    onSelect={() => setPredictability(opt.id)}
                  />
                ))}
              </div>
            </ConversationalLayout>
          </Surface>
        </section>

        <Divider />

        {/* Section 04 — Modular Selection Layout */}
        <section id="sec-04" className="scroll-mt-24 flex flex-col gap-6">
          <div>
            <EditorialLabel>Section 04 — Modular Selection Layout (840px)</EditorialLabel>
            <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
              Expressive 2-column card grid supporting unlimited multiple selection and bilingual
              descriptions without clipping.
            </p>
          </div>

          <Surface variant="flat" className="bg-[var(--color-bg-page)] p-4 sm:p-8 lg:p-12">
            <ModularSelectionLayout
              sectionLabel="Priorities • Demo"
              question="What would you most like to improve?"
              description={`Choose everything that feels relevant (${improvements.length} selected).`}
              columns={2}
              navigation={<SurveyNavigation onBack={() => {}} onContinue={() => {}} />}
            >
              {IMPROVEMENT_OPTIONS.map((opt) => (
                <SelectionCard
                  key={opt.id}
                  mode="multiple"
                  title={opt.title}
                  description={opt.desc}
                  icon={opt.icon}
                  selected={improvements.includes(opt.id)}
                  onSelect={() => toggleImprovement(opt.id)}
                />
              ))}
            </ModularSelectionLayout>
          </Surface>
        </section>

        <Divider />

        {/* Section 05 — Written Response Layout */}
        <section id="sec-05" className="scroll-mt-24 flex flex-col gap-6">
          <div>
            <EditorialLabel>Section 05 — Written Response Layout (520px)</EditorialLabel>
            <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
              Narrow, comfortable reading measure designed for calm personal reflection.
            </p>
          </div>

          <Surface variant="flat" className="bg-[var(--color-bg-page)] p-4 sm:p-8 lg:p-12">
            <WrittenResponseLayout
              sectionLabel="Reflection • Demo"
              optionalLabel="Optional"
              question="What would feeling more confident with money mean to you?"
              description="Share a few words in English or Kiswahili—whatever feels most natural."
              reassurance="Your written response is confidential and never tied to your identity."
              navigation={
                <SurveyNavigation onBack={() => {}} onContinue={() => {}} onSkip={() => {}} />
              }
            >
              <Textarea
                label="Your reflection"
                placeholder="Write freely..."
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                autoResize
                minHeight={140}
              />
            </WrittenResponseLayout>
          </Surface>
        </section>

        <Divider />

        {/* Section 06 — Section Transition */}
        <section id="sec-06" className="scroll-mt-24 flex flex-col gap-6">
          <div>
            <EditorialLabel>Section 06 — Section Transition Layout</EditorialLabel>
            <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
              Brief editorial breathing room between major survey chapters.
            </p>
          </div>

          <SectionTransitionLayout
            sectionNumber="Section 03 • Demo"
            statement="Small steps matter. Now let’s talk about what you’d like to improve."
            supportingLine="Hatua ndogo zina maana kubwa. Sasa tuzungumzie kile ungependa kuboresha."
            graphic={<GrowthGraphic />}
            onContinue={() => {}}
          />
        </section>

        <Divider />

        {/* Section 07 — Completion Layout */}
        <section id="sec-07" className="scroll-mt-24 flex flex-col gap-6">
          <div>
            <EditorialLabel>Section 07 — Completion Layout</EditorialLabel>
            <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
              Calm, appreciative closing structure with optional follow-up participation context.
            </p>
          </div>

          <Surface variant="flat" className="bg-[var(--color-bg-page)] p-4 sm:p-8 lg:p-12">
            <CompletionLayout
              eyebrow="Completed • Demo"
              heading={
                sampleName
                  ? `Thank you, ${sampleName}. Your perspective helps shape My Steward.`
                  : 'Thank you. Your perspective helps shape My Steward.'
              }
              supportingMessage="Asante sana. Your reflections contribute directly to understanding real financial challenges and building calmer, more supportive tools."
              graphic={<ConnectionGraphic />}
              followUpContent={
                <div className="flex items-start gap-3">
                  <Shield
                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-success-text)]"
                    strokeWidth={1.5}
                  />
                  <div>
                    <p className="text-body-small font-semibold text-[var(--color-success-text)]">
                      Privacy & Follow-Up Separation
                    </p>
                    <p className="mt-1 text-body-small text-[var(--color-success-text)]/90">
                      If you opted into follow-up conversations, your contact details are stored
                      separately from your anonymized research responses.
                    </p>
                  </div>
                </div>
              }
              actions={<Button variant="outline">Return to overview</Button>}
              researchAttribution="My Steward — Customer Problem & Market Segment Validation Initiative"
            />
          </Surface>
        </section>

        <Divider />

        {/* Section 08 — Responsive Behaviour */}
        <section id="sec-08" className="scroll-mt-24 flex flex-col gap-6">
          <div>
            <EditorialLabel>Section 08 — Responsive Behaviour</EditorialLabel>
            <h2 className="mt-1 text-heading-2">Content-First Breakpoint Adaptation</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Surface variant="flat">
              <p className="text-body-small font-semibold">Mobile (360px–430px)</p>
              <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
                Compact sticky header, collapsed editorial visual header, single-column cards, and
                primary-first navigation for one-handed use.
              </p>
            </Surface>
            <Surface variant="flat">
              <p className="text-body-small font-semibold">Tablet (768px)</p>
              <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
                Generous 32px–48px padding, 2-column selection grids, and balanced line lengths.
              </p>
            </Surface>
            <Surface variant="flat">
              <p className="text-body-small font-semibold">Desktop (1024px–1440px)</p>
              <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
                40:60 optical split layout, optional decorative side graphics on xl viewports, and
                left/right navigation balance.
              </p>
            </Surface>
          </div>
        </section>

        <Divider />

        {/* Section 09 — Motion */}
        <section id="sec-09" className="scroll-mt-24 flex flex-col gap-6">
          <div>
            <EditorialLabel>Section 09 — Motion Architecture</EditorialLabel>
            <h2 className="mt-1 text-heading-2">Subtle Upward Transitions</h2>
            <p className="mt-2 max-w-2xl text-body text-[var(--color-text-secondary)]">
              Uses <code>LayoutTransition</code> (opacity 0→1, translateY 8px→0, 250ms editorial
              easing) and automatically disables movement when <code>prefers-reduced-motion</code>{' '}
              is enabled.
            </p>
          </div>

          <Surface variant="flat" className="flex flex-col gap-4 p-6">
            <div className="flex items-center gap-3">
              <Button size="sm" variant="secondary" onClick={() => setMotionStep((s) => s + 1)}>
                Trigger Layout Transition
              </Button>
              <span className="text-caption text-[var(--color-text-muted)]">
                Transition count: {motionStep}
              </span>
            </div>

            <LayoutTransition transitionKey={motionStep}>
              <Surface variant="brand" className="p-6">
                <p className="text-body font-medium">
                  Sample Question Step #{motionStep + 1} — Calm, non-disruptive entrance.
                </p>
              </Surface>
            </LayoutTransition>
          </Surface>
        </section>

        <Divider />

        {/* Section 10 — Accessibility Notes & SurveyShell Preview */}
        <section id="sec-10" className="scroll-mt-24 flex flex-col gap-6">
          <div>
            <EditorialLabel>Section 10 — Accessibility & SurveyShell</EditorialLabel>
            <h2 className="mt-1 text-heading-2">Landmarks, Reflow & Bilingual Resilience</h2>
          </div>

          <Surface variant="flat" className="grid gap-4 p-6 sm:grid-cols-2">
            <div>
              <p className="text-body-small font-semibold">Landmarks & Heading Hierarchy</p>
              <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
                <code>SurveyShell</code> provides a single <code>&lt;main&gt;</code> landmark; each
                layout uses <code>&lt;section aria-labelledby&gt;</code> bound to its question{' '}
                <code>&lt;h1&gt;</code>.
              </p>
            </div>
            <div>
              <p className="text-body-small font-semibold">200% Zoom & Kiswahili Expansion</p>
              <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
                Zero fixed heights on cards or panels; fluid <code>clamp()</code> typography and
                wrapping flex/grid tracks prevent clipping.
              </p>
            </div>
          </Surface>

          {/* Minimal SurveyShell structural verification */}
          <div className="overflow-hidden rounded-[var(--panel-radius)] border border-[var(--color-border-default)]">
            <SurveyShell
              className="min-h-[320px]"
              header={<SurveyHeader sectionContext="SurveyShell Boundary Demo" />}
              progress={
                <SurveyProgress globalProgress={65} currentSectionNumber={4} totalSections={6} />
              }
              navigation={<SurveyNavigation onBack={() => {}} onContinue={() => {}} />}
            >
              <p className="text-center text-body text-[var(--color-text-secondary)]">
                SurveyShell wraps header, progress, main content, and navigation consistently.
              </p>
            </SurveyShell>
          </div>
        </section>
      </div>
    </div>
  );
}

export default LayoutSystemPage;
