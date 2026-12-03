import {useState} from 'react';
import {AlertCircle} from 'lucide-react';

type BackboneName = 'VGG16' | 'VGG19' | 'ResNet152' | 'DenseNet201' | 'Xception';
type TrainingSchedule = 'frozen' | 'fine-tuned';
type PreprocessingStage = 'raw' | 'blur' | 'otsu' | 'crop';

const BACKBONES: {name: BackboneName; params: string; featureDim: string; designRole: string}[] = [
  {name: 'VGG16', params: '~14.7M conv', featureDim: '512-d pooled', designRole: 'Sequential 3×3 convolutional baseline'},
  {name: 'VGG19', params: '~20.0M conv', featureDim: '512-d pooled', designRole: 'Deeper plain-stack capacity check'},
  {name: 'ResNet152', params: '~58.3M conv', featureDim: '2048-d pooled', designRole: 'Deep residual skip-connection representations'},
  {name: 'DenseNet201', params: '~18.3M conv', featureDim: '1920-d pooled', designRole: 'Multi-scale feature reuse across stroke layers'},
  {name: 'Xception', params: '~20.8M conv', featureDim: '2048-d pooled', designRole: 'Depthwise separable spatial-channel decoupling'},
];

const PREPROC_STAGES: {id: PreprocessingStage; label: string; detail: string}[] = [
  {id: 'raw', label: '01 · Raw Scan', detail: 'Original uncropped character photograph with background illumination variance.'},
  {id: 'blur', label: '02 · Gaussian / Mean Filter', detail: 'Smooths paper grain and high-frequency acquisition noise before thresholding.'},
  {id: 'otsu', label: '03 · Otsu Binarization', detail: 'Automatic bimodal foreground/background separation into crisp glyph mask.'},
  {id: 'crop', label: '04 · Contour Crop (128×128)', detail: 'Extracts extreme bounding box around largest glyph contour and normalizes to 128×128.'},
];

export function CharacterRecogVisualizer() {
  const [stage, setStage] = useState<PreprocessingStage>('crop');
  const [backbone, setBackbone] = useState<BackboneName>('DenseNet201');
  const [schedule, setSchedule] = useState<TrainingSchedule>('fine-tuned');

  const activeBackbone = BACKBONES.find((b) => b.name === backbone) ?? BACKBONES[0];
  const activeStage = PREPROC_STAGES.find((s) => s.id === stage) ?? PREPROC_STAGES[3];

  return (
    <div className="rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A2142] pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#35DDF5]">
            OpenCV Preprocessing + 52-Class Transfer Learning Pipeline
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold text-[#F1F2FF]">
            Handwritten Character Recognition &amp; Word Segmentation Architecture
          </h3>
        </div>
        <span className="font-mono text-[11px] text-[#929AB5]">
          NIET Undergraduate Research · Transfer Learning &amp; OCR
        </span>
      </div>

      {/* Stage 1: OpenCV Preprocessing Interactive Inspection */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
        <div className="lg:col-span-5 space-y-3">
          <div className="font-mono text-xs text-[#35DDF5]">
            Stage A · Committed OpenCV Pipeline (image_preprocessing.py)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PREPROC_STAGES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStage(s.id)}
                className={`rounded-md border px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                  stage === s.id
                    ? 'border-[#35DDF5]/70 bg-[#161F42] text-[#F1F2FF]'
                    : 'border-[#1E2547] bg-[#080B18] text-[#929AB5] hover:text-[#F1F2FF]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-[#1A2142] bg-[#080B18] p-4 flex items-center gap-5">
            {/* Schematic glyph visualization reflecting selected preprocessing stage */}
            <div
              className={`h-24 w-24 shrink-0 rounded border flex items-center justify-center relative overflow-hidden transition-colors duration-300 ${
                stage === 'otsu' || stage === 'crop'
                  ? 'border-[#35DDF5] bg-[#03050C]'
                  : 'border-[#2B3563] bg-[#1D2442]'
              }`}
            >
              <svg viewBox="0 0 80 80" className="h-full w-full">
                {stage === 'raw' && (
                  <rect width="80" height="80" fill="rgba(146,154,181,0.14)" />
                )}
                <path
                  d="M20 22 H58 M38 22 V60 M38 38 C52 34, 58 48, 44 56 C34 62, 24 52, 26 42"
                  fill="none"
                  stroke={stage === 'otsu' || stage === 'crop' ? '#F1F2FF' : '#929AB5'}
                  strokeWidth={stage === 'blur' ? 5.2 : 4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={stage === 'raw' ? 0.72 : 1}
                  className="transition-all duration-300"
                />
                {stage === 'crop' && (
                  <rect
                    x="14"
                    y="15"
                    width="50"
                    height="50"
                    fill="none"
                    stroke="#35DDF5"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                )}
              </svg>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#F1F2FF]">{activeStage.label}</div>
              <p className="text-xs text-[#929AB5] leading-relaxed">{activeStage.detail}</p>
            </div>
          </div>
        </div>

        {/* Stage 2: Transfer Learning 52-Class Shared Head Explorer */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-[#725BFF]">
              Stage B · 52-Class Multi-Backbone Transfer Learning Protocol
            </span>
            <div className="flex items-center gap-1 rounded-lg border border-[#1E2547] bg-[#080B18] p-1">
              <button
                type="button"
                onClick={() => setSchedule('frozen')}
                className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  schedule === 'frozen'
                    ? 'bg-[#725BFF] text-[#F1F2FF]'
                    : 'text-[#929AB5] hover:text-[#F1F2FF]'
                }`}
              >
                Phase 1: Frozen Backbone
              </button>
              <button
                type="button"
                onClick={() => setSchedule('fine-tuned')}
                className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  schedule === 'fine-tuned'
                    ? 'bg-[#725BFF] text-[#F1F2FF]'
                    : 'text-[#929AB5] hover:text-[#F1F2FF]'
                }`}
              >
                Phase 2: Selective Fine-Tuning
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BACKBONES.map((b) => (
              <button
                key={b.name}
                type="button"
                onClick={() => setBackbone(b.name)}
                className={`rounded-md border px-3 py-1.5 font-mono text-xs transition-all active:scale-[0.98] cursor-pointer ${
                  backbone === b.name
                    ? 'border-[#725BFF] bg-[#171E42] text-[#F1F2FF]'
                    : 'border-[#1E2547] bg-[#080B18] text-[#929AB5] hover:text-[#F1F2FF]'
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg border border-[#1A2142] bg-[#080B18] p-4">
            <div className="space-y-1">
              <div className="font-mono text-[10px] text-[#35DDF5]">Backbone Extractor</div>
              <div className="text-sm font-semibold text-[#F1F2FF]">{activeBackbone.name}</div>
              <div className="text-[11px] text-[#929AB5]">{activeBackbone.params}</div>
              <div className="text-[11px] text-[#929AB5]">{activeBackbone.designRole}</div>
            </div>

            <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-[#1A2142] pt-3 sm:pt-0 sm:pl-3">
              <div className="font-mono text-[10px] text-[#725BFF]">Shared Classifier Head</div>
              <div className="text-sm font-semibold text-[#F1F2FF]">52 Output Classes</div>
              <div className="text-[11px] text-[#929AB5]">Input: {activeBackbone.featureDim}</div>
              <div className="text-[11px] text-[#929AB5]">
                Mode: {schedule === 'frozen' ? 'Weights Locked (Warm-Up)' : 'Top Blocks Unfrozen'}
              </div>
            </div>

            <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-[#1A2142] pt-3 sm:pt-0 sm:pl-3">
              <div className="font-mono text-[10px] text-[#35DDF5]">Downstream Extension</div>
              <div className="text-sm font-semibold text-[#F1F2FF]">Word Segmentation</div>
              <div className="text-[11px] text-[#929AB5]">
                Contour splitting &amp; sequential character decoding across multi-glyph strings.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Classical Baselines + Honest Verification Notice */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-[#242D57] bg-[#080B18] p-4 text-xs text-[#929AB5]">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 text-[#35DDF5] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[#F1F2FF]">Empirical Verification Standard:</strong> Committed{' '}
            <code className="text-[#35DDF5]">Char_OCR.ipynb</code> documents HOG (IncrementalPCA 4,000 dims) and SIFT (128 dims) pipelines with SVM/RF/NB. Final 52-class transfer-learning accuracy tables remain withheld pending formal NIET test-split audit.
          </span>
        </div>
      </div>
    </div>
  );
}
