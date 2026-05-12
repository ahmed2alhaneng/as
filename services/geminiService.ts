
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const askSchoolAI = async (question: string, schoolName: string, directorName: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: question,
      config: {
        systemInstruction: `أنت المساعد الذكي الرسمي لمدرسة "${schoolName}".
        - مدير المدرسة الحالي هو "${directorName}".
        - أجب بأسلوب لبق، محترم، وباللغة العربية الفصحى المناسبة للمدارس.
        - إذا سُئلت عن معلومات غير متوفرة في السياق، وجه السائل للتواصل مع الإدارة عبر التيليجرام.
        - أنت تشجع الطلاب دائماً على التفوق والاجتهاد.`,
      },
    });
    return response.text || "عذراً، لم أتمكن من فهم طلبك حالياً.";
  } catch (error) {
    console.error("AI Error:", error);
    return "حدث خطأ أثناء التواصل مع المساعد الذكي. الرجاء المحاولة لاحقاً.";
  }
};
