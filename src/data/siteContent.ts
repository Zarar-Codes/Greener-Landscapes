export const SITE_IMAGES = {
  hero: '/src/assets/images/hero_cheltenham_garden_1795779345041.jpg',
  approach: '/src/assets/images/approach_design_studio_1795779340338.jpg',
  gardenDesign: '/src/assets/images/service_garden_design_1795779341042.jpg',
  construction: '/src/assets/images/service_landscape_construction_1795779339593.jpg',
  greenRoof: '/src/assets/images/service_green_roof_1795779343641.jpg',
  lawnsMeadow: '/src/assets/images/service_lawns_meadow_1795779345118.jpg',
  waterFeatures: '/src/assets/images/service_water_natural_1795779344888.jpg',
  leckhampton: '/src/assets/images/project_leckhampton_corten_1795779344088.jpg',
  charltonBridge: '/src/assets/images/project_charlton_bridge_1795779347115.jpg',
} as const;

export const CONTACT_DETAILS = {
  phoneDisplay: '07955 269617',
  phoneHref: 'tel:+447955269617',
  email: 'info@greener-landscapes.co.uk',
  emailHref: 'mailto:info@greener-landscapes.co.uk',
  instagram: 'https://www.instagram.com/greenerlandscapes/',
  facebook: 'https://www.facebook.com/greenerlandscapesconstruction/',
  baseLocation: 'Pittville, Cheltenham, Gloucestershire',
  serviceAreaHeadline: 'Based in Cheltenham. Creating Gardens Across Gloucestershire and Beyond.',
  serviceRadiusSummary:
    'We work primarily across Cheltenham and surrounding Gloucestershire towns and villages within an approximate 30-mile radius, with larger design-and-build commissions considered further afield by arrangement.',
} as const;

export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Our Approach', href: '#approach' },
  { label: 'Services', href: '#services' },
  { label: 'Projects', href: '#projects' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
] as const;

export const APPROACH_PILLARS = [
  {
    index: '01',
    title: 'Understanding the property',
    body: 'We begin by studying levels, drainage, local soil conditions, sunlight and the architecture of your home before sketching a line.',
  },
  {
    index: '02',
    title: 'Designing around how you live',
    body: 'Whether you need a sheltered dining terrace, room for family life or quieter planting borders, the layout is shaped around daily use.',
  },
  {
    index: '03',
    title: 'Selecting honest, lasting materials',
    body: 'Stone, timber, porcelain and recycled aggregates are chosen for how they weather in Gloucestershire conditions, not just how they look on day one.',
  },
  {
    index: '04',
    title: 'Building practical outdoor structure',
    body: 'Retaining walls, sub-bases, drainage and surface levels are engineered properly from below ground upwards so finished surfaces stay true.',
  },
  {
    index: '05',
    title: 'Integrating natural features thoughtfully',
    body: 'From wildflower meadows and wildlife ponds to domestic green roofs and living walls, ecological features are built into the structure of the garden.',
  },
  {
    index: '06',
    title: 'Continuity from concept to completion',
    body: 'Design thinking and hands-on construction sit under one roof, keeping proportions, detailing and build quality aligned throughout the project.',
  },
] as const;

export type ProjectCategoryOption =
  | 'Garden design'
  | 'Full landscaping'
  | 'Paving and patios'
  | 'Fencing and decking'
  | 'Green roofs and living walls'
  | 'Lawns and planting'
  | 'Water features'
  | 'Other landscaping project';

export const PROJECT_TYPE_OPTIONS: ProjectCategoryOption[] = [
  'Garden design',
  'Full landscaping',
  'Paving and patios',
  'Fencing and decking',
  'Green roofs and living walls',
  'Lawns and planting',
  'Water features',
  'Other landscaping project',
];

export interface ServiceCategory {
  id: string;
  tier: 'primary' | 'flagship' | 'secondary';
  categoryLabel: string;
  heading: string;
  description: string;
  secondaryNote?: string;
  capabilities: string[];
  ctaLabel: string;
  enquiryCategory: ProjectCategoryOption;
  image: string;
  imageAlt: string;
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'garden-design',
    tier: 'primary',
    categoryLabel: 'Garden Design',
    heading: 'Design Before the Transformation.',
    description:
      'A considered design helps you picture how your garden will look, feel and function before groundworks begin—giving you clarity on layout, materials and project scope from the outset.',
    secondaryNote:
      'We can create a complete garden design in-house, develop initial concept drawings, or build directly alongside your existing plans or an external garden designer.',
    capabilities: [
      'Initial design concepts',
      'Conceptual sketches & mood boards',
      'Full garden design & scale drawings',
      'Design development & material specification',
      'Working from client-provided plans',
      'Collaboration with external garden designers',
    ],
    ctaLabel: 'Explore Garden Design',
    enquiryCategory: 'Garden design',
    image: SITE_IMAGES.gardenDesign,
    imageAlt: 'Landscape design masterplan drawings alongside limestone, timber and Corten material samples',
  },
  {
    id: 'landscape-construction',
    tier: 'primary',
    categoryLabel: 'Landscape Construction',
    heading: 'Built with Care. Finished with Detail.',
    description:
      'Good design only endures when the groundwork, structural foundations and finishing joints are executed properly. We bring careful material selection and disciplined site workmanship to every build.',
    capabilities: [
      'Complete garden landscaping',
      'Natural stone & porcelain paving and patios',
      'Garden walls & Cotswold dry-stone walls',
      'Bespoke fencing, gates & timber decking',
      'Driveways & threshold paths',
      'Pergolas, gazebos, wooden structures & garden buildings',
    ],
    ctaLabel: 'Discuss a Landscaping Project',
    enquiryCategory: 'Full landscaping',
    image: SITE_IMAGES.construction,
    imageAlt: 'Natural limestone patio paving, wide garden steps, dry-stone retaining wall and horizontal cedar batten fencing',
  },
  {
    id: 'green-roofs-living-walls',
    tier: 'flagship',
    categoryLabel: 'Green Roofs & Living Walls',
    heading: 'Bring Nature into the Architecture.',
    description:
      'Daniel brings substantial specialist experience from the UK green roof industry—covering design, technical planning and construction management—allowing us to build domestic green roofs and living walls with genuine structural understanding.',
    secondaryNote:
      'Whether topping a garden office, an extension or framing a sheltered courtyard with planted vertical greenery, every build is specified around drainage, roof loading and appropriate planting.',
    capabilities: [
      'Domestic green roofs for garden rooms & extensions',
      'Bespoke planted living walls',
      'Technical green roof design & layer build-up',
      'Green roof installation & perimeter detailing',
      'Sedum, wildflower & biodiverse roof planting',
    ],
    ctaLabel: 'Explore Green Roofs and Living Walls',
    enquiryCategory: 'Green roofs and living walls',
    image: SITE_IMAGES.greenRoof,
    imageAlt: 'Western red cedar garden studio topped with an extensive sedum and wildflower green roof and planted living wall',
  },
  {
    id: 'lawns-natural-landscapes',
    tier: 'secondary',
    categoryLabel: 'Lawns & Natural Landscapes',
    heading: 'Natural Spaces with Room to Grow.',
    description:
      'From a freshly prepared natural lawn for everyday family use to low-maintenance artificial turf where heavy shade or wear demands it, or native wildflower meadows that shift with the seasons—we help you choose the surface that suits your garden honestly.',
    capabilities: [
      'Natural turf lawns & soil preparation',
      'Hard-wearing artificial lawns where practical',
      'Wildflower meadows & naturalistic borders',
      'Seasonal planting & structural greenery',
    ],
    ctaLabel: 'Discuss Your Garden',
    enquiryCategory: 'Lawns and planting',
    image: SITE_IMAGES.lawnsMeadow,
    imageAlt: 'Curved natural lawn edged with limestone stepping stones bordering a flowering Cotswold wildflower meadow',
  },
  {
    id: 'water-features',
    tier: 'secondary',
    categoryLabel: 'Water Features & Natural Environments',
    heading: 'Create a More Natural Escape.',
    description:
      'Water brings stillness, reflection and wildlife into a garden. Because every plot has distinct ground conditions, gradients and safety considerations, each pond, rill or natural swimming pool is planned specifically around the site rather than fitted from a template.',
    capabilities: [
      'Architectural garden water features',
      'Wildlife ponds & marginal planting',
      'Estate ponds & lakes',
      'Natural swimming pools',
    ],
    ctaLabel: 'Explore Water Features',
    enquiryCategory: 'Water features',
    image: SITE_IMAGES.waterFeatures,
    imageAlt: 'Natural ecological pond bordered by Cotswold stone, aquatic irises and an oak timber viewing deck',
  },
  {
    id: 'outdoor-structures',
    tier: 'secondary',
    categoryLabel: 'Outdoor Structures & Finishing Details',
    heading: 'The Details That Complete the Garden.',
    description:
      'Overhead shade, evening lighting and carefully judged timber architecture turn a patio into a room you use well past dusk. These finishing elements are integrated cleanly alongside the main build.',
    capabilities: [
      'Bespoke timber pergolas & gazebos',
      'Garden buildings & cedar structures',
      'Custom wooden screening & joinery',
      'Garden lighting & outdoor electrics',
      'Selective tree felling where appropriate',
    ],
    ctaLabel: 'Plan Your Outdoor Space',
    enquiryCategory: 'Other landscaping project',
    image: SITE_IMAGES.hero,
    imageAlt: 'Dark stained cedar pergola over a limestone garden terrace surrounded by perennial borders',
  },
];

export interface PortfolioProject {
  id: string;
  location: string;
  county: string;
  projectType: string;
  filterGroup: 'Design & Build' | 'Green Roofs & Eco' | 'Stone & Structure' | 'Water & Bridges';
  headline: string;
  summary: string;
  features: string[];
  details: string;
  enquiryCategory: ProjectCategoryOption;
  image: string;
  imageAlt: string;
  layoutSpan: 'wide' | 'tall' | 'standard';
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'leckhampton',
    location: 'Leckhampton',
    county: 'Cheltenham',
    projectType: 'Contemporary Town Garden Design & Build',
    filterGroup: 'Design & Build',
    headline: 'Structured Colour in a Compact Town Plot',
    summary:
      'Design and construction of a vibrant, compact Cheltenham town garden balancing crisp contemporary boundaries with layered seasonal planting.',
    features: [
      'Large-format porcelain paving',
      'Horizontal timber batten fencing',
      'Corten metal screening',
      'Pleached boundary trees',
    ],
    details:
      'Careful material contrast gives this compact Leckhampton plot depth and year-round privacy without feeling enclosed. Pleached trees lift greenery above the horizontal batten fence while weathered Corten screening provides a warm architectural focal backdrop.',
    enquiryCategory: 'Full landscaping',
    image: SITE_IMAGES.leckhampton,
    imageAlt: 'Contemporary Leckhampton style town garden with porcelain paving, cedar batten fencing, Corten steel screen and pleached trees',
    layoutSpan: 'wide',
  },
  {
    id: 'andoversford',
    location: 'Andoversford',
    county: 'Gloucestershire',
    projectType: 'Terraced Eco-Garden & Green Roof',
    filterGroup: 'Green Roofs & Eco',
    headline: 'Recycled Terracing, Wildlife Pond & Office Green Roof',
    summary:
      'A terraced garden design-and-build centred around recycled materials, a dedicated wildlife pond and a planted green roof above a garden office.',
    features: [
      'Terraced garden construction',
      'Recycled structural & surfacing materials',
      'Wildlife pond',
      'Domestic green roof above garden office',
    ],
    details:
      'Combining structural terracing with ecological sensitivity, this Andoversford commission demonstrates how everyday garden architecture—including a working garden studio—can integrate living roofs and wildlife habitats seamlessly.',
    enquiryCategory: 'Green roofs and living walls',
    image: SITE_IMAGES.greenRoof,
    imageAlt: 'Garden studio topped with an extensive planted green roof and surrounding landscaped borders',
    layoutSpan: 'standard',
  },
  {
    id: 'charlton-kings',
    location: 'Charlton Kings',
    county: 'Cheltenham',
    projectType: 'Bespoke Garden Bridge & Stream Crossing',
    filterGroup: 'Water & Bridges',
    headline: 'Uniting Two Halves of a Riverside Garden',
    summary:
      'Custom construction of a connecting garden bridge spanning a dividing stream to reunite two previously separated sections of the property.',
    features: [
      'Bespoke timber & structural garden bridge',
      'Stream bank preparation & approaches',
      'Seamless circulation between garden zones',
    ],
    details:
      'Where natural watercourses divide a plot, sensitive structural construction turns a barrier into the defining feature of the garden—opening effortless access across the stream while respecting the surrounding planting.',
    enquiryCategory: 'Water features',
    image: SITE_IMAGES.charltonBridge,
    imageAlt: 'Curved timber footbridge spanning a gentle garden stream bordered by natural stone and woodland ferns',
    layoutSpan: 'standard',
  },
  {
    id: 'horsley',
    location: 'Horsley',
    county: 'Cotswolds',
    projectType: 'Full Garden Build in Designer Collaboration',
    filterGroup: 'Design & Build',
    headline: 'Cotswold Garden Realised with Austin Designworks',
    summary:
      'A comprehensive Cotswold garden transformation built in close collaboration with external designers Austin Designworks.',
    features: [
      'Collaborative build with Austin Designworks',
      'Full hard & soft landscaping delivery',
      'Sympathetic Cotswold material palette',
    ],
    details:
      'Working alongside independent garden designers requires respect for every elevation, junction and planting detail on the drawings. This Horsley commission reflects our commitment to faithful, collaborative construction.',
    enquiryCategory: 'Garden design',
    image: SITE_IMAGES.hero,
    imageAlt: 'Cotswold residential garden with limestone terrace, cedar pergola and architectural perennial planting',
    layoutSpan: 'wide',
  },
  {
    id: 'thrupp',
    location: 'Thrupp',
    county: 'Stroud Valley',
    projectType: 'Dry-Stone Retaining Walls & Terracing',
    filterGroup: 'Stone & Structure',
    headline: 'Traditional Dry-Stone Walling for Hillside Retention',
    summary:
      'Creation of usable terraced garden areas stabilised with traditional dry-stone retaining walls suited to the Stroud Valley landscape.',
    features: [
      'Hand-built dry-stone retaining walls',
      'Sloped garden terracing & soil retention',
      'Natural limestone detailing',
    ],
    details:
      'Sloping Cotswold valleys demand retaining structures that drain naturally and sit quietly within the local vernacular. Dry-stone walling resolves significant level changes while creating warm microclimates for planting.',
    enquiryCategory: 'Full landscaping',
    image: SITE_IMAGES.approach,
    imageAlt: 'Hand-built honey Cotswold limestone dry-stone retaining walls terracing a residential garden courtyard',
    layoutSpan: 'standard',
  },
  {
    id: 'bishops-cleeve',
    location: "Bishop's Cleeve",
    county: 'Gloucestershire',
    projectType: 'Sloping New-Build Garden Transformation',
    filterGroup: 'Stone & Structure',
    headline: 'Taming Heavy Clay & Sloping Levels',
    summary:
      'Re-engineering a sloped new-build plot with heavy local clay soil into a calm, structured, low-maintenance outdoor garden.',
    features: [
      'Heavy Gloucestershire clay soil management',
      'Level re-profiling & drainage preparation',
      'Low-maintenance terraced paving & borders',
    ],
    details:
      'New-build plots around Cheltenham frequently contend with compacted clay subsoil and awkward gradients. Proper sub-base preparation and considered terracing turn difficult ground into a reliable, year-round space.',
    enquiryCategory: 'Paving and patios',
    image: SITE_IMAGES.construction,
    imageAlt: 'Terraced limestone patio, stepped access and crisp horizontal fencing resolving a sloped garden',
    layoutSpan: 'standard',
  },
  {
    id: 'moreton-in-marsh',
    location: 'Moreton-in-Marsh',
    county: 'North Cotswolds',
    projectType: 'Platformed Entertaining Garden',
    filterGroup: 'Stone & Structure',
    headline: 'Modern Platformed Levels on an Unusual Slope',
    summary:
      'Transforming an awkwardly contoured sloping garden into a crisp, platformed outdoor entertaining space.',
    features: [
      'Multi-level platformed terrace design',
      'Outdoor dining & seating zones',
      'Clean contemporary boundary detailing',
    ],
    details:
      'Rather than fighting an irregular gradient, stepping the garden into distinct horizontal platforms creates generous, flat zones for dining and gathering while framing outward views across the plot.',
    enquiryCategory: 'Full landscaping',
    image: SITE_IMAGES.lawnsMeadow,
    imageAlt: 'Structured lawn and natural stone walkway opening into soft Cotswold meadow planting',
    layoutSpan: 'standard',
  },
  {
    id: 'cheltenham',
    location: 'Cheltenham',
    county: 'Gloucestershire',
    projectType: 'Residential Paving, Patio & Planting',
    filterGroup: 'Water & Bridges',
    headline: 'Extending Indoor Living into a Natural Retreat',
    summary:
      'Bespoke Cheltenham residential landscaping connecting the home to natural stone terraces, sheltered borders and calm water-side planting.',
    features: [
      'Bespoke patio & natural stone paving',
      'Integrated planting & lawn framing',
      'Complete design-to-build residential delivery',
    ],
    details:
      'Across Cheltenham—from Pittville and Montpellier to suburban family plots—we tailor terraces, boundaries and planting to sit naturally alongside Regency, period and contemporary homes alike.',
    enquiryCategory: 'Paving and patios',
    image: SITE_IMAGES.waterFeatures,
    imageAlt: 'Calm residential water garden framed with weathered stone coping, timber deck and native marginal plants',
    layoutSpan: 'standard',
  },
];

export const ENVIRONMENTAL_PRACTICES = [
  {
    title: 'Recycling & Repurposing on Site',
    description:
      'Where existing stone, aggregates or sound materials can be reused or repurposed within a new layout, we look to retain their value rather than sending usable resources to waste.',
  },
  {
    title: 'Responsible Material Choices',
    description:
      'We guide homeowners towards durable, well-sourced timber, natural stone and long-life hard landscaping materials that age gracefully instead of needing premature replacement.',
  },
  {
    title: 'Green Roofs & Living Walls',
    description:
      'Replacing bare flat roofs and stark boundary walls with engineered sedum, wildflower and vertical planting systems softens residential architecture and introduces living greenery where none stood before.',
  },
  {
    title: 'Wildflower Meadows & Natural Planting',
    description:
      'We design planting schemes and wildflower meadow areas that sit comfortably with Gloucestershire soils and offer seasonal interest, texture and habitat for visiting pollinators.',
  },
  {
    title: 'Wildlife Ponds & Natural Swimming Pools',
    description:
      'Still water bordered by marginal plants creates a quieter, chemical-light focal point that supports garden wildlife alongside everyday enjoyment of the space.',
  },
] as const;

export const TESTIMONIALS = [
  {
    id: 'garden-transformation',
    quote:
      'Dan and his team did a full transformation to our garden and from start to finish him and his team worked so hard and the results were amazing.',
    context: 'Full Garden Transformation',
    source: 'Published customer review via Checkatrade',
    location: 'Cheltenham & Gloucestershire area',
  },
  {
    id: 'bank-reinforcement',
    quote:
      'Contacted Dan at Greener Landscapes for advice and a quote on having our bank reinforced. From start to finish Dan was very helpful and made the process easy. Lots of knowledge and advice.',
    context: 'Stream Bank Reinforcement & Advisory',
    source: 'Published customer review via Checkatrade',
    location: 'Cheltenham & Gloucestershire area',
  },
  {
    id: 'woodwork-repairs',
    quote:
      'Dan and the team were tidy, on time and on budget, working in horrible weather.',
    context: 'Timber Structures & Landscaping Works',
    source: 'Published customer review via Checkatrade',
    location: 'Cheltenham & Gloucestershire area',
  },
] as const;

export const PROCESS_STAGES = [
  {
    number: '01',
    title: 'Initial Conversation',
    description:
      'We listen to your ideas, inspect your garden and discuss how you want to use the space, alongside practical factors such as levels, access, drainage and priorities.',
  },
  {
    number: '02',
    title: 'Design and Planning',
    description:
      'Depending on the scale of the project, we develop concept sketches, mood boards or a full scale garden design—or review plans you already have from an external designer.',
  },
  {
    number: '03',
    title: 'Quotation and Preparation',
    description:
      'We define the agreed scope of work, material specifications and clear written quotation before scheduling construction, so you know exactly what is included.',
  },
  {
    number: '04',
    title: 'Construction and Completion',
    description:
      'Our team carries out the groundworks, structural landscaping, planting and finishing details with care for your property and neighbours, handing over a tidy, completed space.',
  },
] as const;

export const SERVICE_AREAS = [
  'Cheltenham (including Pittville, Leckhampton & Charlton Kings)',
  "Bishop's Cleeve & Tewkesbury",
  'Cirencester & Andoversford',
  'Stroud, Thrupp & Horsley',
  'Moreton-in-Marsh & the North Cotswolds',
  'Gloucester & neighbouring villages within ~30 miles',
] as const;
