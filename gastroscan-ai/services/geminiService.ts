import { GoogleGenAI, Type, Schema } from "@google/genai";
import { LesionLocation, CancerStage, AnalysisResult } from '../types';

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    optimalPosition: {
      type: Type.STRING,
      description: "1st priority recommended position(s) in Korean.",
    },
    secondaryPosition: {
      type: Type.STRING,
      description: "2nd priority position in Korean. If none, use '해당 없음'.",
    },
    leastAppropriatePosition: {
      type: Type.STRING,
      description: "3rd priority (least appropriate) position in Korean.",
    },
    leastAppropriateReasoning: {
      type: Type.STRING,
      description: "Reasoning and downsides for the 3rd priority position in Korean.",
    },
    reviewPriority: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of 3D image views in Korean. First item is the primary view.",
    },
    rationale: {
      type: Type.STRING,
      description: "Comprehensive rationale including mechanism of action and 3D image justification.",
    },
    distensionScoreNote: {
      type: Type.STRING,
      description: "Note on gastric distension statistics in Korean.",
    },
  },
  required: [
    "optimalPosition", 
    "secondaryPosition", 
    "leastAppropriatePosition", 
    "leastAppropriateReasoning", 
    "reviewPriority", 
    "rationale", 
    "distensionScoreNote"
  ],
};

export const analyzeScanPosition = async (
  location: LesionLocation,
  stage: CancerStage
): Promise<AnalysisResult> => {
  
  const prompt = `
    당신은 위암 CT 위장조영술(CTG) 프로토콜 최적화 전문가 AI입니다.
    임상 소견(위치, 진행 단계)을 논문 "Positioning During CT Gastrography in Patients with Gastric Cancer"의 분석 기준에 매핑하여, 
    자세의 우선순위와 그에 따른 근거(작동 원리 포함)를 명확히 제안해 주세요.

    [입력 데이터]
    - 임상적 병변 위치 (Clinical Location): ${location}
    - 암 진행 단계 (Staging): ${stage}

    [분석 로직 (Strict Logic Tree)]
    
    1. 병변 위치 매핑 및 자세 순위 결정:
       * 위치 분류:
         - Cardia, Fundus, Upper Body -> 'Upper Portion(상부)'
         - Mid Body, Angle -> 'Middle Portion(중부)'
         - Antrum, Pylorus -> 'Lower Portion(하부)'

       * 결정 규칙:
         CASE 1: 'Upper Portion' (상부)
           -> 1순위 (최적): "Prone (엎드린 자세)"
           -> 2순위: "해당 없음"
           -> 3순위 (가장 부적절): "LPO 또는 Supine"
              (이유: 위 상부 팽창 점수가 낮고, 액체가 고여 병변이 가려질 가능성이 높음.)

         CASE 2: 'Middle Portion' (중부) 또는 'Lower Portion' (하부)
           -> 1순위 (최적): "LPO 및 Supine (공동 1순위)"
           -> 2순위: "해당 없음"
           -> 3순위 (가장 부적절): "Prone (엎드린 자세)"
              (이유: 위 하부의 잔여 액체를 병변 부위에 고이게 하여 팽창 점수가 유의하게 낮고, 병변 가시성이 가장 크게 떨어집니다.)

    2. 3D 영상 우선순위:
       - Early Gastric Cancer (EGC): "Virtual Gastroscopy (가상 위내시경)" (미세 점막 변화 감지)
       - Advanced Gastric Cancer (AGC): "Surface-Shaded Display (표면 음영 표시)" (종양의 입체적 형태 및 침범 범위 평가)

    [출력 데이터 포맷 (JSON)]
    반드시 한국어로 작성하세요.
    - optimalPosition: 1순위 자세 명칭. Middle/Lower의 경우 "LPO 및 Supine (공동 1순위)"라고 명시.
    - secondaryPosition: 2순위 자세가 없다면 "해당 없음"으로 출력.
    - leastAppropriatePosition: 3순위 자세 명칭.
    - leastAppropriateReasoning: 3순위 자세의 판단 근거 및 단점.
    - reviewPriority: 3D 영상 리스트.
    - rationale: "1순위 선정 종합 근거" 항목에 들어갈 내용입니다.
      CASE 1 (Upper)의 경우:
      "Prone 자세는 위 상부(분문, 기저부)를 중력 반대 방향으로 향하게 하여 공기로 가득 차게 합니다. 이는 위 상부의 팽창을 최대로 확보하여 병변 가시성을 유의하게 높입니다." 라는 문맥과 3D 영상 추천 이유를 포함.

      CASE 2 (Middle/Lower)의 경우 반드시 다음 두 단락을 포함:
      "LPO 및 Supine 자세는 중력의 도움을 받아 위 중간부와 하부(전정부)의 잔여 액체(경구 조영제)를 병변에서 멀리 흘려보냅니다. 이로 인해 해당 부위의 팽창을 극대화하고 병변이 액체에 가려지는 것을 방지하여 Prone 자세 대비 병변 가시성이 유의하게 높습니다."
      "두 자세 간에는 통계적 우열이 없지만, 환자마다 공기/액체의 미세한 분포 차이가 있으므로, 두 자세를 모두 검토해야 병변 평가의 사각지대를 최소화할 수 있습니다."
      (여기에 해당 암 단계(Stage)에 적합한 3D 영상 기법 추천 이유도 짧게 덧붙일 것.)

    - distensionScoreNote: 해당 위치에서의 위 팽창 효율성에 대한 통계적 요약.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.1, 
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from AI");
    }

    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("분석 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
  }
};