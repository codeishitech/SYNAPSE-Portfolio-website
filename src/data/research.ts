import type {ResearchNote, ResearchTrack} from '../types/portfolio';

export const RESEARCH_DOMAINS = [
  'Computational Neuroscience',
  'Neural Encoding',
  'NeuroAI',
  'EEG and BCI',
  'Medical AI',
  'Computer Vision',
];

export const RESEARCH_TRACKS: ResearchTrack[] = [
  {
    id: 'track-v1-encoding',
    title: 'Receptive-Field-Aware Forward Encoding of Visual Cortex (V1)',
    domain: 'Computational Neuroscience · Neural Encoding',
    worldId: 'neuroverse',
    status: 'Manuscript In Preparation',
    thesis:
      'Aligning intermediate convolutional feature extraction (VGG-16 Layer 16) to each neuron’s recorded retinotopic receptive field geometry substantially improves single-unit spike prediction over global average pooling.',
    questions: [
      'How strongly does spatial feature pooling geometry govern explained variance in macaque V1 encoding models?',
      'How do surround modulation and multi-layer CNN depth affect cortical prediction accuracy?',
    ],
    methods: ['PyTorch Forward Hooks', 'RF Coordinate Mapping', 'RidgeCV Regression', 'Explained Variance'],
    relatedProjectSlugs: ['v1-neural-response-modelling'],
  },
  {
    id: 'track-eeg-bci',
    title: 'Cross-Subject Motor Imagery Decoding in Non-Invasive EEG',
    domain: 'EEG and BCI · NeuroAI',
    worldId: 'neuroverse',
    status: 'Ongoing Research Prototype',
    thesis:
      'Evaluating how spatial-spectral filters (CSP-LDA, FBCSP across Mu 8–13 Hz and Beta 13–30 Hz bands) and compact convolutional architectures (EEGNet Fusion V2) generalize across 69 unseen participants under strict LOSO validation.',
    questions: [
      'Why do random-split EEG benchmarks overestimate real-world cross-subject BCI performance?',
      'Which temporal-spatial inductive biases best stabilize zero-calibration motor imagery decoding?',
    ],
    methods: ['MNE Preprocessing (160 Hz)', '8–30 Hz Bandpass', '69-Fold LOSO CV', 'EEGNet Fusion V2'],
    relatedProjectSlugs: ['motormind-eeg-bci'],
  },
  {
    id: 'track-char-transfer',
    title: 'Transfer Learning & Word Segmentation for Handwritten Character Recognition',
    domain: 'Computer Vision · Deep Learning',
    worldId: 'vision-world',
    status: 'Ongoing NIET Research Assistantship',
    thesis:
      'Investigating 52-class handwritten character recognition at NIET across five CNN backbones (VGG16, VGG19, ResNet152, DenseNet201, Xception) using a shared classification head, frozen-vs-fine-tuned schedules, and word segmentation.',
    questions: [
      'How do shared classification heads and two-stage frozen-then-fine-tuned training affect convergence across 52 handwritten classes?',
      'Where do classical OpenCV/HOG/SIFT pipelines fail compared to deep transfer-learning representations?',
    ],
    methods: ['OpenCV Otsu Preprocessing', 'HOG / SIFT Baselines', 'Multi-Backbone Transfer Learning', 'Word Segmentation'],
    relatedProjectSlugs: ['handwritten-character-recognition'],
  },
  {
    id: 'track-medical-geospatial',
    title: 'Calibrated Applied ML for Clinical Triage & Geospatial Risk',
    domain: 'Medical AI · Applied Machine Learning',
    worldId: 'applied-intelligence',
    status: 'Active Engineering & Validation',
    thesis:
      'Applying imbalance-aware metrics (PR-AUC), structured validation reports, and schema-constrained AI interfaces across medical diagnostics, food label transparency, and Northeast India landslide susceptibility.',
    questions: [
      'How do we surface explicit limitations, dataset bias, and deterministic fallbacks in high-stakes AI pipelines?',
    ],
    methods: ['XGBoost & PR-AUC Selection', 'SRTM DEM Feature Extraction', 'Schema-Validated Inference'],
    relatedProjectSlugs: [
      'landslide-guard-northeast-india',
      'purescan-ingredient-analysis',
      'breast-cancer-and-patient-api',
    ],
  },
];

export const RESEARCH_NOTES: ResearchNote[] = [
  {
    id: 'note-v1-rf',
    title: 'Spatial Receptive Field Alignment vs. Global Pooling in Macaque V1',
    category: 'Computational Neuroscience',
    date: 'September 2026',
    status: 'Manuscript In Preparation',
    abstract:
      'On 26 spike-sorted centered units from CRCNS pvc-8 Session 01 (540 natural images), restricting VGG-16 Layer 16 features to each neuron’s mapped RF_SPATIAL extent raised mean explained variance from 0.068 to 0.168 (~2.5×), improving 24 of 26 units.',
    keyFindings: [
      'Global average pooling dilutes localized orientation and spatial-frequency tuning signals across unrelated image regions.',
      'Inspecting raw integer indices uncovered 11 duplicate RF_SPATIAL entries across 26 INDCENT units, highlighting electrode correlation controls.',
    ],
  },
  {
    id: 'note-eeg-loso',
    title: 'Cross-Subject Generalization Gaps in PhysioNet Motor Imagery EEG',
    category: 'EEG & BCI',
    date: 'November 2026',
    status: 'Ongoing Audit',
    abstract:
      'Comparing random-split vs. 69-fold Leave-One-Subject-Out (LOSO) evaluation across 3,013 trials (64-channel & C3/Cz/C4 representations at 160 Hz, 8–30 Hz). Pooled CSP-LDA LOSO achieved 59.61% accuracy (0.6424 ROC-AUC) with wide inter-participant variance (40.0%–93.3%).',
    keyFindings: [
      'Subject-independent validation exposes substantial domain shift invisible under random trial splits.',
      'Careful EDF integrity auditing eliminated 9 corrupt/truncated recordings prior to epoch consolidation.',
    ],
  },
  {
    id: 'note-char-transfer',
    title: 'Transfer Learning Architecture Notes for 52-Class Handwritten Characters',
    category: 'Computer Vision',
    date: 'August 2026 – Present',
    status: 'Active NIET Research',
    abstract:
      'Ongoing NIET undergraduate research study extending classical OpenCV/HOG/SIFT character pipelines toward 52-class CNN transfer learning (VGG16, VGG19, ResNet152, DenseNet201, Xception) with a shared classification head and word segmentation.',
    keyFindings: [
      'Two-stage frozen-backbone warm-up followed by selective fine-tuning stabilizes shared classification head gradients.',
      'Final benchmark accuracy values remain under verification pending formal test-split audit.',
    ],
  },
];

export const RESEARCH_TIMELINE = [
  {
    period: '2025 – Early 2026',
    title: 'Foundational ML, Classical CV & Clinical Baselines',
    detail: 'Completed supervised diagnostic modeling, FastAPI clinical services, and OpenCV + HOG/SIFT character pipelines (Character_Recog).',
  },
  {
    period: 'July – September 2026',
    title: 'Applied AI Systems, SIH26001 LandslideGuard & V1 Neural Encoding',
    detail: 'Built PureScan, AI Shopping Decision Agent, LandslideGuard (XGBoost 0.860 ROC-AUC / 0.315 PR-AUC), and verified V1 RF-aware encoding (0.068 → 0.168 EV; manuscript in preparation).',
  },
  {
    period: 'August 2026 – Present',
    title: 'Undergraduate Research Assistantship — Transfer Learning & OCR (NIET)',
    detail: 'Investigating 52-class handwritten character transfer learning across 5 CNN backbones and word segmentation.',
  },
  {
    period: 'October – November 2026',
    title: 'MotorMind EEG-BCI & Ascendra Launch',
    detail: 'Audited 3,013 PhysioNet EEG trials across 69 participants (64-ch & 3-ch), ran CSP-LDA/FBCSP LOSO & EEGNet Fusion V2 experiments, and deployed Ascendra.',
  },
];
