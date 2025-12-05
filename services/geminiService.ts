import { GoogleGenAI, Type } from "@google/genai";
import type { DetailedLessonPlan } from '../types';

const fileToGenerativePart = (base64: string, mimeType: string) => {
    return {
        inlineData: {
            data: base64,
            mimeType
        },
    };
};

export const generateLessonPlan = async (
    grade: string,
    bookSet: string,
    className: string,
    subject: string,
    topic: string,
    lesson: string,
    currentPeriod: number,
    totalPeriods: string,
    duration: string,
    sourceText: string,
    images: { base64: string, mimeType: string }[],
    customStructure: string,
    competencies: string[] = [],
    layoutMode: 'columns' | 'linear' = 'columns',
    apiKey: string
): Promise<DetailedLessonPlan> => {

    if (!apiKey) {
        throw new Error("Chưa có API Key. Vui lòng nhập API Key tại màn hình bắt đầu.");
    }

    const ai = new GoogleGenAI({ apiKey: apiKey });
    const model = 'gemini-2.5-flash';
    const imageParts = images.map(img => fileToGenerativePart(img.base64, img.mimeType));

    try {
        const competencyString = competencies.length > 0 ? competencies.join('; ') : 'Không có năng lực số cụ thể được yêu cầu.';

        const systemInstruction = `Bạn là một trợ lý AI chuyên gia về soạn giáo án (kế hoạch bài dạy) chi tiết cho giáo viên Tiểu học Việt Nam.
Nhiệm vụ của bạn là tạo một giáo án chi tiết, chuyên nghiệp, TUÂN THỦ NGHIÊM NGẶT cấu trúc của **Công văn số 2345/BGDĐT-GDTH** (Phụ lục 3), đồng thời tích hợp Năng lực số (NLS) theo yêu cầu.

THÔNG TIN BÀI DẠY:
- Cấp học: Tiểu học
- Lớp: ${className}
- Môn học: ${subject}
- Bộ sách: ${bookSet}
- Tên bài học: ${topic}
- Nội dung tiết học này: ${lesson}
- Soạn cho tiết số: ${currentPeriod}
- Tổng số tiết của bài: ${totalPeriods}
- Thời lượng: ${duration} phút
- **NĂNG LỰC SỐ CẦN TÍCH HỢP:** ${competencyString}
- **ĐỊNH DẠNG TRÌNH BÀY:** ${layoutMode === 'columns' ? 'Chia 2 cột (Hoạt động GV và HS song song)' : 'Viết liền mạch (Hoạt động GV và HS nối tiếp)'}.

YÊU CẦU SOẠN GIÁO ÁN (CHUẨN CÔNG VĂN 2345):
1.  **Ngôn ngữ:** Tiếng Việt chuẩn mực sư phạm.
2.  **Cấu trúc bắt buộc:**
    *   **I. YÊU CẦU CẦN ĐẠT:** Nêu rõ học sinh thực hiện được việc gì; vận dụng được những gì vào giải quyết vấn đề trong thực tế cuộc sống; có cơ hội hình thành, phát triển phẩm chất, năng lực gì. **(Lồng ghép Năng lực số vào đây)**.
    *   **II. ĐỒ DÙNG DẠY HỌC:** Nêu các thiết bị, học liệu được sử dụng.
    *   **III. CÁC HOẠT ĐỘNG DẠY HỌC CHỦ YẾU:**
        *   Hoạt động Mở đầu (Khởi động, kết nối).
        *   Hoạt động Hình thành kiến thức mới (Khám phá, trải nghiệm).
        *   Hoạt động Luyện tập, thực hành.
        *   Hoạt động Vận dụng, trải nghiệm (nếu có).
        *   *Lưu ý:* Mỗi hoạt động cần có: a) Mục tiêu, b) Nội dung, c) Sản phẩm, d) Tổ chức thực hiện (chia rõ Hoạt động của GV và Hoạt động của HS).
    *   **IV. ĐIỀU CHỈNH SAU BÀI DẠY:** (Để trống phần nội dung cho giáo viên tự ghi).

3.  **Tích hợp Năng lực số:**
    - Cụ thể hóa các năng lực số đã chọn vào mục **I. YÊU CẦU CẦN ĐẠT**.
    - Lồng ghép các hoạt động phát triển năng lực số vào mục **III. CÁC HOẠT ĐỘNG DẠY HỌC CHỦ YẾU**. Tại các bước tổ chức thực hiện, hãy ghi chú rõ hoạt động nào giúp học sinh rèn luyện năng lực số đó.

${customStructure ? `4. **Cấu trúc tùy chỉnh:** Lồng ghép cấu trúc sau vào phần III:\n${customStructure}` : ''}

5.  **Định dạng đầu ra:** Trả về một đối tượng JSON hợp lệ theo schema đã định nghĩa.`;

        const response = await ai.models.generateContent({
            model: model,
            contents: { parts: [{ text: sourceText }, ...imageParts] },
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING, description: "Tên bài học/tiết học." },
                        objective: {
                            type: Type.OBJECT,
                            properties: {
                                knowledge: { type: Type.STRING, description: "I. Yêu cầu cần đạt (Gộp kiến thức, năng lực, phẩm chất theo CV 2345)." },
                                competencies: { type: Type.STRING, description: "Để trống hoặc gộp vào knowledge nếu cần." },
                                qualities: { type: Type.STRING, description: "Để trống hoặc gộp vào knowledge nếu cần." }
                            },
                            required: ["knowledge"]
                        },
                        equipmentAndMaterials: { type: Type.STRING, description: "II. Đồ dùng dạy học." },
                        teachingProcess: {
                            type: Type.ARRAY,
                            description: "III. Các hoạt động dạy học chủ yếu.",
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    title: { type: Type.STRING, description: "Tên hoạt động (ví dụ: 1. Hoạt động Mở đầu)." },
                                    objective: { type: Type.STRING, description: "a) Mục tiêu." },
                                    content: { type: Type.STRING, description: "b) Nội dung." },
                                    product: { type: Type.STRING, description: "c) Sản phẩm." },
                                    teacherActivity: { type: Type.STRING, description: "d) Hoạt động của GV." },
                                    studentActivity: { type: Type.STRING, description: "d) Hoạt động của HS." },
                                },
                                required: ["title", "objective", "content", "product", "teacherActivity", "studentActivity"]
                            }
                        }
                    },
                    required: ["title", "objective", "equipmentAndMaterials", "teachingProcess"]
                },
            }
        });
        const jsonText = response.text.trim();
        const lessonPlanData = JSON.parse(jsonText);
        
        // Ensure compatibility with the UI which expects separate fields, even if 2345 merges them often.
        // The prompt asks to put everything in 'knowledge' for I. Yêu cầu cần đạt.
        if (!lessonPlanData.objective.competencies) lessonPlanData.objective.competencies = "";
        if (!lessonPlanData.objective.qualities) lessonPlanData.objective.qualities = "";

        return lessonPlanData as DetailedLessonPlan;

    } catch (error) {
        console.error("Error generating lesson plan:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate lesson plan: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating the lesson plan.");
    }
};