import type {SkillGroup} from '../types/portfolio';

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'programming',
    name: 'Programming',
    focus: 'Core languages used across research notebooks, ML pipelines, backend services, and web interfaces',
    skills: [
      {
        name: 'Python',
        evidence: 'Primary language across MotorMind, V1 Neural Encoding, LandslideGuard, AI Shopping Agent, and RL/ML repositories',
        relatedProjects: ['motormind-eeg-bci', 'v1-neural-response-modelling', 'landslide-guard-northeast-india'],
      },
      {
        name: 'TypeScript',
        evidence: 'Type-safe frontend and full-stack development in SYNAPSE, Ascendra, PureScan, and NeuroShield-AI',
        relatedProjects: ['ascendra-career-world', 'purescan-ingredient-analysis', 'neuroshield-ai-soc'],
      },
      {
        name: 'JavaScript',
        evidence: 'Browser-local AI tooling in MindForge and Node integration clients in LandslideGuard',
        relatedProjects: ['mindforge-local-ai', 'landslide-guard-northeast-india'],
      },
      {
        name: 'Java',
        evidence: 'Object-oriented systems coursework and algorithmic problem solving (LeetCode)',
        relatedProjects: [],
      },
      {
        name: 'SQL',
        evidence: 'Relational data querying, schema modeling, and structured dataset preparation',
        relatedProjects: ['landslide-guard-northeast-india'],
      },
    ],
  },
  {
    id: 'ml-dl',
    name: 'Machine Learning & Deep Learning',
    focus: 'Model architecture design, regularized regression, gradient boosting, and cross-subject validation',
    skills: [
      {
        name: 'PyTorch',
        evidence: 'VGG-16 forward hooks in V1 encoding, EEGNet Fusion V2 training in MotorMind',
        relatedProjects: ['v1-neural-response-modelling', 'motormind-eeg-bci'],
      },
      {
        name: 'Scikit-learn',
        evidence: 'RidgeCV, CSP-LDA, Logistic Regression, Random Forest, SVM, GridSearchCV, IncrementalPCA',
        relatedProjects: ['v1-neural-response-modelling', 'motormind-eeg-bci', 'handwritten-character-recognition'],
      },
      {
        name: 'NumPy',
        evidence: 'Multi-dimensional EEG epoch arrays (3013×64×640), receptive field masks, and numerical transforms',
        relatedProjects: ['motormind-eeg-bci', 'v1-neural-response-modelling'],
      },
      {
        name: 'Pandas',
        evidence: 'Tabular feature engineering across GSI landslide inventories, product catalogs, and clinical datasets',
        relatedProjects: ['landslide-guard-northeast-india', 'ai-shopping-decision-agent'],
      },
      {
        name: 'SciPy',
        evidence: 'Bandpass filtering, signal processing, and spatial statistics',
        relatedProjects: ['motormind-eeg-bci', 'v1-neural-response-modelling'],
      },
    ],
  },
  {
    id: 'cv-ai',
    name: 'Computer Vision & AI',
    focus: 'Feature extraction, transfer learning, spatial receptive-field modeling, and empirical evaluation',
    skills: [
      {
        name: 'OpenCV',
        evidence: 'Otsu binarization, Gaussian/mean filtering, and contour-based bounding crops in Character_Recog',
        relatedProjects: ['handwritten-character-recognition'],
      },
      {
        name: 'Transfer Learning',
        evidence: 'Frozen VGG-16 feature extraction for V1 encoding; multi-backbone transfer learning research at NIET',
        relatedProjects: ['v1-neural-response-modelling', 'handwritten-character-recognition'],
      },
      {
        name: 'CNNs',
        evidence: 'Convolutional layer hooks, EEGNet spatial-temporal convolutions, and vision backbones',
        relatedProjects: ['v1-neural-response-modelling', 'motormind-eeg-bci', 'handwritten-character-recognition'],
      },
      {
        name: 'Model Evaluation',
        evidence: 'LOSO cross-validation, PR-AUC / ROC-AUC for imbalanced classes, explained variance, confusion matrices',
        relatedProjects: ['motormind-eeg-bci', 'landslide-guard-northeast-india', 'v1-neural-response-modelling'],
      },
    ],
  },
  {
    id: 'neuro-signal',
    name: 'Neuroscience & Signal Processing',
    focus: 'Electrophysiological signal pipelines and cortical forward encoding models',
    skills: [
      {
        name: 'EEG Analysis',
        evidence: '64-channel and C3/Cz/C4 motor imagery pipelines, Mu (8–13 Hz) & Beta (13–30 Hz) spectral studies',
        relatedProjects: ['motormind-eeg-bci'],
      },
      {
        name: 'MNE',
        evidence: 'EDF validation, 160 Hz resampling/inspection, 8–30 Hz filtering, and epoch extraction in MotorMind',
        relatedProjects: ['motormind-eeg-bci'],
      },
      {
        name: 'Computational Neuroscience',
        evidence: 'Macaque V1 Utah array spike-train encoding using CRCNS pvc-8 natural image responses',
        relatedProjects: ['v1-neural-response-modelling'],
      },
      {
        name: 'Neural Encoding',
        evidence: 'Forward stimulus-to-firing-rate modeling with RF-constrained spatial pooling',
        relatedProjects: ['v1-neural-response-modelling'],
      },
    ],
  },
  {
    id: 'development',
    name: 'Development',
    focus: 'Interactive full-stack applications, inference APIs, and automated deployment workflows',
    skills: [
      {
        name: 'React',
        evidence: 'SYNAPSE, Ascendra, PureScan, and NeuroShield-AI interactive web applications',
        relatedProjects: ['ascendra-career-world', 'purescan-ingredient-analysis', 'neuroshield-ai-soc'],
      },
      {
        name: 'HTML & CSS',
        evidence: 'Tailwind CSS v4 design systems, responsive layouts, and semantic DOM architecture',
        relatedProjects: ['ascendra-career-world', 'mindforge-local-ai'],
      },
      {
        name: 'FastAPI',
        evidence: 'LandslideGuard risk inference API and FastAPI Patient Management REST service',
        relatedProjects: ['landslide-guard-northeast-india', 'fastapi-patient-management'],
      },
      {
        name: 'Node.js',
        evidence: 'Express proxy servers in PureScan & Ascendra, and Node integration routes in LandslideGuard',
        relatedProjects: ['purescan-ingredient-analysis', 'ascendra-career-world', 'landslide-guard-northeast-india'],
      },
      {
        name: 'Git & GitHub',
        evidence: '24 public repositories, branch workflows, and GitHub Actions CI/CD deployment',
        relatedProjects: ['ascendra-career-world'],
      },
      {
        name: 'Docker',
        evidence: 'Containerized environment familiarity for reproducible Python/FastAPI service packaging',
        relatedProjects: ['landslide-guard-northeast-india'],
      },
    ],
  },
];

export const RESEARCH_INTEREST_CARDS = [
  {
    name: 'NeuroAI',
    description: 'Comparing cortical representations and CNN feature spaces to uncover shared visual and computational inductive biases.',
  },
  {
    name: 'Brain-Computer Interfaces',
    description: 'Cross-subject motor imagery decoding from non-invasive EEG recordings using spatial-spectral filtering and compact neural networks.',
  },
  {
    name: 'Computational Neuroscience',
    description: 'Receptive-field-aware forward encoding models predicting single-unit V1 firing rates from natural visual stimuli.',
  },
  {
    name: 'Medical AI',
    description: 'Translating clinical data and biosignals into interpretable diagnostic and triage workflows with honest validation.',
  },
  {
    name: 'Computer Vision',
    description: 'Transfer learning, classical feature descriptors (HOG/SIFT), and multi-backbone representation extraction.',
  },
  {
    name: 'Applied Machine Learning',
    description: 'End-to-end geospatial risk modeling, explainable decision agents, and human-centered AI engineering.',
  },
];
