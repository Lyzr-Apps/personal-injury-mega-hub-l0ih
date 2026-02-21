'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { cn } from '@/lib/utils'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

import {
  HiScale,
  HiDocumentText,
  HiMagnifyingGlass,
  HiClipboardDocument,
  HiCheck,
  HiArrowPath,
  HiExclamationTriangle,
  HiInformationCircle,
  HiCheckCircle,
  HiLink,
  HiTag,
  HiBookOpen,
  HiCog6Tooth,
  HiShieldCheck,
  HiCube,
  HiSquares2X2,
  HiListBullet,
  HiCommandLine,
  HiChevronDown,
  HiChevronUp,
  HiClock,
  HiRocketLaunch,
  HiFolder,
  HiArrowDownTray,
  HiChatBubbleLeftRight,
  HiStar,
  HiMegaphone,
} from 'react-icons/hi2'

// =========================================================================
// TYPES
// =========================================================================

interface SubcategoryItem {
  name: string
  description: string
  keyword_target: string
  search_volume_estimate?: string
  competition_level?: string
}

interface CategoryHierarchy {
  main_category: string
  category_description?: string
  subcategories: SubcategoryItem[]
}

interface SeoMetadata {
  title_tag: string
  meta_description: string
  h1_tag: string
  primary_keywords: string[]
  secondary_keywords: string[]
  search_intent: string
  schema_markup: string
  schema_markup_recommendation?: string
  url_slug?: string
  canonical_notes?: string
}

interface PillarPage {
  page_title: string
  hero_section: string
  case_types_section: string
  common_injuries_section: string
  legal_process_section: string
  faq_section: string
  cta_section: string
  word_count_estimate?: string
}

interface StrategyData {
  category_hierarchy: CategoryHierarchy
  seo_metadata: SeoMetadata
  pillar_page: PillarPage
  summary: string
}

interface ClusterTopic {
  topic_title: string
  content_brief: string
  target_keyword: string
  search_intent: string
  word_count_target: string
  internal_links: string[]
  priority: string
}

interface ClusterData {
  subcategory: string
  cluster_topics: ClusterTopic[]
  publishing_sequence: string[]
  linking_strategy: string
}

interface DownloadableAsset {
  asset_title: string
  asset_description: string
  asset_type: string
}

interface ResourceData {
  page_title: string
  introduction: string
  educational_content: string
  downloadable_assets: DownloadableAsset[]
  trust_signals: string[]
  consultation_cta: string
  faq_section: string
  seo_metadata: {
    title_tag: string
    meta_description: string
    primary_keyword: string
  }
}

// =========================================================================
// CONSTANTS
// =========================================================================

const AGENT_IDS = {
  STRATEGY_COORDINATOR: '6998f4fb5cb5d92ee525ed0d',
  CATEGORY_ARCHITECT: '6998f4e5eede22c580c015ae',
  SEO_METADATA: '6998f4e6050f06981e3ef582',
  PILLAR_PAGE: '6998f4e61e2ec8b5186f7c73',
  CLUSTER_STRATEGY: '6998f519eede22c580c015b2',
  RESOURCE_PAGE: '6998f51aece90d200d5b8ef4',
} as const

const PI_CATEGORIES = [
  'Motor Vehicle Accidents',
  'Premises Liability',
  'Medical Malpractice',
  'Workplace Injuries',
  'Product Liability',
  'Wrongful Death',
] as const

const AGENTS_INFO = [
  { id: AGENT_IDS.STRATEGY_COORDINATOR, name: 'Strategy Coordinator', role: 'Manager - orchestrates sub-agents', phase: 1 },
  { id: AGENT_IDS.CATEGORY_ARCHITECT, name: 'Category Architect', role: 'Generates category hierarchy', phase: 1 },
  { id: AGENT_IDS.SEO_METADATA, name: 'SEO Metadata Agent', role: 'Creates SEO metadata', phase: 1 },
  { id: AGENT_IDS.PILLAR_PAGE, name: 'Pillar Page Agent', role: 'Produces pillar page content', phase: 1 },
  { id: AGENT_IDS.CLUSTER_STRATEGY, name: 'Cluster Strategy Agent', role: 'Generates cluster system', phase: 2 },
  { id: AGENT_IDS.RESOURCE_PAGE, name: 'Resource Page Agent', role: 'Creates resource page content', phase: 3 },
]

// =========================================================================
// SAMPLE DATA
// =========================================================================

const SAMPLE_STRATEGY: StrategyData = {
  category_hierarchy: {
    main_category: 'Motor Vehicle Accidents',
    subcategories: [
      { name: 'Rear-End Collisions', description: 'Legal representation for victims of rear-end auto collisions, including whiplash and spinal injuries.', keyword_target: 'rear end collision lawyer' },
      { name: 'Truck Accident Claims', description: 'Complex litigation involving commercial truck accidents, FMCSA regulations, and multi-party liability.', keyword_target: 'truck accident attorney' },
      { name: 'Motorcycle Accidents', description: 'Specialized representation for motorcycle crash victims facing unique bias and severe injury claims.', keyword_target: 'motorcycle accident lawyer' },
      { name: 'Drunk Driving Accidents', description: 'Pursuing maximum compensation in DUI/DWI-related crashes including punitive damages.', keyword_target: 'drunk driving accident attorney' },
      { name: 'Pedestrian Accidents', description: 'Advocating for pedestrians struck by vehicles, including crosswalk and intersection incidents.', keyword_target: 'pedestrian accident lawyer' },
    ],
  },
  seo_metadata: {
    title_tag: 'Motor Vehicle Accident Lawyer | Free Consultation | [Firm Name]',
    meta_description: 'Experienced motor vehicle accident attorneys. We handle car, truck, and motorcycle accident cases. No fee unless we win. Free case evaluation.',
    h1_tag: 'Motor Vehicle Accident Attorneys Fighting for Maximum Compensation',
    primary_keywords: ['motor vehicle accident lawyer', 'car accident attorney', 'auto accident law firm'],
    secondary_keywords: ['vehicle collision compensation', 'traffic accident legal help', 'car crash injury claim'],
    search_intent: 'Transactional - users seeking legal representation after a motor vehicle accident',
    schema_markup: '{"@context":"https://schema.org","@type":"LegalService","name":"Motor Vehicle Accident Law","serviceType":"Personal Injury"}',
  },
  pillar_page: {
    page_title: 'Motor Vehicle Accident Lawyers: Your Complete Guide to Getting Maximum Compensation',
    hero_section: '## Every year, millions of Americans are injured in motor vehicle accidents.\n\nIf you or a loved one has been hurt in a car, truck, or motorcycle crash, you deserve experienced legal representation that fights for every dollar of compensation you are owed.\n\nOur team of dedicated motor vehicle accident attorneys has recovered over $500 million for our clients.',
    case_types_section: '## Types of Motor Vehicle Accident Cases We Handle\n\n- **Rear-End Collisions** - The most common type of car accident, often causing whiplash and soft tissue injuries\n- **Head-On Collisions** - Among the most dangerous crashes, frequently resulting in catastrophic injuries\n- **T-Bone Accidents** - Side-impact collisions at intersections that can cause severe harm\n- **Multi-Vehicle Pileups** - Complex cases involving multiple parties and insurance companies\n- **Hit-and-Run Accidents** - We help identify at-fault drivers and pursue uninsured motorist claims',
    common_injuries_section: '## Common Injuries in Motor Vehicle Accidents\n\n- Whiplash and neck injuries\n- Traumatic brain injuries (TBI)\n- Spinal cord injuries and paralysis\n- Broken bones and fractures\n- Internal organ damage\n- Burns and scarring\n- Emotional trauma and PTSD',
    legal_process_section: '## The Legal Process After a Motor Vehicle Accident\n\n1. **Free Consultation** - We evaluate your case at no cost\n2. **Investigation** - Our team gathers evidence, police reports, and witness statements\n3. **Medical Documentation** - We work with medical experts to document your injuries\n4. **Demand Letter** - We present a strong demand to the insurance company\n5. **Negotiation** - Skilled negotiation to reach a fair settlement\n6. **Trial** - If needed, we are prepared to fight in court for maximum compensation',
    faq_section: '## Frequently Asked Questions\n\n**Q: How long do I have to file a claim?**\nA: The statute of limitations varies by state, typically 2-3 years from the date of the accident.\n\n**Q: What if I was partially at fault?**\nA: You may still recover compensation under comparative negligence laws.\n\n**Q: How much is my case worth?**\nA: Every case is unique. Factors include medical expenses, lost wages, pain and suffering, and future care needs.',
    cta_section: '## Get Your Free Case Evaluation Today\n\nDo not wait - evidence can disappear and deadlines can pass. Contact our team now for a free, no-obligation consultation.\n\n**Call (555) 123-4567** or fill out the form below.',
  },
  summary: 'Complete content strategy generated for Motor Vehicle Accidents. The strategy includes a 5-subcategory hierarchy with keyword targets, comprehensive SEO metadata optimized for transactional search intent, and a full pillar page with hero section, case types, common injuries, legal process overview, FAQs, and a strong call-to-action.',
}

const SAMPLE_CLUSTER: ClusterData = {
  subcategory: 'Rear-End Collisions',
  cluster_topics: [
    { topic_title: 'What to Do After a Rear-End Collision: Step-by-Step Guide', content_brief: 'Comprehensive guide covering immediate steps, evidence preservation, medical attention, and when to contact an attorney.', target_keyword: 'what to do after rear end collision', search_intent: 'Informational', word_count_target: '2,500', internal_links: ['Pillar: Motor Vehicle Accidents', 'Rear-End Collision Injuries'], priority: 'High' },
    { topic_title: 'Rear-End Collision Injuries: Types, Symptoms, and Compensation', content_brief: 'Detailed overview of common injuries from rear-end crashes including whiplash, TBI, and spinal injuries with expected compensation ranges.', target_keyword: 'rear end collision injuries', search_intent: 'Informational', word_count_target: '3,000', internal_links: ['Pillar: Motor Vehicle Accidents', 'What to Do After a Rear-End Collision'], priority: 'High' },
    { topic_title: 'Who Is at Fault in a Rear-End Collision?', content_brief: 'Explaining fault determination, rear-end collision presumption, and exceptions where the lead driver may be liable.', target_keyword: 'who is at fault rear end collision', search_intent: 'Informational', word_count_target: '2,000', internal_links: ['Pillar: Motor Vehicle Accidents', 'Comparative Negligence Guide'], priority: 'Medium' },
    { topic_title: 'Average Settlement for Rear-End Collision Cases', content_brief: 'Data-driven analysis of settlement ranges by injury severity, with factors that increase or decrease settlement value.', target_keyword: 'rear end collision settlement', search_intent: 'Transactional', word_count_target: '2,500', internal_links: ['Pillar: Motor Vehicle Accidents', 'Rear-End Collision Injuries'], priority: 'High' },
  ],
  publishing_sequence: [
    'Week 1: Publish pillar page - Motor Vehicle Accidents overview',
    'Week 2: What to Do After a Rear-End Collision (foundational informational)',
    'Week 3: Rear-End Collision Injuries (supports pillar and settlement topics)',
    'Week 4: Who Is at Fault in a Rear-End Collision (builds topical depth)',
    'Week 5: Average Settlement for Rear-End Collision Cases (transactional intent capture)',
  ],
  linking_strategy: 'Hub-and-spoke model: All cluster articles link back to the Motor Vehicle Accidents pillar page. Cross-link related cluster articles where natural context exists. Use keyword-rich anchor text for internal links. Each cluster article should link to at least 2 other cluster articles and the pillar page. Add the pillar page link in the introduction and conclusion of each cluster article.',
}

const SAMPLE_RESOURCE: ResourceData = {
  page_title: 'Free Rear-End Collision Resources: Checklists, Guides & Legal Information',
  introduction: 'Being involved in a rear-end collision can be overwhelming. We have compiled these free resources to help you understand your rights, document your case, and take the right steps toward recovery and fair compensation.',
  educational_content: '## Understanding Rear-End Collisions\n\nRear-end collisions account for approximately 29% of all car accidents in the United States. While often dismissed as "minor fender benders," these crashes can cause serious injuries that may not be immediately apparent.\n\n### Key Statistics\n- Over 1.7 million rear-end collisions occur annually in the U.S.\n- Whiplash injuries can take 24-72 hours to manifest symptoms\n- The average medical cost for rear-end collision injuries exceeds $10,000\n\n### Your Legal Rights\nAs a rear-end collision victim, you have the right to:\n- Seek full compensation for medical expenses\n- Recover lost wages and future earning capacity\n- Claim pain and suffering damages\n- Pursue punitive damages in cases of gross negligence',
  downloadable_assets: [
    { asset_title: 'Accident Scene Documentation Checklist', asset_description: 'Step-by-step checklist for documenting the scene, collecting witness information, and preserving evidence after a rear-end collision.', asset_type: 'PDF Checklist' },
    { asset_title: 'Medical Treatment Tracking Worksheet', asset_description: 'Organized worksheet to track all medical visits, treatments, medications, and expenses related to your collision injuries.', asset_type: 'Excel Worksheet' },
    { asset_title: 'Insurance Communication Log Template', asset_description: 'Template for recording all communications with insurance companies, including dates, representatives, and key details discussed.', asset_type: 'PDF Template' },
  ],
  trust_signals: [
    'Over 15 years of personal injury litigation experience',
    'More than $500 million recovered for our clients',
    'No fee unless we win your case - 100% contingency',
    'AV Preeminent rated by Martindale-Hubbell',
    'Featured in Super Lawyers and Best Lawyers in America',
  ],
  consultation_cta: '## Schedule Your Free Consultation\n\nEvery rear-end collision case is unique. Let our experienced attorneys review your case at no cost. We work on a contingency fee basis, meaning you pay nothing unless we secure compensation for you.\n\n**Call us today at (555) 123-4567** or complete the online form for a free case evaluation within 24 hours.',
  faq_section: '## Frequently Asked Questions About Rear-End Collisions\n\n**Q: Should I accept the insurance company\'s first offer?**\nA: Generally, no. First offers are typically far below the true value of your claim. An experienced attorney can negotiate for significantly higher compensation.\n\n**Q: How long does a rear-end collision case take?**\nA: Most cases settle within 6-12 months, though complex cases may take longer. We prioritize both speed and maximum recovery.\n\n**Q: What if I did not feel injured right away?**\nA: Many rear-end collision injuries, especially whiplash and soft tissue injuries, have delayed symptoms. Seek medical attention promptly and document everything.',
  seo_metadata: {
    title_tag: 'Free Rear-End Collision Resources | Checklists & Legal Guides',
    meta_description: 'Download free rear-end collision resources including accident checklists, medical tracking worksheets, and legal guides. Expert information from experienced PI attorneys.',
    primary_keyword: 'rear end collision resources',
  },
}

// =========================================================================
// HELPERS
// =========================================================================

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-slate-100">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-slate-100">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-slate-50">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm text-slate-300">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm text-slate-300">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-slate-300">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold text-slate-100">{part}</strong> : part
  )
}

function parseAgentResponse(result: any) {
  if (result?.response?.result) {
    const data = result.response.result
    if (data.category_hierarchy || data.subcategory || data.page_title || data.cluster_topics || data.seo_metadata || data.pillar_page || data.summary) {
      return data
    }
  }
  if (result?.response?.message) {
    try {
      const parsed = JSON.parse(result.response.message)
      return parsed
    } catch {
      /* ignore */
    }
  }
  return result?.response?.result || result?.response || {}
}

// =========================================================================
// SUB-COMPONENTS
// =========================================================================

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    const success = await copyToClipboard(text)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [text])

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="sm" onClick={handleCopy} className="h-7 px-2 text-slate-400 hover:text-amber-400 hover:bg-slate-700">
            {copied ? <HiCheck className="h-3.5 w-3.5 text-emerald-400" /> : <HiClipboardDocument className="h-3.5 w-3.5" />}
            {label && <span className="ml-1 text-xs">{label}</span>}
          </Button>
        </TooltipTrigger>
        <TooltipContent><p>{copied ? 'Copied!' : 'Copy to clipboard'}</p></TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

function PhaseIndicator({ currentPhase, strategyDone, clusterDone, resourceDone }: { currentPhase: number; strategyDone: boolean; clusterDone: boolean; resourceDone: boolean }) {
  const phases = [
    { num: 1, label: 'Strategy', icon: HiCog6Tooth, done: strategyDone },
    { num: 2, label: 'Clusters', icon: HiSquares2X2, done: clusterDone },
    { num: 3, label: 'Resource', icon: HiBookOpen, done: resourceDone },
  ]

  return (
    <div className="flex items-center justify-center gap-2 md:gap-4 py-4">
      {phases.map((phase, idx) => {
        const Icon = phase.icon
        const isActive = currentPhase === phase.num
        const isDone = phase.done
        return (
          <React.Fragment key={phase.num}>
            {idx > 0 && (
              <div className={cn('hidden md:block w-12 h-0.5', phases[idx - 1]?.done ? 'bg-amber-500' : 'bg-slate-700')} />
            )}
            <div className={cn('flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-300', isDone ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400' : isActive ? 'bg-amber-500/10 border-amber-500/40 text-amber-400' : 'bg-slate-800/50 border-slate-700 text-slate-500')}>
              {isDone ? <HiCheckCircle className="h-4 w-4 text-emerald-400" /> : <Icon className="h-4 w-4" />}
              <span className="text-xs font-medium hidden sm:inline">{phase.label}</span>
              <Badge variant="outline" className={cn('text-[10px] h-5', isDone ? 'border-emerald-500/40 text-emerald-400' : isActive ? 'border-amber-500/40 text-amber-400' : 'border-slate-600 text-slate-500')}>
                {phase.num}
              </Badge>
            </div>
          </React.Fragment>
        )
      })}
    </div>
  )
}

function LoadingSkeleton({ lines }: { lines?: number }) {
  const count = lines ?? 5
  return (
    <div className="space-y-3 py-4">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-4 bg-slate-700/50" style={{ width: `${70 + (i % 3) * 10}%` }} />
      ))}
    </div>
  )
}

function StatusMessage({ message, type }: { message: string; type: 'info' | 'error' | 'success' | 'loading' }) {
  if (!message) return null
  const styles: Record<string, string> = {
    info: 'bg-sky-500/10 border-sky-500/30 text-sky-300',
    error: 'bg-red-500/10 border-red-500/30 text-red-300',
    success: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
    loading: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
  }
  const icons: Record<string, React.ComponentType<{ className?: string }>> = {
    info: HiInformationCircle,
    error: HiExclamationTriangle,
    success: HiCheckCircle,
    loading: HiArrowPath,
  }
  const Icon = icons[type] ?? HiInformationCircle
  return (
    <div className={cn('flex items-center gap-2 px-3 py-2 rounded-lg border text-sm', styles[type] ?? styles.info)}>
      <Icon className={cn('h-4 w-4 flex-shrink-0', type === 'loading' && 'animate-spin')} />
      <span>{message}</span>
    </div>
  )
}

function ContentSection({ title, content, icon }: { title: string; content: string; icon?: React.ReactNode }) {
  const [expanded, setExpanded] = useState(true)
  return (
    <div className="border border-slate-700 rounded-lg overflow-hidden">
      <button onClick={() => setExpanded(!expanded)} className="flex items-center justify-between w-full px-4 py-3 bg-slate-800/80 hover:bg-slate-800 transition-colors text-left">
        <div className="flex items-center gap-2">
          {icon}
          <h4 className="text-sm font-semibold text-slate-200">{title}</h4>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton text={content} />
          {expanded ? <HiChevronUp className="h-4 w-4 text-slate-400" /> : <HiChevronDown className="h-4 w-4 text-slate-400" />}
        </div>
      </button>
      {expanded && (
        <div className="px-4 py-3 bg-slate-800/30">
          {renderMarkdown(content)}
        </div>
      )}
    </div>
  )
}

function AgentStatusPanel({ agents, activeAgentId }: { agents: typeof AGENTS_INFO; activeAgentId: string | null }) {
  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader className="py-3 px-4">
        <CardTitle className="text-xs font-medium text-slate-400 flex items-center gap-2">
          <HiCube className="h-3.5 w-3.5" />
          Agent Pipeline
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3 pt-0">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {agents.map((agent) => {
            const isActive = activeAgentId === agent.id
            return (
              <div key={agent.id} className={cn('flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition-all', isActive ? 'bg-amber-500/10 border border-amber-500/30' : 'bg-slate-800/30 border border-slate-700/50')}>
                <div className={cn('h-1.5 w-1.5 rounded-full flex-shrink-0', isActive ? 'bg-amber-400 animate-pulse' : 'bg-slate-600')} />
                <div className="min-w-0">
                  <div className={cn('font-medium truncate', isActive ? 'text-amber-300' : 'text-slate-400')}>{agent.name}</div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// =========================================================================
// ERROR BOUNDARY
// =========================================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
          <div className="text-center p-8 max-w-md">
            <HiExclamationTriangle className="h-10 w-10 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-slate-400 mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-amber-600 text-white rounded-md text-sm hover:bg-amber-500 transition-colors">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// =========================================================================
// MAIN PAGE
// =========================================================================

export default function Page() {
  // --- State ---
  const [selectedCategory, setSelectedCategory] = useState('')
  const [customSubcategory, setCustomSubcategory] = useState('')
  const [resourceTopic, setResourceTopic] = useState('')
  const [resourceTopicSource, setResourceTopicSource] = useState<'cluster' | 'custom'>('cluster')

  const [strategyData, setStrategyData] = useState<StrategyData | null>(null)
  const [clusterData, setClusterData] = useState<ClusterData | null>(null)
  const [resourceData, setResourceData] = useState<ResourceData | null>(null)

  const [strategyLoading, setStrategyLoading] = useState(false)
  const [clusterLoading, setClusterLoading] = useState(false)
  const [resourceLoading, setResourceLoading] = useState(false)

  const [strategyError, setStrategyError] = useState('')
  const [clusterError, setClusterError] = useState('')
  const [resourceError, setResourceError] = useState('')

  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sampleMode, setSampleMode] = useState(false)

  const [activeStrategyTab, setActiveStrategyTab] = useState('hierarchy')

  // --- Derived ---
  const currentPhase = resourceData || resourceLoading ? 3 : clusterData || clusterLoading ? 2 : 1
  const strategyDone = !!strategyData
  const clusterDone = !!clusterData
  const resourceDone = !!resourceData

  const displayStrategy = sampleMode ? SAMPLE_STRATEGY : strategyData
  const displayCluster = sampleMode ? SAMPLE_CLUSTER : clusterData
  const displayResource = sampleMode ? SAMPLE_RESOURCE : resourceData

  // --- Handlers ---
  const handleGenerateStrategy = useCallback(async () => {
    if (!selectedCategory) return
    setStrategyLoading(true)
    setStrategyError('')
    setStrategyData(null)
    setClusterData(null)
    setResourceData(null)
    setActiveAgentId(AGENT_IDS.STRATEGY_COORDINATOR)

    try {
      const prompt = customSubcategory
        ? `Generate a comprehensive content strategy for the PI category "${selectedCategory}" with focus on the subcategory "${customSubcategory}". Include category hierarchy, SEO metadata, and pillar page content.`
        : `Generate a comprehensive content strategy for the PI category "${selectedCategory}". Include category hierarchy with subcategories, SEO metadata, and pillar page content.`

      const result = await callAIAgent(prompt, AGENT_IDS.STRATEGY_COORDINATOR)

      if (result.success) {
        const data = parseAgentResponse(result)
        setStrategyData(data as StrategyData)
      } else {
        setStrategyError(result.error || 'Failed to generate content strategy. Please try again.')
      }
    } catch (err: any) {
      setStrategyError(err?.message || 'An unexpected error occurred.')
    } finally {
      setStrategyLoading(false)
      setActiveAgentId(null)
    }
  }, [selectedCategory, customSubcategory])

  const handleGenerateCluster = useCallback(async () => {
    if (!displayStrategy) return
    setClusterLoading(true)
    setClusterError('')
    setClusterData(null)
    setResourceData(null)
    setActiveAgentId(AGENT_IDS.CLUSTER_STRATEGY)

    try {
      const category = displayStrategy?.category_hierarchy?.main_category ?? selectedCategory
      const subcategories = Array.isArray(displayStrategy?.category_hierarchy?.subcategories)
        ? displayStrategy.category_hierarchy.subcategories.map((s) => s?.name).filter(Boolean).join(', ')
        : ''

      const prompt = `Generate a topical authority cluster system for the PI category "${category}". Subcategories include: ${subcategories}. Create 8-12 cluster topics with content briefs, keyword targets, internal linking maps, and a publishing sequence.`

      const result = await callAIAgent(prompt, AGENT_IDS.CLUSTER_STRATEGY)

      if (result.success) {
        const data = parseAgentResponse(result)
        setClusterData(data as ClusterData)
      } else {
        setClusterError(result.error || 'Failed to generate cluster strategy. Please try again.')
      }
    } catch (err: any) {
      setClusterError(err?.message || 'An unexpected error occurred.')
    } finally {
      setClusterLoading(false)
      setActiveAgentId(null)
    }
  }, [displayStrategy, selectedCategory])

  const handleGenerateResource = useCallback(async () => {
    if (!resourceTopic) return
    setResourceLoading(true)
    setResourceError('')
    setResourceData(null)
    setActiveAgentId(AGENT_IDS.RESOURCE_PAGE)

    try {
      const category = displayStrategy?.category_hierarchy?.main_category ?? selectedCategory
      const prompt = `Generate a comprehensive resource page for the topic "${resourceTopic}" under the PI category "${category}". Include educational content, downloadable assets suggestions, trust signals, consultation CTA, FAQ section, and SEO metadata.`

      const result = await callAIAgent(prompt, AGENT_IDS.RESOURCE_PAGE)

      if (result.success) {
        const data = parseAgentResponse(result)
        setResourceData(data as ResourceData)
      } else {
        setResourceError(result.error || 'Failed to generate resource page. Please try again.')
      }
    } catch (err: any) {
      setResourceError(err?.message || 'An unexpected error occurred.')
    } finally {
      setResourceLoading(false)
      setActiveAgentId(null)
    }
  }, [resourceTopic, displayStrategy, selectedCategory])

  // --- Priority badge helpers ---
  const getPriorityClasses = (priority: string) => {
    const p = (priority ?? '').toLowerCase()
    if (p === 'high') return 'bg-red-500/20 text-red-300 border-red-500/30'
    if (p === 'medium') return 'bg-amber-500/20 text-amber-300 border-amber-500/30'
    return 'bg-sky-500/20 text-sky-300 border-sky-500/30'
  }

  const getIntentClasses = (intent: string) => {
    const i = (intent ?? '').toLowerCase()
    if (i.includes('transactional')) return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    if (i.includes('informational')) return 'bg-sky-500/20 text-sky-300 border-sky-500/30'
    return 'bg-purple-500/20 text-purple-300 border-purple-500/30'
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-100">
        {/* ===== HEADER ===== */}
        <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/30">
                <HiScale className="h-6 w-6 text-amber-400" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-50">PI Content Authority Engine</h1>
                <p className="text-xs text-slate-400">AI-Powered Content Strategy for Personal Injury Law Firms</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-slate-400 cursor-pointer">Sample Data</Label>
              <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} className="data-[state=checked]:bg-amber-500" />
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
          {/* ===== PHASE INDICATOR ===== */}
          <PhaseIndicator currentPhase={currentPhase} strategyDone={sampleMode || strategyDone} clusterDone={sampleMode || clusterDone} resourceDone={sampleMode || resourceDone} />

          {/* ===== PHASE 1: STRATEGY BUILDER ===== */}
          <section id="phase-1">
            <Card className="bg-slate-800/60 border-slate-700">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="border-amber-500/40 text-amber-400 text-[10px]">Phase 1</Badge>
                  <CardTitle className="text-base text-slate-100">Content Strategy Builder</CardTitle>
                </div>
                <CardDescription className="text-slate-400 text-sm">
                  Select a personal injury category to generate a comprehensive content strategy with category hierarchy, SEO metadata, and pillar page content.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs text-slate-300">PI Category *</Label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="bg-slate-900 border-slate-700 text-slate-200 focus:border-amber-500">
                        <SelectValue placeholder="Select a category..." />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        {PI_CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat} className="text-slate-200 focus:bg-slate-700 focus:text-slate-100">{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-slate-300">Custom Subcategory (Optional)</Label>
                    <Input
                      placeholder="e.g., Rideshare Accidents"
                      value={customSubcategory}
                      onChange={(e) => setCustomSubcategory(e.target.value)}
                      className="bg-slate-900 border-slate-700 text-slate-200 placeholder:text-slate-500 focus:border-amber-500"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      onClick={handleGenerateStrategy}
                      disabled={!selectedCategory || strategyLoading}
                      className="w-full bg-amber-600 hover:bg-amber-500 text-white disabled:bg-slate-700 disabled:text-slate-500"
                    >
                      {strategyLoading ? (
                        <><HiArrowPath className="h-4 w-4 mr-2 animate-spin" /> Generating Strategy...</>
                      ) : (
                        <><HiRocketLaunch className="h-4 w-4 mr-2" /> Generate Content Strategy</>
                      )}
                    </Button>
                  </div>
                </div>

                {strategyError && <StatusMessage message={strategyError} type="error" />}
                {strategyLoading && (
                  <div className="space-y-3">
                    <StatusMessage message="Strategy Coordinator is orchestrating Category Architect, SEO Metadata, and Pillar Page agents..." type="loading" />
                    <LoadingSkeleton lines={6} />
                  </div>
                )}

                {/* Strategy Results */}
                {displayStrategy && !strategyLoading && (
                  <div className="space-y-4 mt-4">
                    {/* Summary */}
                    {displayStrategy?.summary && (
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                        <HiCheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-slate-300">{renderMarkdown(displayStrategy.summary)}</div>
                      </div>
                    )}

                    <Tabs value={activeStrategyTab} onValueChange={setActiveStrategyTab} className="w-full">
                      <TabsList className="bg-slate-900 border border-slate-700 w-full grid grid-cols-3">
                        <TabsTrigger value="hierarchy" className="text-xs data-[state=active]:bg-amber-600 data-[state=active]:text-white text-slate-400">
                          <HiListBullet className="h-3.5 w-3.5 mr-1" /> Hierarchy
                        </TabsTrigger>
                        <TabsTrigger value="seo" className="text-xs data-[state=active]:bg-amber-600 data-[state=active]:text-white text-slate-400">
                          <HiMagnifyingGlass className="h-3.5 w-3.5 mr-1" /> SEO
                        </TabsTrigger>
                        <TabsTrigger value="pillar" className="text-xs data-[state=active]:bg-amber-600 data-[state=active]:text-white text-slate-400">
                          <HiDocumentText className="h-3.5 w-3.5 mr-1" /> Pillar Page
                        </TabsTrigger>
                      </TabsList>

                      {/* Tab 1: Category Hierarchy */}
                      <TabsContent value="hierarchy" className="mt-4">
                        <div className="space-y-4">
                          {displayStrategy?.category_hierarchy?.main_category && (
                            <div className="flex items-center gap-2 mb-2">
                              <HiFolder className="h-4 w-4 text-amber-400" />
                              <span className="text-sm font-semibold text-slate-200">Main Category:</span>
                              <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30">{displayStrategy.category_hierarchy.main_category}</Badge>
                            </div>
                          )}
                          {displayStrategy?.category_hierarchy?.category_description && (
                            <p className="text-sm text-slate-400">{displayStrategy.category_hierarchy.category_description}</p>
                          )}
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="border-b border-slate-700">
                                  <th className="text-left py-2 px-3 text-slate-400 font-medium text-xs">Subcategory</th>
                                  <th className="text-left py-2 px-3 text-slate-400 font-medium text-xs">Description</th>
                                  <th className="text-left py-2 px-3 text-slate-400 font-medium text-xs">Keyword Target</th>
                                </tr>
                              </thead>
                              <tbody>
                                {Array.isArray(displayStrategy?.category_hierarchy?.subcategories) && displayStrategy.category_hierarchy.subcategories.map((sub, idx) => (
                                  <tr key={idx} className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors">
                                    <td className="py-2.5 px-3 font-medium text-slate-200">{sub?.name ?? ''}</td>
                                    <td className="py-2.5 px-3 text-slate-400 text-xs">{sub?.description ?? ''}</td>
                                    <td className="py-2.5 px-3">
                                      <Badge variant="outline" className="border-sky-500/30 text-sky-300 text-[10px]">{sub?.keyword_target ?? ''}</Badge>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          {!(Array.isArray(displayStrategy?.category_hierarchy?.subcategories) && (displayStrategy?.category_hierarchy?.subcategories?.length ?? 0) > 0) && (
                            <p className="text-sm text-slate-500 italic py-4 text-center">No subcategories available.</p>
                          )}
                        </div>
                      </TabsContent>

                      {/* Tab 2: SEO Metadata */}
                      <TabsContent value="seo" className="mt-4">
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1 p-3 rounded-lg bg-slate-900/50 border border-slate-700">
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-400 font-medium">Title Tag</span>
                                <CopyButton text={displayStrategy?.seo_metadata?.title_tag ?? ''} />
                              </div>
                              <p className="text-sm text-slate-200 font-medium">{displayStrategy?.seo_metadata?.title_tag ?? 'N/A'}</p>
                            </div>
                            <div className="space-y-1 p-3 rounded-lg bg-slate-900/50 border border-slate-700">
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-400 font-medium">H1 Tag</span>
                                <CopyButton text={displayStrategy?.seo_metadata?.h1_tag ?? ''} />
                              </div>
                              <p className="text-sm text-slate-200 font-medium">{displayStrategy?.seo_metadata?.h1_tag ?? 'N/A'}</p>
                            </div>
                          </div>
                          <div className="space-y-1 p-3 rounded-lg bg-slate-900/50 border border-slate-700">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-slate-400 font-medium">Meta Description</span>
                              <CopyButton text={displayStrategy?.seo_metadata?.meta_description ?? ''} />
                            </div>
                            <p className="text-sm text-slate-300">{displayStrategy?.seo_metadata?.meta_description ?? 'N/A'}</p>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2 p-3 rounded-lg bg-slate-900/50 border border-slate-700">
                              <span className="text-xs text-slate-400 font-medium">Primary Keywords</span>
                              <div className="flex flex-wrap gap-1.5">
                                {Array.isArray(displayStrategy?.seo_metadata?.primary_keywords) && displayStrategy.seo_metadata.primary_keywords.map((kw, idx) => (
                                  <Badge key={idx} className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-[10px]">{kw}</Badge>
                                ))}
                                {!(Array.isArray(displayStrategy?.seo_metadata?.primary_keywords) && (displayStrategy?.seo_metadata?.primary_keywords?.length ?? 0) > 0) && (
                                  <span className="text-xs text-slate-500 italic">None</span>
                                )}
                              </div>
                            </div>
                            <div className="space-y-2 p-3 rounded-lg bg-slate-900/50 border border-slate-700">
                              <span className="text-xs text-slate-400 font-medium">Secondary Keywords</span>
                              <div className="flex flex-wrap gap-1.5">
                                {Array.isArray(displayStrategy?.seo_metadata?.secondary_keywords) && displayStrategy.seo_metadata.secondary_keywords.map((kw, idx) => (
                                  <Badge key={idx} variant="outline" className="border-slate-600 text-slate-300 text-[10px]">{kw}</Badge>
                                ))}
                                {!(Array.isArray(displayStrategy?.seo_metadata?.secondary_keywords) && (displayStrategy?.seo_metadata?.secondary_keywords?.length ?? 0) > 0) && (
                                  <span className="text-xs text-slate-500 italic">None</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1 p-3 rounded-lg bg-slate-900/50 border border-slate-700">
                              <span className="text-xs text-slate-400 font-medium">Search Intent</span>
                              <p className="text-sm text-slate-200">{displayStrategy?.seo_metadata?.search_intent ?? 'N/A'}</p>
                            </div>
                            {displayStrategy?.seo_metadata?.url_slug && (
                              <div className="space-y-1 p-3 rounded-lg bg-slate-900/50 border border-slate-700">
                                <span className="text-xs text-slate-400 font-medium">URL Slug</span>
                                <p className="text-sm text-slate-200 font-mono">{displayStrategy.seo_metadata.url_slug}</p>
                              </div>
                            )}
                          </div>
                          {(displayStrategy?.seo_metadata?.schema_markup || displayStrategy?.seo_metadata?.schema_markup_recommendation) && (
                            <Accordion type="single" collapsible className="w-full">
                              <AccordionItem value="schema" className="border-slate-700">
                                <AccordionTrigger className="text-sm text-slate-300 hover:text-slate-100 py-2">
                                  <div className="flex items-center gap-2">
                                    <HiCommandLine className="h-3.5 w-3.5" />
                                    Schema Markup
                                  </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                  <div className="bg-slate-900 rounded-md p-3 border border-slate-700 relative">
                                    <div className="absolute top-2 right-2">
                                      <CopyButton text={displayStrategy?.seo_metadata?.schema_markup ?? displayStrategy?.seo_metadata?.schema_markup_recommendation ?? ''} label="Copy" />
                                    </div>
                                    <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap overflow-x-auto pr-20">{displayStrategy?.seo_metadata?.schema_markup ?? displayStrategy?.seo_metadata?.schema_markup_recommendation ?? ''}</pre>
                                  </div>
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>
                          )}
                          {displayStrategy?.seo_metadata?.canonical_notes && (
                            <div className="space-y-1 p-3 rounded-lg bg-slate-900/50 border border-slate-700">
                              <span className="text-xs text-slate-400 font-medium">Canonical Notes</span>
                              <p className="text-sm text-slate-300">{displayStrategy.seo_metadata.canonical_notes}</p>
                            </div>
                          )}
                        </div>
                      </TabsContent>

                      {/* Tab 3: Pillar Page */}
                      <TabsContent value="pillar" className="mt-4">
                        <ScrollArea className="max-h-[600px]">
                          <div className="space-y-4 pr-2">
                            {displayStrategy?.pillar_page?.page_title && (
                              <div className="flex items-center justify-between mb-2">
                                <h3 className="text-base font-bold text-slate-100">{displayStrategy.pillar_page.page_title}</h3>
                                <CopyButton text={JSON.stringify(displayStrategy.pillar_page, null, 2)} label="Copy All" />
                              </div>
                            )}
                            {displayStrategy?.pillar_page?.word_count_estimate && (
                              <Badge variant="outline" className="border-slate-600 text-slate-400 text-[10px]">Est. {displayStrategy.pillar_page.word_count_estimate} words</Badge>
                            )}
                            {displayStrategy?.pillar_page?.hero_section && (
                              <ContentSection title="Hero Section" content={displayStrategy.pillar_page.hero_section} icon={<HiStar className="h-4 w-4 text-amber-400" />} />
                            )}
                            {displayStrategy?.pillar_page?.case_types_section && (
                              <ContentSection title="Case Types" content={displayStrategy.pillar_page.case_types_section} icon={<HiScale className="h-4 w-4 text-sky-400" />} />
                            )}
                            {displayStrategy?.pillar_page?.common_injuries_section && (
                              <ContentSection title="Common Injuries" content={displayStrategy.pillar_page.common_injuries_section} icon={<HiExclamationTriangle className="h-4 w-4 text-red-400" />} />
                            )}
                            {displayStrategy?.pillar_page?.legal_process_section && (
                              <ContentSection title="Legal Process" content={displayStrategy.pillar_page.legal_process_section} icon={<HiDocumentText className="h-4 w-4 text-emerald-400" />} />
                            )}
                            {displayStrategy?.pillar_page?.faq_section && (
                              <ContentSection title="FAQ Section" content={displayStrategy.pillar_page.faq_section} icon={<HiChatBubbleLeftRight className="h-4 w-4 text-purple-400" />} />
                            )}
                            {displayStrategy?.pillar_page?.cta_section && (
                              <ContentSection title="Call to Action" content={displayStrategy.pillar_page.cta_section} icon={<HiMegaphone className="h-4 w-4 text-amber-400" />} />
                            )}
                          </div>
                        </ScrollArea>
                      </TabsContent>
                    </Tabs>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          {/* ===== PHASE 2: CLUSTER STRATEGY ===== */}
          {(displayStrategy || sampleMode) && (
            <section id="phase-2">
              <Card className="bg-slate-800/60 border-slate-700">
                <CardHeader>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-sky-500/40 text-sky-400 text-[10px]">Phase 2</Badge>
                      <CardTitle className="text-base text-slate-100">Cluster Strategy System</CardTitle>
                    </div>
                    <Button
                      onClick={handleGenerateCluster}
                      disabled={clusterLoading || (!strategyDone && !sampleMode)}
                      className="bg-sky-600 hover:bg-sky-500 text-white disabled:bg-slate-700 disabled:text-slate-500"
                      size="sm"
                    >
                      {clusterLoading ? (
                        <><HiArrowPath className="h-3.5 w-3.5 mr-1.5 animate-spin" /> Generating...</>
                      ) : (
                        <><HiSquares2X2 className="h-3.5 w-3.5 mr-1.5" /> Generate Cluster System</>
                      )}
                    </Button>
                  </div>
                  <CardDescription className="text-slate-400 text-sm">
                    Generate a topical authority cluster system with interconnected content topics, internal linking strategy, and publishing sequence.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {clusterError && <StatusMessage message={clusterError} type="error" />}
                  {clusterLoading && (
                    <div className="space-y-3">
                      <StatusMessage message="Cluster Strategy Agent is generating topical clusters with linking maps and publishing sequence..." type="loading" />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Array.from({ length: 4 }).map((_, i) => (
                          <Skeleton key={i} className="h-36 bg-slate-700/30 rounded-lg" />
                        ))}
                      </div>
                    </div>
                  )}

                  {displayCluster && !clusterLoading && (
                    <div className="space-y-6">
                      {/* Subcategory header */}
                      {displayCluster?.subcategory && (
                        <div className="flex items-center gap-2">
                          <HiTag className="h-4 w-4 text-sky-400" />
                          <span className="text-sm text-slate-300">Cluster for:</span>
                          <Badge className="bg-sky-500/20 text-sky-300 border-sky-500/30">{displayCluster.subcategory}</Badge>
                        </div>
                      )}

                      {/* Cluster Topics Grid */}
                      <div>
                        <h4 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                          <HiSquares2X2 className="h-4 w-4 text-sky-400" />
                          Cluster Topics ({Array.isArray(displayCluster?.cluster_topics) ? displayCluster.cluster_topics.length : 0})
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {Array.isArray(displayCluster?.cluster_topics) && displayCluster.cluster_topics.map((topic, idx) => (
                            <Card key={idx} className="bg-slate-900/60 border-slate-700 hover:border-slate-600 transition-colors">
                              <CardContent className="p-4 space-y-3">
                                <div className="flex items-start justify-between gap-2">
                                  <h5 className="text-sm font-semibold text-slate-100 leading-tight">{topic?.topic_title ?? `Topic ${idx + 1}`}</h5>
                                  <Badge variant="outline" className={cn('text-[10px] flex-shrink-0', getPriorityClasses(topic?.priority ?? ''))}>
                                    {topic?.priority ?? 'N/A'}
                                  </Badge>
                                </div>
                                <p className="text-xs text-slate-400 leading-relaxed">{topic?.content_brief ?? ''}</p>
                                <div className="flex flex-wrap gap-1.5">
                                  <Badge variant="outline" className="border-amber-500/30 text-amber-300 text-[10px]">
                                    <HiTag className="h-2.5 w-2.5 mr-1" />{topic?.target_keyword ?? ''}
                                  </Badge>
                                  <Badge variant="outline" className={cn('text-[10px]', getIntentClasses(topic?.search_intent ?? ''))}>
                                    {topic?.search_intent ?? ''}
                                  </Badge>
                                  {topic?.word_count_target && (
                                    <Badge variant="outline" className="border-slate-600 text-slate-400 text-[10px]">
                                      {topic.word_count_target} words
                                    </Badge>
                                  )}
                                </div>
                                {Array.isArray(topic?.internal_links) && topic.internal_links.length > 0 && (
                                  <div className="pt-2 border-t border-slate-700/50">
                                    <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1 mb-1">
                                      <HiLink className="h-2.5 w-2.5" /> Internal Links
                                    </span>
                                    <div className="flex flex-wrap gap-1">
                                      {topic.internal_links.map((link, lIdx) => (
                                        <span key={lIdx} className="text-[10px] text-sky-400/80 bg-sky-500/5 px-1.5 py-0.5 rounded">{link}</span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>

                      {/* Publishing Sequence */}
                      {Array.isArray(displayCluster?.publishing_sequence) && displayCluster.publishing_sequence.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                            <HiClock className="h-4 w-4 text-emerald-400" /> Publishing Sequence
                          </h4>
                          <div className="relative pl-6 space-y-3">
                            <div className="absolute left-2 top-1 bottom-1 w-0.5 bg-gradient-to-b from-emerald-500 to-slate-700" />
                            {displayCluster.publishing_sequence.map((step, idx) => (
                              <div key={idx} className="relative flex items-start gap-3">
                                <div className="absolute -left-[17px] top-1 h-3 w-3 rounded-full bg-emerald-500 border-2 border-slate-800 z-10" />
                                <span className="text-xs text-slate-300 leading-relaxed">{step}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Linking Strategy */}
                      {displayCluster?.linking_strategy && (
                        <div className="p-4 rounded-lg bg-sky-500/5 border border-sky-500/20">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-sm font-semibold text-sky-300 flex items-center gap-2">
                              <HiLink className="h-4 w-4" /> Linking Strategy
                            </h4>
                            <CopyButton text={displayCluster.linking_strategy} label="Copy" />
                          </div>
                          <div className="text-sm text-slate-300">{renderMarkdown(displayCluster.linking_strategy)}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {!displayCluster && !clusterLoading && !clusterError && (
                    <div className="text-center py-8 text-slate-500">
                      <HiSquares2X2 className="h-8 w-8 mx-auto mb-2 opacity-40" />
                      <p className="text-sm">Click &quot;Generate Cluster System&quot; to create topical authority clusters from your strategy.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          )}

          {/* ===== PHASE 3: RESOURCE PAGE ===== */}
          {(displayCluster || sampleMode) && (
            <section id="phase-3">
              <Card className="bg-slate-800/60 border-slate-700">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 text-[10px]">Phase 3</Badge>
                    <CardTitle className="text-base text-slate-100">Resource Page Generator</CardTitle>
                  </div>
                  <CardDescription className="text-slate-400 text-sm">
                    Generate a comprehensive resource page with educational content, downloadable assets, trust signals, and SEO optimization.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Topic Selection */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs text-slate-300">Topic Source</Label>
                      <Select value={resourceTopicSource} onValueChange={(v) => { setResourceTopicSource(v as 'cluster' | 'custom'); setResourceTopic(''); }}>
                        <SelectTrigger className="bg-slate-900 border-slate-700 text-slate-200 focus:border-emerald-500">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-700">
                          <SelectItem value="cluster" className="text-slate-200 focus:bg-slate-700 focus:text-slate-100">From Cluster Topics</SelectItem>
                          <SelectItem value="custom" className="text-slate-200 focus:bg-slate-700 focus:text-slate-100">Custom Topic</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs text-slate-300">Resource Topic *</Label>
                      {resourceTopicSource === 'cluster' ? (
                        <Select value={resourceTopic} onValueChange={setResourceTopic}>
                          <SelectTrigger className="bg-slate-900 border-slate-700 text-slate-200 focus:border-emerald-500">
                            <SelectValue placeholder="Select a cluster topic..." />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-slate-700">
                            {Array.isArray(displayCluster?.cluster_topics) && displayCluster.cluster_topics.map((t, idx) => (
                              <SelectItem key={idx} value={t?.topic_title ?? `topic-${idx}`} className="text-slate-200 focus:bg-slate-700 focus:text-slate-100">
                                {t?.topic_title ?? `Topic ${idx + 1}`}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Input
                          placeholder="Enter a custom resource topic..."
                          value={resourceTopic}
                          onChange={(e) => setResourceTopic(e.target.value)}
                          className="bg-slate-900 border-slate-700 text-slate-200 placeholder:text-slate-500 focus:border-emerald-500"
                        />
                      )}
                    </div>

                    <div className="flex items-end">
                      <Button
                        onClick={handleGenerateResource}
                        disabled={!resourceTopic || resourceLoading}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white disabled:bg-slate-700 disabled:text-slate-500"
                      >
                        {resourceLoading ? (
                          <><HiArrowPath className="h-4 w-4 mr-2 animate-spin" /> Generating...</>
                        ) : (
                          <><HiBookOpen className="h-4 w-4 mr-2" /> Generate Resource Page</>
                        )}
                      </Button>
                    </div>
                  </div>

                  {resourceError && <StatusMessage message={resourceError} type="error" />}
                  {resourceLoading && (
                    <div className="space-y-3">
                      <StatusMessage message="Resource Page Agent is creating educational content, downloadable assets, and trust signals..." type="loading" />
                      <LoadingSkeleton lines={8} />
                    </div>
                  )}

                  {/* Resource Page Results */}
                  {displayResource && !resourceLoading && (
                    <ScrollArea className="max-h-[700px]">
                      <div className="space-y-5 mt-2 pr-2">
                        {/* Title */}
                        {displayResource?.page_title && (
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <h3 className="text-lg font-bold text-slate-50">{displayResource.page_title}</h3>
                            <CopyButton text={JSON.stringify(displayResource, null, 2)} label="Copy All" />
                          </div>
                        )}

                        {/* Introduction */}
                        {displayResource?.introduction && (
                          <div className="p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                            <div className="text-sm text-slate-300 leading-relaxed">{renderMarkdown(displayResource.introduction)}</div>
                          </div>
                        )}

                        {/* Educational Content */}
                        {displayResource?.educational_content && (
                          <ContentSection title="Educational Content" content={displayResource.educational_content} icon={<HiBookOpen className="h-4 w-4 text-emerald-400" />} />
                        )}

                        {/* Downloadable Assets */}
                        {Array.isArray(displayResource?.downloadable_assets) && displayResource.downloadable_assets.length > 0 && (
                          <div className="space-y-3">
                            <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                              <HiArrowDownTray className="h-4 w-4 text-amber-400" /> Downloadable Assets
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              {displayResource.downloadable_assets.map((asset, idx) => (
                                <Card key={idx} className="bg-slate-900/60 border-slate-700">
                                  <CardContent className="p-4 space-y-2">
                                    <div className="flex items-start justify-between gap-2">
                                      <h5 className="text-sm font-medium text-slate-200">{asset?.asset_title ?? ''}</h5>
                                      <Badge variant="outline" className="border-amber-500/30 text-amber-300 text-[10px] flex-shrink-0">{asset?.asset_type ?? ''}</Badge>
                                    </div>
                                    <p className="text-xs text-slate-400">{asset?.asset_description ?? ''}</p>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Trust Signals */}
                        {Array.isArray(displayResource?.trust_signals) && displayResource.trust_signals.length > 0 && (
                          <div className="space-y-3">
                            <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                              <HiShieldCheck className="h-4 w-4 text-emerald-400" /> Trust Signals
                            </h4>
                            <div className="space-y-2">
                              {displayResource.trust_signals.map((signal, idx) => (
                                <div key={idx} className="flex items-start gap-2 text-sm">
                                  <HiCheckCircle className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                                  <span className="text-slate-300">{signal}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* CTA */}
                        {displayResource?.consultation_cta && (
                          <div className="p-4 rounded-lg bg-amber-500/5 border border-amber-500/20">
                            <div className="text-sm text-slate-200">{renderMarkdown(displayResource.consultation_cta)}</div>
                          </div>
                        )}

                        {/* FAQ */}
                        {displayResource?.faq_section && (
                          <ContentSection title="Frequently Asked Questions" content={displayResource.faq_section} icon={<HiChatBubbleLeftRight className="h-4 w-4 text-purple-400" />} />
                        )}

                        {/* SEO Metadata */}
                        {displayResource?.seo_metadata && (
                          <Accordion type="single" collapsible className="w-full">
                            <AccordionItem value="resource-seo" className="border-slate-700">
                              <AccordionTrigger className="text-sm text-slate-300 hover:text-slate-100 py-2">
                                <div className="flex items-center gap-2">
                                  <HiMagnifyingGlass className="h-3.5 w-3.5" />
                                  SEO Metadata
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="space-y-3 p-3 rounded-lg bg-slate-900/50 border border-slate-700">
                                  <div className="space-y-1">
                                    <span className="text-xs text-slate-400 font-medium">Title Tag</span>
                                    <p className="text-sm text-slate-200">{displayResource.seo_metadata?.title_tag ?? 'N/A'}</p>
                                  </div>
                                  <Separator className="bg-slate-700" />
                                  <div className="space-y-1">
                                    <span className="text-xs text-slate-400 font-medium">Meta Description</span>
                                    <p className="text-sm text-slate-300">{displayResource.seo_metadata?.meta_description ?? 'N/A'}</p>
                                  </div>
                                  <Separator className="bg-slate-700" />
                                  <div className="space-y-1">
                                    <span className="text-xs text-slate-400 font-medium">Primary Keyword</span>
                                    <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-[10px]">{displayResource.seo_metadata?.primary_keyword ?? 'N/A'}</Badge>
                                  </div>
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        )}
                      </div>
                    </ScrollArea>
                  )}

                  {!displayResource && !resourceLoading && !resourceError && (
                    <div className="text-center py-8 text-slate-500">
                      <HiBookOpen className="h-8 w-8 mx-auto mb-2 opacity-40" />
                      <p className="text-sm">Select a topic and click &quot;Generate Resource Page&quot; to create a comprehensive resource page.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          )}

          {/* ===== AGENT STATUS PANEL ===== */}
          <AgentStatusPanel agents={AGENTS_INFO} activeAgentId={activeAgentId} />
        </main>

        {/* ===== FOOTER ===== */}
        <footer className="border-t border-slate-800 mt-8">
          <div className="max-w-7xl mx-auto px-4 py-4 text-center">
            <p className="text-xs text-slate-500">PI Content Authority Engine -- Powered by AI Agents</p>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  )
}
