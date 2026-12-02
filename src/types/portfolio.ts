export type WorldId =
  | 'neuroverse'
  | 'vision-world'
  | 'applied-intelligence'
  | 'research-station';

export type ProjectCategory =
  | 'Machine Learning'
  | 'Deep Learning'
  | 'Computer Vision'
  | 'Neuroscience'
  | 'BCI'
  | 'Applied AI'
  | 'Research';

export type ProjectVisualizerType =
  | 'motormind-eeg'
  | 'v1-encoding'
  | 'character-recog'
  | 'purescan'
  | 'landslide-guard'
  | 'shopping-agent'
  | 'generic';

export type PublicationStatus =
  | 'In Preparation'
  | 'Submitted'
  | 'Under Review'
  | 'Accepted'
  | 'Published';

export interface WorldDefinition {
  id: WorldId;
  slug: string;
  name: string;
  subtitle: string;
  discipline: string;
  route: string;
  shortDescription: string;
  environmentOverview: string;
  accentHex: string;
  secondaryHex: string;
  keyDomains: string[];
  researchQuestions: string[];
  instrumentSpecs: {
    label: string;
    value: string;
  }[];
}

export interface ProjectMetric {
  label: string;
  value: string;
  context?: string;
  verified?: boolean;
}

export interface ProjectCaseStudy {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  worldId: WorldId;
  categories: ProjectCategory[];
  domain: string;
  year: string;
  status: 'Complete' | 'Deployed' | 'Ongoing Research' | 'Prototype';
  role: string;
  featured: boolean;
  visualizerType: ProjectVisualizerType;
  summary: string;
  problemStatement: string;
  motivation: string;
  technicalChallenges: string[];
  datasetAndPreprocessing: string;
  architectureOverview: string;
  methodology: string[];
  individualContribution: string;
  experiments: string[];
  resultsSummary: string;
  limitations: string[];
  futureImprovements: string[];
  techStack: string[];
  metrics: ProjectMetric[];
  outcomes: string[];
  repoUrl: string;
  demoUrl?: string;
  verificationNote?: string;
  benchmarkSeries?: {
    label: string;
    primary: number;
    baseline?: number;
    secondary?: number;
  }[];
}

export interface ResearchTrack {
  id: string;
  title: string;
  domain: string;
  worldId: WorldId;
  status: string;
  thesis: string;
  questions: string[];
  methods: string[];
  relatedProjectSlugs: string[];
}

export interface ResearchNote {
  id: string;
  title: string;
  category: string;
  date: string;
  status: string;
  abstract: string;
  keyFindings: string[];
}

export interface SkillItem {
  name: string;
  evidence: string;
  relatedProjects: string[];
}

export interface SkillGroup {
  id: string;
  name: string;
  focus: string;
  skills: SkillItem[];
}

export interface AchievementItem {
  id: string;
  category: 'Academic' | 'Hackathon' | 'Research' | 'Publication';
  title: string;
  badgeText: string;
  organization: string;
  period: string;
  status: string;
  description: string;
  verificationNote?: string;
}

export interface ProfileData {
  brand: string;
  tagline: string;
  statement: string;
  owner: {
    name: string;
    positioning: string;
    degree: string;
    year: string;
    institution: string;
    location: string;
    cgpa: string;
    bioShort: string;
    aboutOpening: string[];
    academicJourney: string;
    engineeringPhilosophy: string;
    researchInterests: string[];
  };
  links: {
    githubUsername: string;
    githubUrl: string;
    repoUrl: string;
    linkedinUrl: string;
    leetcodeUrl: string;
    kaggleUrl: string;
    resumePdfPath: string;
    resumeConfigured: boolean;
  };
}
