// Structure for THCS & THPT Lesson Plans
export interface DetailedActivity {
    title: string;
    objective: string;
    content: string;
    product: string;
    teacherActivity: string;
    studentActivity: string;
}

export interface DetailedLessonPlan {
    title: string;
    objective: {
        knowledge: string;
        competencies: string;
        qualities: string;
    };
    equipmentAndMaterials: string;
    teachingProcess: DetailedActivity[];
}
