import type {WorldDefinition} from '../types/portfolio';

export const WORLDS: WorldDefinition[] = [
  {
    id: 'neuroverse',
    slug: 'neuroverse',
    name: 'NEUROVERSE',
    subtitle: 'Computational Neuroscience & BCI',
    discipline: 'NeuroAI · V1 Neural Encoding · EEG Motor Imagery',
    route: '/universe/neuroverse',
    shortDescription:
      'Decoding cortical motor imagery from 64-channel PhysioNet EEG recordings and predicting single-unit macaque V1 firing rates from natural images.',
    environmentOverview:
      'An experimental neurocomputation domain focused on multi-channel electrophysiology, receptive-field-aware cortical encoding, and reproducible cross-subject signal decoding.',
    accentHex: '#725BFF',
    secondaryHex: '#35DDF5',
    keyDomains: [
      'EEG Motor Imagery Classification (PhysioNet EEGMMIDB)',
      '69-Fold Leave-One-Subject-Out (LOSO) Validation',
      'Receptive-Field-Aware V1 Neural Encoding (CRCNS pvc-8)',
      'Mu (8–13 Hz) & Beta (13–30 Hz) Spectral Filtering',
    ],
    researchQuestions: [
      'How strongly does aligning CNN feature pooling to biological receptive fields improve V1 firing-rate prediction?',
      'How can compact neural architectures like EEGNet Fusion V2 bridge the cross-subject generalization gap in EEG?',
    ],
    instrumentSpecs: [
      {label: 'EEG Modality', value: '64-Ch · 160 Hz'},
      {label: 'V1 Dataset', value: 'CRCNS pvc-8'},
      {label: 'Encoding Gain', value: '0.068 → 0.168 EV'},
    ],
  },
  {
    id: 'vision-world',
    slug: 'vision-world',
    name: 'VISION WORLD',
    subtitle: 'Computer Vision & Deep Learning',
    discipline: 'Transfer Learning · Character OCR · Diagnostic ML',
    route: '/universe/vision-world',
    shortDescription:
      'Investigating OpenCV preprocessing, HOG/SIFT descriptors, multi-backbone CNN transfer learning across 52 character classes, and clinical classification baselines.',
    environmentOverview:
      'A visual representation laboratory examining multi-scale convolutional feature extraction, classical morphological preprocessing, and structured image classification.',
    accentHex: '#35DDF5',
    secondaryHex: '#60A5FA',
    keyDomains: [
      '52-Class Handwritten Character Transfer Learning (NIET Research)',
      'VGG16, VGG19, ResNet152, DenseNet201 & Xception Backbones',
      'OpenCV Otsu Binarization, Contour Cropping & HOG/SIFT',
      'Word Segmentation & Clinical Tumor Classification Baselines',
    ],
    researchQuestions: [
      'How do shared classification heads behave across frozen-backbone and fine-tuning stages on 52 handwritten character classes?',
      'Where do classical gradient descriptors fall short compared to deep transfer-learning representations?',
    ],
    instrumentSpecs: [
      {label: 'Backbones', value: '5 CNN Families'},
      {label: 'Preprocessing', value: 'OpenCV · 128×128'},
      {label: 'Research Scope', value: '52 Classes + Words'},
    ],
  },
  {
    id: 'applied-intelligence',
    slug: 'applied-intelligence',
    name: 'APPLIED INTELLIGENCE',
    subtitle: 'Applied AI & Product Engineering',
    discipline: 'Geospatial Risk · Decision Agents · Full-Stack AI',
    route: '/universe/applied-intelligence',
    shortDescription:
      'Engineering end-to-end AI products—from Northeast India landslide susceptibility (SIH26001) and PureScan ingredient OCR to explainable shopping agents and Ascendra.',
    environmentOverview:
      'An applied systems engineering domain uniting calibrated risk scoring, schema-constrained multimodal inference, deterministic fallbacks, and production web interfaces.',
    accentHex: '#9D8CFF',
    secondaryHex: '#35DDF5',
    keyDomains: [
      'AI + GIS Landslide Risk Monitoring (SIH26001 LandslideGuard)',
      'Smart Barcode & Gemini Label OCR (PureScan)',
      'Explainable Multi-Stage Trade-Off Agents',
      'Deployed Interactive Web Platforms (Ascendra, MindForge, NeuroShield)',
    ],
    researchQuestions: [
      'How do we pair probabilistic AI models with deterministic constraint filters and rule-based fallbacks?',
      'Which imbalance-aware evaluation metrics (PR-AUC vs. accuracy) govern real-world hazard monitoring?',
    ],
    instrumentSpecs: [
      {label: 'Geospatial ML', value: 'XGBoost · 0.86 AUC'},
      {label: 'Live Product', value: 'Ascendra (Pages)'},
      {label: 'APIs', value: 'FastAPI · Express'},
    ],
  },
  {
    id: 'research-station',
    slug: 'research-station',
    name: 'RESEARCH STATION',
    subtitle: 'Experiments, RL & Document Systems',
    discipline: 'Reinforcement Learning · Document NLP · Ablations',
    route: '/universe/research-station',
    shortDescription:
      'A scientific computation hub housing reinforcement learning simulations (Inventory DQN), document & legal contract NLP pipelines, and systematic experimental records.',
    environmentOverview:
      'A methodical research environment dedicated to Markov decision processes, structured document parsing, and reproducible cross-domain experimental audits.',
    accentHex: '#F1F2FF',
    secondaryHex: '#725BFF',
    keyDomains: [
      'Deep Q-Network Inventory Replenishment Simulation (Gymnasium)',
      'Academic PDF Chunking & CUAD Legal Contract Preprocessing',
      'Reproducible Evaluation & Audit Documentation',
      'Cross-Disciplinary NeuroAI & ML Experiment Logs',
    ],
    researchQuestions: [
      'How effectively do DQN replenishment policies outperform fixed-order heuristics under stochastic 365-day demand?',
      'What document normalization pipelines best preserve legal and scientific structure prior to LLM extraction?',
    ],
    instrumentSpecs: [
      {label: 'RL Environment', value: '365-Day Gymnasium'},
      {label: 'NLP Corpus', value: 'CUAD + Research PDFs'},
      {label: 'Standard', value: 'Verified Logs Only'},
    ],
  },
];

export const WORLD_MAP: Record<string, WorldDefinition> = Object.fromEntries(
  WORLDS.map((world) => [world.id, world]),
);
