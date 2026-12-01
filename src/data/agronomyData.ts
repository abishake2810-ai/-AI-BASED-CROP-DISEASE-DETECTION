import type { DiseaseAnalysisResult, SupportedCropName } from '../types';

export interface CropAgronomyGuide {
  crop: SupportedCropName;
  scientificName: string;
  optimalTempRange: string;
  optimalHumidityRange: string;
  commonDiseases: string[];
  keyMonitoringFocus: string;
  protectionRecommendations: string[];
}

export const SUPPORTED_CROPS: SupportedCropName[] = [
  'Tomato',
  'Potato',
  'Rice',
  'Maize',
  'Cotton',
  'Apple',
  'Grape',
];

export const CROP_GUIDES: Record<SupportedCropName, CropAgronomyGuide> = {
  Tomato: {
    crop: 'Tomato',
    scientificName: 'Solanum lycopersicum',
    optimalTempRange: '20°C – 27°C',
    optimalHumidityRange: '60% – 75%',
    commonDiseases: ['Early Blight', 'Late Blight', 'Septoria Leaf Spot', 'Bacterial Spot'],
    keyMonitoringFocus: 'Inspect lower mature leaves after warm rain or overhead irrigation for concentric dark rings.',
    protectionRecommendations: [
      'Prune lower foliage 25 cm above soil to block splash-borne fungal spores.',
      'Use drip irrigation at dawn so leaf surfaces dry rapidly.',
      'Rotate away from Solanaceae crops (potato, pepper, eggplant) for 3 seasons.',
    ],
  },
  Potato: {
    crop: 'Potato',
    scientificName: 'Solanum tuberosum',
    optimalTempRange: '15°C – 22°C',
    optimalHumidityRange: '65% – 80%',
    commonDiseases: ['Late Blight', 'Early Blight', 'Black Scurf', 'Potato Mosaic Virus'],
    keyMonitoringFocus: 'Watch for water-soaked dark blotches with white downy margins on undersides during cool damp mornings.',
    protectionRecommendations: [
      'Hill soil firmly around stems to shield developing tubers from zoospores.',
      'Apply preventive copper or biological protectants prior to prolonged fog.',
      'Plant certified disease-free seed tubers and destroy volunteer plants.',
    ],
  },
  Rice: {
    crop: 'Rice',
    scientificName: 'Oryza sativa',
    optimalTempRange: '22°C – 32°C',
    optimalHumidityRange: '70% – 85%',
    commonDiseases: ['Rice Blast', 'Bacterial Leaf Blight', 'Brown Spot', 'Sheath Blight'],
    keyMonitoringFocus: 'Check young leaves for spindle-shaped gray lesions with brown borders during high-nitrogen vegetative stages.',
    protectionRecommendations: [
      'Split nitrogen fertilizer applications to avoid overly succulent blast-prone foliage.',
      'Maintain balanced field drainage rather than stagnant deep flooding.',
      'Treat seeds with bio-control agents before nursery sowing.',
    ],
  },
  Maize: {
    crop: 'Maize',
    scientificName: 'Zea mays',
    optimalTempRange: '21°C – 30°C',
    optimalHumidityRange: '55% – 75%',
    commonDiseases: ['Northern Corn Leaf Blight', 'Common Rust', 'Gray Leaf Spot'],
    keyMonitoringFocus: 'Inspect ear leaves and mid-canopy for long cigar-shaped gray-green lesions or powdery rust pustules.',
    protectionRecommendations: [
      'Incorporate or shred post-harvest residue to reduce overwintering inoculum.',
      'Select locally adapted hybrids with multi-gene blight resistance.',
      'Scout fields weekly between V8 and tasseling stages.',
    ],
  },
  Cotton: {
    crop: 'Cotton',
    scientificName: 'Gossypium hirsutum',
    optimalTempRange: '24°C – 34°C',
    optimalHumidityRange: '50% – 70%',
    commonDiseases: ['Bacterial Blight', 'Alternaria Leaf Spot', 'Target Spot', 'Verticillium Wilt'],
    keyMonitoringFocus: 'Examine angular water-soaked spots bounded by leaf veins after wind-driven rain.',
    protectionRecommendations: [
      'Avoid excessive canopy density through balanced row spacing and growth regulation.',
      'Control sap-sucking vectors that transmit secondary leaf curl viruses.',
      'Use acid-delinted, fungicide-treated certified planting seed.',
    ],
  },
  Apple: {
    crop: 'Apple',
    scientificName: 'Malus domestica',
    optimalTempRange: '16°C – 24°C',
    optimalHumidityRange: '55% – 75%',
    commonDiseases: ['Apple Scab', 'Cedar Apple Rust', 'Fire Blight', 'Powdery Mildew'],
    keyMonitoringFocus: 'Check emerging blossom clusters and young leaves for velvety olive-green scab lesions in spring.',
    protectionRecommendations: [
      'Shred fallen autumn leaves or apply urea sprays post-leaf-drop to break scab cycles.',
      'Prune winter canopies to maximize airflow and sunlight penetration.',
      'Sanitize pruning shears between cuts whenever fire blight strikes appear.',
    ],
  },
  Grape: {
    crop: 'Grape',
    scientificName: 'Vitis vinifera',
    optimalTempRange: '18°C – 28°C',
    optimalHumidityRange: '50% – 70%',
    commonDiseases: ['Downy Mildew', 'Powdery Mildew', 'Black Rot', 'Esca'],
    keyMonitoringFocus: 'Look for oily yellow spots on upper leaf surfaces paired with white downy sporulation underneath.',
    protectionRecommendations: [
      'Perform timely shoot positioning and leaf pulling around fruiting zones.',
      'Prevent morning dew pooling by training canopies above weed cover.',
      'Remove mummified berries during winter dormancy pruning.',
    ],
  },
};

export interface SampleLeafSpecimen {
  id: string;
  label: string;
  crop: SupportedCropName;
  imageUrl: string;
  caption: string;
  demoFallback: DiseaseAnalysisResult;
}

export const SAMPLE_LEAF_SPECIMENS: SampleLeafSpecimen[] = [
  {
    id: 'specimen-tomato-blight',
    label: 'Tomato Leaf (Early Blight Specimen)',
    crop: 'Tomato',
    imageUrl: '/src/assets/images/sample_tomato_blight_1796100031757.jpg',
    caption: 'Concentric target lesions with chlorotic margin',
    demoFallback: {
      cropName: 'Tomato',
      status: 'Diseased',
      diseaseName: 'Tomato Early Blight (Alternaria solani)',
      confidence: 94.6,
      severity: 'Moderate',
      riskLevel: 'High',
      description:
        'Early blight is a common fungal foliar disease caused by Alternaria solani that affects tomato foliage, stems, and fruit, reducing photosynthetic capacity and yield when unchecked.',
      symptoms: [
        'Dark brown to black circular lesions with distinctive concentric target-like rings',
        'Yellow chlorotic halo surrounding expanding necrotic spots',
        'Premature yellowing and defoliation beginning on older lower leaves',
      ],
      causes: [
        'Fungal pathogen Alternaria solani overwintering on crop debris and soil',
        'Warm temperatures (24–29°C) paired with prolonged morning dew or overhead watering',
        'Splash dispersal during rain events or dense, poorly ventilated canopies',
      ],
      affectedCrops: ['Tomato', 'Potato', 'Eggplant', 'Pepper'],
      preventionMethods: [
        'Apply organic mulch beneath plants to block soil-to-leaf spore splash',
        'Switch from overhead sprinklers to morning drip irrigation',
        'Maintain a 3-year crop rotation outside the Solanaceae family',
        'Prune lower suckers to increase air circulation near the base',
      ],
      suggestedTreatment: [
        'Remove and safely bag heavily spotted lower leaves (do not compost)',
        'Apply an approved copper hydroxide, chlorothalonil, or Bacillus subtilis bio-fungicide on a 7–10 day schedule',
        'Re-inspect neighboring tomato rows within 48 hours following rainfall',
      ],
      earlyWarningMessage:
        'High Risk: Early Blight sporulation accelerates rapidly under humid nights. Treat affected rows and isolate adjacent tomato blocks.',
    },
  },
  {
    id: 'specimen-healthy-leaf',
    label: 'Healthy Crop Foliage Specimen',
    crop: 'Maize',
    imageUrl: '/src/assets/images/sample_healthy_leaf_1796100031429.jpg',
    caption: 'Uniform chlorophyll density, intact leaf margins',
    demoFallback: {
      cropName: 'Soybean / Broadleaf Crop',
      status: 'Healthy',
      diseaseName: 'Healthy Foliage (No Disease Detected)',
      confidence: 97.2,
      severity: 'None',
      riskLevel: 'Low',
      description:
        'Leaf tissue shows uniform green chlorophyll pigmentation, clean venation, and intact epidermal surfaces without fungal lesions, bacterial water-soaking, or viral mosaic patterns.',
      symptoms: [
        'No necrotic spots, concentric rings, or powdery mildew coating observed',
        'Crisp turgid leaf lamina with healthy morning moisture balance',
      ],
      causes: [
        'Balanced soil nutrition, adequate drainage, and effective preventive spacing',
      ],
      affectedCrops: ['Tomato', 'Potato', 'Rice', 'Maize', 'Cotton', 'Apple', 'Grape'],
      preventionMethods: [
        'Continue weekly scouting across field edges and low-lying moisture pockets',
        'Irrigate early in the morning so foliage dries before dusk',
        'Maintain balanced NPK and micronutrient fertilization',
      ],
      suggestedTreatment: [
        'No fungicidal or bactericidal intervention required at this time',
        'Monitor weather humidity triggers if rainfall exceeds 15 mm in 48 hours',
      ],
      earlyWarningMessage:
        'Low Risk: Crop canopy appears healthy. Maintain routine weather-linked scouting.',
    },
  },
  {
    id: 'specimen-rice-blast',
    label: 'Rice Paddy Leaf (Rice Blast Specimen)',
    crop: 'Rice',
    imageUrl: '/src/assets/images/sample_rice_blast_1796100032042.jpg',
    caption: 'Spindle-shaped gray lesions with brown borders',
    demoFallback: {
      cropName: 'Rice',
      status: 'Diseased',
      diseaseName: 'Rice Leaf Blast (Magnaporthe oryzae)',
      confidence: 95.8,
      severity: 'High',
      riskLevel: 'High',
      description:
        'Rice blast is one of the most destructive fungal diseases of rice worldwide, capable of causing severe leaf scorching and neck rot during panicle emergence.',
      symptoms: [
        'Elliptical or diamond-shaped lesions with whitish-gray centers and dark reddish-brown margins',
        'Coalescing lesions causing progressive drying and death of upper leaves',
      ],
      causes: [
        'Ascomycete fungus Magnaporthe oryzae spread by airborne conidia',
        'High relative humidity (>85%), cool night dew, and excessive nitrogen fertilization',
      ],
      affectedCrops: ['Rice'],
      preventionMethods: [
        'Avoid over-application of nitrogen top-dressing during active tillering',
        'Keep paddy water levels steady; avoid drought stress on upland rice',
        'Use blast-resistant rice varieties in endemic humid regions',
      ],
      suggestedTreatment: [
        'Apply targeted systemic fungicide (e.g., tricyclazole or azoxystrobin) per local agronomy threshold',
        'Inspect adjacent paddy bunds and panicle necks before booting stage',
      ],
      earlyWarningMessage:
        'High Risk: Airborne Rice Blast spores spread rapidly across humid paddies. Immediate field-wide scouting and protective spray advised.',
    },
  },
];
