import { useState } from 'react';
import {
  ArrowRight,
  Compass,
  HeartHandshake,
  HelpCircle,
  PiggyBank,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { StewardBalanceMark, StewardGrowthArcs, StewardPathway } from '@/assets/graphics';
import { Reveal } from '@/components/motion/Reveal';
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Divider,
  EditorialLabel,
  IconButton,
  LanguageToggle,
  LinearProgress,
  Radio,
  RadioGroup,
  SegmentedProgress,
  SelectionCard,
  Spinner,
  Surface,
  Textarea,
  TextInput,
  Tooltip,
} from '@/components/ui';

const SECTIONS = [
  { id: 'section-a', label: 'A. Introduction' },
  { id: 'section-b', label: 'B. Colour Foundations' },
  { id: 'section-c', label: 'C. Typography' },
  { id: 'section-d', label: 'D. Spacing & Shape' },
  { id: 'section-e', label: 'E. Graphic Language' },
  { id: 'section-f', label: 'F. Buttons' },
  { id: 'section-g', label: 'G. Form Controls' },
  { id: 'section-h', label: 'H. Selection' },
  { id: 'section-i', label: 'I. Progress & Nav' },
  { id: 'section-j', label: 'J. Feedback & Motion' },
  { id: 'section-k', label: 'K. Accessibility' },
] as const;

const BRAND_SWATCHES = [
  { name: 'Primary Lavender', hex: '#CCCCFF', usage: 'Brand surfaces & editorial compositions' },
  { name: 'Secondary Indigo', hex: '#6666CC', usage: 'Primary actions & interactive emphasis' },
  { name: 'Neutral Mist', hex: '#F8F8FF', usage: 'Main application background' },
  { name: 'Accent Mint', hex: '#B2F0E8', usage: 'Positive & supportive visual surfaces' },
  { name: 'Energy Yellow', hex: '#FFD580', usage: 'Expressive decorative highlights' },
] as const;

const SEMANTIC_SWATCHES = [
  {
    name: 'Ink / Text Primary',
    hex: '#202035',
    usage: 'Headings & primary body copy (15.4:1 on #F8F8FF)',
  },
  {
    name: 'Text Secondary',
    hex: '#50506B',
    usage: 'Supporting descriptions & helper text (7.5:1)',
  },
  { name: 'Text Muted', hex: '#686879', usage: 'Captions & metadata (5.1:1)' },
  { name: 'Selected Surface', hex: '#E5E5FF', usage: 'Selected answer card background' },
  { name: 'Success Text', hex: '#075056', usage: 'Positive feedback on Mint surface (9.5:1)' },
  { name: 'Error Text', hex: '#A52A2A', usage: 'Validation errors on #FDECEC (6.4:1)' },
] as const;

const SPACING_TOKENS = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 120] as const;

const RADIUS_TOKENS = [
  { name: 'Radius XS', value: '4px', usage: 'Checkboxes' },
  { name: 'Radius SM', value: '8px', usage: 'Tooltips & small pills' },
  { name: 'Radius MD', value: '12px', usage: 'Buttons & text inputs' },
  { name: 'Radius LG', value: '16px', usage: 'Selection cards & alerts' },
  { name: 'Radius XL', value: '24px', usage: 'Editorial panels' },
  { name: 'Radius 2XL', value: '32px', usage: 'Feature containers' },
  { name: 'Radius Full', value: '9999px', usage: 'Badges & progress bars' },
] as const;

const MULTI_CHOICE_DEMO = [
  {
    id: 'unplanned_spending',
    title: 'Unplanned spending catches me off guard',
    description: 'Matumizi yasiyotarajiwa hunishika bila maandalizi',
    icon: <Wallet className="h-5 w-5" strokeWidth={1.5} />,
  },
  {
    id: 'consistent_savings',
    title: 'Building consistent savings feels difficult',
    description: 'Kujenga akiba thabiti huonekana kuwa vigumu',
    icon: <PiggyBank className="h-5 w-5" strokeWidth={1.5} />,
  },
  {
    id: 'cash_flow',
    title: 'Irregular income makes planning uncertain',
    description: 'Mapato yasiyotabirika hufanya mipango kuwa migumu',
    icon: <TrendingUp className="h-5 w-5" strokeWidth={1.5} />,
  },
  {
    id: 'guidance',
    title: 'Limited access to calm, practical financial guidance',
    description: 'Ukosefu wa mwongozo wa kifedha ulio wazi na wa vitendo',
    icon: <Compass className="h-5 w-5" strokeWidth={1.5} />,
  },
] as const;

export function DesignSystemPage() {
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [textValue, setTextValue] = useState('');
  const [textareaValue, setTextareaValue] = useState('');
  const [radioValue, setRadioValue] = useState('student');
  const [checkboxValues, setCheckboxValues] = useState<string[]>(['clarity']);
  const [singleCard, setSingleCard] = useState('weekly');
  const [multiCards, setMultiCards] = useState<string[]>([
    'unplanned_spending',
    'consistent_savings',
  ]);
  const [linearProgress, setLinearProgress] = useState(45);
  const [segmentIndex, setSegmentIndex] = useState(1);
  const [revealKey, setRevealKey] = useState(0);

  const toggleMultiCard = (id: string) => {
    setMultiCards((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleCheckbox = (id: string) => {
    setCheckboxValues((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-page)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-surface-brand)] font-semibold text-[var(--color-text-primary)]">
              MS
            </span>
            <div>
              <p className="text-body-small font-semibold text-[var(--color-text-primary)]">
                My Steward Design System
              </p>
              <p className="text-caption text-[var(--color-text-muted)]">
                Phase 01 — Editorial Conversational Experience
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="brand">Dev Only</Badge>
            <LanguageToggle />
          </div>
        </div>

        {/* Mobile section navigation */}
        <nav
          aria-label="Design system sections"
          className="flex gap-2 overflow-x-auto border-t border-[var(--color-border-subtle)] px-4 py-2 lg:hidden"
        >
          {SECTIONS.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="shrink-0 rounded-[var(--radius-full)] border border-[var(--color-border-default)] bg-[var(--color-surface-primary)] px-3 py-1.5 text-caption text-[var(--color-text-secondary)] hover:border-[var(--color-border-interactive)] hover:text-[var(--color-text-primary)]"
            >
              {sec.label}
            </a>
          ))}
        </nav>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-10 sm:px-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:py-14">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block">
          <nav aria-label="Design system sections" className="sticky top-24 flex flex-col gap-1">
            <EditorialLabel className="mb-2 px-3">Sections</EditorialLabel>
            {SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="rounded-[var(--radius-sm)] px-3 py-2 text-body-small text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-selected-surface)]/60 hover:text-[var(--color-text-primary)]"
              >
                {sec.label}
              </a>
            ))}
          </nav>
        </aside>

        {/* Main Showcase Content */}
        <main className="flex min-w-0 flex-col gap-16">
          {/* Section A — Introduction */}
          <section id="section-a" className="scroll-mt-24">
            <Surface variant="brand" className="p-8 sm:p-10">
              <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
                <div>
                  <EditorialLabel className="text-[var(--color-text-primary)]">
                    Section A — Introduction • v0.1.0
                  </EditorialLabel>
                  <h1 className="mt-3 text-heading-1 text-[var(--color-text-primary)]">
                    Editorial Conversational Experience
                  </h1>
                  <p className="mt-4 max-w-2xl text-body-large text-[var(--color-text-secondary)]">
                    The My Steward design system pairs calm editorial typography, generous negative
                    space, and restrained geometric visuals so financial discovery feels like a
                    thoughtful conversation—never a generic form.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    <Badge variant="accent">Trust & Clarity</Badge>
                    <Badge variant="energy">Human Connection</Badge>
                    <Badge variant="neutral">WCAG 2.2 AA Target</Badge>
                  </div>
                </div>
                <StewardBalanceMark className="h-32 w-44 shrink-0" />
              </div>
            </Surface>
          </section>

          {/* Section B — Colour Foundations */}
          <section id="section-b" className="scroll-mt-24 flex flex-col gap-6">
            <div>
              <EditorialLabel>Section B — Colour Foundations</EditorialLabel>
              <h2 className="mt-1 text-heading-2">Brand & Semantic Palette</h2>
              <p className="mt-2 max-w-2xl text-body text-[var(--color-text-secondary)]">
                Five approved brand colours anchor the identity, supported by contrast-verified
                semantic tokens. Energy Yellow and Accent Mint are reserved for highlights and
                supportive surfaces—never body copy.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {BRAND_SWATCHES.map((swatch) => (
                <Surface key={swatch.name} variant="flat" className="p-4">
                  <div
                    className="h-20 w-full rounded-[var(--radius-md)] border border-[var(--color-border-subtle)]"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <p className="mt-3 text-body-small font-semibold">{swatch.name}</p>
                  <p className="text-caption text-[var(--color-text-muted)]">{swatch.hex}</p>
                  <p className="mt-1 text-caption text-[var(--color-text-secondary)]">
                    {swatch.usage}
                  </p>
                </Surface>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SEMANTIC_SWATCHES.map((swatch) => (
                <Surface key={swatch.name} variant="flat" className="flex items-center gap-4 p-4">
                  <div
                    className="h-12 w-12 shrink-0 rounded-[var(--radius-sm)] border border-[var(--color-border-default)]"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <div className="min-w-0">
                    <p className="text-body-small font-semibold">{swatch.name}</p>
                    <p className="text-caption text-[var(--color-text-muted)]">{swatch.hex}</p>
                    <p className="text-caption text-[var(--color-text-secondary)]">
                      {swatch.usage}
                    </p>
                  </div>
                </Surface>
              ))}
            </div>
          </section>

          <Divider />

          {/* Section C — Typography */}
          <section id="section-c" className="scroll-mt-24 flex flex-col gap-6">
            <div>
              <EditorialLabel>Section C — Typography</EditorialLabel>
              <h2 className="mt-1 text-heading-2">Plus Jakarta Sans & Inter</h2>
              <p className="mt-2 max-w-2xl text-body text-[var(--color-text-secondary)]">
                Fluid responsive scaling via CSS clamp(), tested with both English and Kiswahili
                copy to ensure zero layout breakage.
              </p>
            </div>

            <Surface variant="flat" className="flex flex-col gap-6 p-6 sm:p-8">
              <div>
                <EditorialLabel>Display XL (72px / 44px)</EditorialLabel>
                <p className="mt-1 text-display-xl">Clarity first.</p>
              </div>
              <Divider />
              <div>
                <EditorialLabel>Question Heading (36px / 28px)</EditorialLabel>
                <p className="mt-1 text-question-heading">
                  First things first, what should we call you?
                </p>
                <p className="mt-2 text-body text-[var(--color-text-secondary)]">
                  Kiswahili: Kwanza kabisa, ungependa tukuite nani?
                </p>
              </div>
              <Divider />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <EditorialLabel>Body Large (18px)</EditorialLabel>
                  <p className="mt-1 text-body-large">
                    Gain financial clarity and build calm, sustainable money habits.
                  </p>
                </div>
                <div>
                  <EditorialLabel>Body Small (14px) & Caption (12px)</EditorialLabel>
                  <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
                    Your responses remain private and help shape My Steward.
                  </p>
                  <p className="mt-2 text-caption text-[var(--color-text-muted)]">
                    Majibu yako ni ya siri na husaidia kuboresha My Steward.
                  </p>
                </div>
              </div>
            </Surface>
          </section>

          <Divider />

          {/* Section D — Spacing & Shape */}
          <section id="section-d" className="scroll-mt-24 flex flex-col gap-6">
            <div>
              <EditorialLabel>Section D — Spacing & Shape</EditorialLabel>
              <h2 className="mt-1 text-heading-2">4px Scale, Radii & Elevation</h2>
            </div>

            <Surface variant="flat" className="flex flex-col gap-3 p-6">
              <EditorialLabel className="mb-1">Spacing Scale (4px base)</EditorialLabel>
              {SPACING_TOKENS.map((px) => (
                <div key={px} className="flex items-center gap-4">
                  <span className="w-12 text-caption text-[var(--color-text-muted)] tabular-nums">
                    {px}px
                  </span>
                  <div
                    className="h-3 rounded-[var(--radius-xs)] bg-[var(--color-surface-brand)]"
                    style={{ width: `${px}px` }}
                  />
                </div>
              ))}
            </Surface>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {RADIUS_TOKENS.map((item) => (
                <Surface key={item.name} variant="flat" className="p-4">
                  <div
                    className="h-14 w-full border border-[var(--color-border-interactive)] bg-[var(--color-selected-surface)]/40"
                    style={{ borderRadius: item.value }}
                  />
                  <p className="mt-3 text-body-small font-semibold">{item.name}</p>
                  <p className="text-caption text-[var(--color-text-muted)]">
                    {item.value} — {item.usage}
                  </p>
                </Surface>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Surface variant="flat">
                <p className="text-body-small font-semibold">Flat Surface</p>
                <p className="mt-1 text-caption text-[var(--color-text-secondary)]">
                  1px subtle border, no shadow.
                </p>
              </Surface>
              <Surface variant="elevated">
                <p className="text-body-small font-semibold">Elevated Surface</p>
                <p className="mt-1 text-caption text-[var(--color-text-secondary)]">
                  Restrained shadow for interactive panels.
                </p>
              </Surface>
              <Surface variant="floating">
                <p className="text-body-small font-semibold">Floating Surface</p>
                <p className="mt-1 text-caption text-[var(--color-text-secondary)]">
                  Higher contrast for popovers and overlays.
                </p>
              </Surface>
            </div>
          </section>

          <Divider />

          {/* Section E — Graphic Language */}
          <section id="section-e" className="scroll-mt-24 flex flex-col gap-6">
            <div>
              <EditorialLabel>Section E — Graphic Language</EditorialLabel>
              <h2 className="mt-1 text-heading-2">Geometric Primitives & Iconography</h2>
              <p className="mt-2 max-w-2xl text-body text-[var(--color-text-secondary)]">
                Abstract geometric forms expressing balance, growth, and personal pathways—paired
                with Lucide React icons at a consistent 1.5px stroke width.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              <Surface variant="flat" className="flex flex-col items-center p-6 text-center">
                <StewardBalanceMark className="h-28 w-40" />
                <p className="mt-4 text-body-small font-semibold">Balance Mark</p>
                <p className="mt-1 text-caption text-[var(--color-text-secondary)]">
                  Interconnected circles & equilibrium
                </p>
              </Surface>
              <Surface variant="flat" className="flex flex-col items-center p-6 text-center">
                <StewardGrowthArcs className="h-28 w-40" />
                <p className="mt-4 text-body-small font-semibold">Growth Arcs</p>
                <p className="mt-1 text-caption text-[var(--color-text-secondary)]">
                  Concentric open arcs for steady progress
                </p>
              </Surface>
              <Surface variant="flat" className="flex flex-col items-center p-6 text-center">
                <StewardPathway className="h-28 w-40" />
                <p className="mt-4 text-body-small font-semibold">Personal Pathway</p>
                <p className="mt-1 text-caption text-[var(--color-text-secondary)]">
                  Stepped milestones & calm direction
                </p>
              </Surface>
            </div>

            <Surface variant="flat" className="flex flex-wrap items-center gap-6 p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
                <span className="text-caption">16px Small</span>
              </div>
              <div className="flex items-center gap-2">
                <Wallet className="h-5 w-5" strokeWidth={1.5} />
                <span className="text-caption">20px Default</span>
              </div>
              <div className="flex items-center gap-2">
                <HeartHandshake className="h-6 w-6" strokeWidth={1.5} />
                <span className="text-caption">24px Large</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles
                  className="h-8 w-8 text-[var(--color-action-primary)]"
                  strokeWidth={1.5}
                />
                <span className="text-caption">32px Expressive</span>
              </div>
            </Surface>
          </section>

          <Divider />

          {/* Section F — Buttons */}
          <section id="section-f" className="scroll-mt-24 flex flex-col gap-6">
            <div>
              <EditorialLabel>Section F — Buttons</EditorialLabel>
              <h2 className="mt-1 text-heading-2">Variants, Sizes & States</h2>
            </div>

            <Surface variant="flat" className="flex flex-col gap-6 p-6">
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" trailingIcon={<ArrowRight className="h-4 w-4" />}>
                  Primary
                </Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="text">Text Action</Button>
                <IconButton
                  aria-label="Help information"
                  icon={<HelpCircle className="h-5 w-5" strokeWidth={1.5} />}
                />
              </div>

              <Divider />

              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">Small</Button>
                <Button size="md">Medium (44px)</Button>
                <Button size="lg">Large (52px)</Button>
                <Button
                  variant="primary"
                  loading={loadingDemo}
                  onClick={() => {
                    setLoadingDemo(true);
                    setTimeout(() => setLoadingDemo(false), 1000);
                  }}
                >
                  {loadingDemo ? 'Saving' : 'Trigger Loading'}
                </Button>
                <Button disabled>Disabled</Button>
              </div>
            </Surface>
          </section>

          <Divider />

          {/* Section G — Form Controls */}
          <section id="section-g" className="scroll-mt-24 flex flex-col gap-6">
            <div>
              <EditorialLabel>Section G — Form Controls</EditorialLabel>
              <h2 className="mt-1 text-heading-2">Text Input & Textarea</h2>
            </div>

            <Surface variant="flat" className="grid gap-6 p-6 md:grid-cols-2">
              <TextInput
                label="Preferred first name"
                description="Optional — used to personalize your conversation."
                placeholder="e.g. Amina"
                value={textValue}
                onChange={(e) => setTextValue(e.target.value)}
                leadingIcon={<Sparkles className="h-4 w-4" strokeWidth={1.5} />}
              />
              <TextInput
                label="Email address"
                required
                placeholder="name@example.com"
                error="Please enter a valid email address."
              />
              <Textarea
                label="Share what feels most challenging right now"
                description="Take your time—there is no strict character cap."
                placeholder="Write freely in English or Kiswahili..."
                value={textareaValue}
                onChange={(e) => setTextareaValue(e.target.value)}
                showCharacterCount
                autoResize
              />
              <TextInput
                label="Disabled input"
                value="Read-only preview"
                disabled
                onChange={() => {}}
              />
            </Surface>
          </section>

          <Divider />

          {/* Section H — Selection Components */}
          <section id="section-h" className="scroll-mt-24 flex flex-col gap-6">
            <div>
              <EditorialLabel>Section H — Selection Components</EditorialLabel>
              <h2 className="mt-1 text-heading-2">Single-Choice & Unlimited Multiple-Choice</h2>
              <p className="mt-2 max-w-2xl text-body text-[var(--color-text-secondary)]">
                Multiple-choice selection imposes no arbitrary limit. Selection is always
                communicated with both surface/border changes and a visible radio or checkbox
                indicator.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Surface variant="flat" className="flex flex-col gap-4 p-6">
                <EditorialLabel>Single-Choice Selection Cards</EditorialLabel>
                <div
                  role="radiogroup"
                  aria-label="Check-in cadence"
                  className="flex flex-col gap-3"
                >
                  {[
                    { id: 'weekly', title: 'Once a week', desc: 'A calm weekly reflection' },
                    { id: 'monthly', title: 'Once a month', desc: 'Monthly overview & goals' },
                  ].map((item) => (
                    <SelectionCard
                      key={item.id}
                      mode="single"
                      title={item.title}
                      description={item.desc}
                      selected={singleCard === item.id}
                      onSelect={() => setSingleCard(item.id)}
                    />
                  ))}
                </div>
              </Surface>

              <Surface variant="flat" className="flex flex-col gap-4 p-6">
                <EditorialLabel>
                  Unlimited Multiple-Choice ({multiCards.length} selected)
                </EditorialLabel>
                <div role="group" aria-label="Financial challenges" className="flex flex-col gap-3">
                  {MULTI_CHOICE_DEMO.map((item) => (
                    <SelectionCard
                      key={item.id}
                      mode="multiple"
                      title={item.title}
                      description={item.description}
                      icon={item.icon}
                      selected={multiCards.includes(item.id)}
                      onSelect={() => toggleMultiCard(item.id)}
                    />
                  ))}
                </div>
              </Surface>
            </div>

            <Surface variant="flat" className="grid gap-6 p-6 sm:grid-cols-2">
              <RadioGroup legend="Current life stage">
                <Radio
                  name="stage"
                  value="student"
                  label="University student"
                  checked={radioValue === 'student'}
                  onChange={() => setRadioValue('student')}
                />
                <Radio
                  name="stage"
                  value="freelancer"
                  label="Freelancer / self-employed"
                  checked={radioValue === 'freelancer'}
                  onChange={() => setRadioValue('freelancer')}
                />
              </RadioGroup>

              <div className="flex flex-col gap-2">
                <p className="mb-1 text-body-small font-semibold">Goals (Checkbox)</p>
                <Checkbox
                  label="Gain clarity on monthly spending"
                  checked={checkboxValues.includes('clarity')}
                  onChange={() => toggleCheckbox('clarity')}
                />
                <Checkbox
                  label="Build an emergency buffer"
                  checked={checkboxValues.includes('buffer')}
                  onChange={() => toggleCheckbox('buffer')}
                />
                <Checkbox
                  label="Indeterminate example"
                  indeterminate
                  checked={false}
                  onChange={() => {}}
                />
              </div>
            </Surface>
          </section>

          <Divider />

          {/* Section I — Progress & Navigation Primitives */}
          <section id="section-i" className="scroll-mt-24 flex flex-col gap-6">
            <div>
              <EditorialLabel>Section I — Progress & Navigation</EditorialLabel>
              <h2 className="mt-1 text-heading-2">Linear, Segmented & Language Controls</h2>
            </div>

            <Surface variant="flat" className="flex flex-col gap-6 p-6">
              <div className="flex flex-col gap-3">
                <LinearProgress value={linearProgress} label="Question progress" showPercentage />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setLinearProgress((v) => Math.max(0, v - 15))}
                  >
                    -15%
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setLinearProgress((v) => Math.min(100, v + 15))}
                  >
                    +15%
                  </Button>
                </div>
              </div>

              <Divider />

              <div className="flex flex-col gap-3">
                <SegmentedProgress
                  currentIndex={segmentIndex}
                  segments={[
                    { id: 'intro', label: 'Context' },
                    { id: 'challenges', label: 'Challenges' },
                    { id: 'habits', label: 'Habits' },
                    { id: 'consent', label: 'Consent' },
                  ]}
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSegmentIndex((i) => Math.max(0, i - 1))}
                  >
                    Previous Section
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSegmentIndex((i) => Math.min(3, i + 1))}
                  >
                    Next Section
                  </Button>
                </div>
              </div>
            </Surface>
          </section>

          <Divider />

          {/* Section J — Feedback & Motion */}
          <section id="section-j" className="scroll-mt-24 flex flex-col gap-6">
            <div>
              <EditorialLabel>Section J — Feedback & Motion</EditorialLabel>
              <h2 className="mt-1 text-heading-2">Alerts, Badges, Spinners & Reveal</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Alert variant="info" title="Calm privacy notice">
                Your financial reflections are kept separate from follow-up contact details.
              </Alert>
              <Alert variant="success" title="Saved">
                Your preferences have been updated.
              </Alert>
              <Alert variant="warning" title="Optional question">
                You can skip any personal question you prefer not to answer.
              </Alert>
              <Alert variant="error" title="Validation error">
                Please select at least one option to continue.
              </Alert>
            </div>

            <Surface
              variant="flat"
              className="flex flex-wrap items-center justify-between gap-4 p-6"
            >
              <div className="flex items-center gap-4">
                <Spinner label="Loading demonstration" />
                <Tooltip content="Helpful contextual tip">
                  <Button size="sm" variant="outline">
                    Hover or focus for tooltip
                  </Button>
                </Tooltip>
              </div>

              <div className="flex items-center gap-4">
                <Button size="sm" variant="secondary" onClick={() => setRevealKey((k) => k + 1)}>
                  Replay Reveal
                </Button>
                <Reveal key={revealKey}>
                  <Badge variant="accent">Editorial Reveal (250ms)</Badge>
                </Reveal>
              </div>
            </Surface>
          </section>

          <Divider />

          {/* Section K — Accessibility */}
          <section id="section-k" className="scroll-mt-24 flex flex-col gap-6">
            <div>
              <EditorialLabel>Section K — Accessibility</EditorialLabel>
              <h2 className="mt-1 text-heading-2">WCAG 2.2 AA Foundations</h2>
            </div>

            <Surface variant="flat" className="grid gap-4 p-6 sm:grid-cols-2">
              <div>
                <p className="text-body-small font-semibold">Keyboard & Focus</p>
                <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
                  All interactive controls use native semantics or WAI-ARIA roles with a 2px{' '}
                  <code>#6666CC</code> focus-visible ring and minimum 44px touch targets on primary
                  actions.
                </p>
              </div>
              <div>
                <p className="text-body-small font-semibold">Reduced Motion & Bilingual Reflow</p>
                <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
                  Root <code>MotionConfig reducedMotion=&quot;user&quot;</code> and CSS{' '}
                  <code>prefers-reduced-motion</code> disable non-essential motion. Fluid clamp()
                  typography and flexible cards prevent Kiswahili text clipping.
                </p>
              </div>
            </Surface>
          </section>
        </main>
      </div>
    </div>
  );
}

export default DesignSystemPage;
