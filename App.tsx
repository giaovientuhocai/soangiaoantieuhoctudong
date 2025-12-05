import React from 'react';
import { useState, useCallback, useRef, useEffect } from 'react';
import type { DetailedLessonPlan } from './types';
import { generateLessonPlan } from './services/geminiService';
import { UploadIcon, DeleteIcon, GenerateIcon, ZoomInIcon, ZoomOutIcon, DocumentIcon, DownloadIcon } from './components/icons';

const gradeData = {
  'TIEUHOC': {
    classes: ['1', '2', '3', '4', '5'],
    subjects: [
      'Tiếng Việt', 
      'Toán', 
      'Đạo đức', 
      'Tự nhiên và Xã hội', 
      'Khoa học', 
      'Lịch sử và Địa lí', 
      'Tin học', 
      'Công nghệ', 
      'Giáo dục thể chất', 
      'Âm nhạc', 
      'Mĩ thuật', 
      'Hoạt động trải nghiệm',
      'Tiếng Anh'
    ]
  }
};

// Digital Competencies Data mapped for Primary School (CB1 for 1-3, CB2 for 4-5)
const digitalCompetenciesData: Record<string, { code: string; desc: string }[]> = {
    // Primary (1-3): CB1
    "CB1": [
        { code: "1.1.CB1a", desc: "Xác định được nhu cầu thông tin, tìm kiếm dữ liệu, thông tin và nội dung thông qua tìm kiếm đơn giản trong môi trường số" },
        { code: "1.1.CB1b", desc: "Tìm được cách truy cập những dữ liệu, thông tin và nội dung này cũng như điều hướng giữa chúng" },
        { code: "1.1.CB1c", desc: "Xác định được các chiến lược tìm kiếm đơn giản" },
        { code: "1.2.CB1a", desc: "Phát hiện được độ tin cậy và độ chính xác của các nguồn chung của dữ liệu, thông tin và nội dung số" },
        { code: "1.3.CB1a", desc: "Xác định được cách tổ chức, lưu trữ và truy xuất dữ liệu, thông tin và nội dung một cách đơn giản trong môi trường số" },
        { code: "1.3.CB1b", desc: "Nhận biết được nơi để sắp xếp dữ liệu, thông tin và nội dung một cách đơn giản trong môi trường có cấu trúc" },
        { code: "2.1.CB1a", desc: "Lựa chọn được các công nghệ số đơn giản để tương tác" },
        { code: "2.1.CB1b", desc: "Xác định được các phương tiện giao tiếp đơn giản thích hợp cho một bối cảnh cụ thể" },
        { code: "2.2.CB1a", desc: "Nhận biết được các công nghệ số đơn giản, phù hợp để chia sẻ dữ liệu, thông tin và nội dung kỹ thuật số" },
        { code: "2.2.CB1b", desc: "Nhận biết được phương pháp trích dẫn và ghi nguồn cơ bản" },
        { code: "2.3.CB1a", desc: "Xác định được các dịch vụ số đơn giản để có thể tham gia vào xã hội" },
        { code: "2.3.CB1b", desc: "Nhận biết được các công nghệ số đơn giản, phù hợp để nâng cao năng lực cho bản thân và tham gia vào xã hội với tư cách là một công dân" },
        { code: "2.4.CB1a", desc: "Chọn được những công cụ và công nghệ số đơn giản cho các quá trình cộng tác" },
        { code: "2.5.CB1a", desc: "Phân biệt được các chuẩn mực hành vi đơn giản và biết cách sử dụng công nghệ số và tương tác trong môi trường số" },
        { code: "2.5.CB1b", desc: "Chọn được các phương thức và chiến lược giao tiếp đơn giản phù hợp trong môi trường số" },
        { code: "2.5.CB1c", desc: "Phân biệt các khía cạnh đơn giản của sự đa dạng về văn hóa và thế hệ cần được tính đến trong môi trường số" },
        { code: "2.6.CB1a", desc: "Xác định được danh tính số" },
        { code: "2.6.CB1b", desc: "Mô tả được những cách đơn giản để bảo vệ danh tiếng trực tuyến của bản thân" },
        { code: "2.6.CB1c", desc: "Nhận biết được dữ liệu đơn giản do mình tạo ra thông qua các công cụ, môi trường hoặc dịch vụ số" },
        { code: "3.1.CB1a", desc: "Xác định được các cách tạo và chỉnh sửa nội dung đơn giản ở các định dạng đơn giản" },
        { code: "3.1.CB1b", desc: "Chọn được cách thể hiện bản thân thông qua việc tạo ra các nội dung số đơn giản" },
        { code: "3.2.CB1a", desc: "Chọn được các cách sửa đổi, tinh chỉnh, cải thiện và tích hợp các mục đơn giản có nội dung và thông tin mới để tạo ra những nội dung và thông tin mới và độc đáo" },
        { code: "3.3.CB1a", desc: "Xác định được các quy tắc đơn giản về bản quyền và giấy phép áp dụng cho dữ liệu, thông tin và nội dung số" },
        { code: "3.4.CB1a", desc: "Liệt kê được các hướng dẫn đơn giản để hệ thống máy tính giải quyết một vấn đề đơn giản hoặc thực hiện một nhiệm vụ đơn giản" },
        { code: "4.1.CB1a", desc: "Nhận biết được cách bảo vệ thiết bị và nội dung số một cách đơn giản" },
        { code: "4.1.CB1b", desc: "Phân biệt được rủi ro và mối đe dọa đơn giản trong môi trường số" },
        { code: "4.1.CB1c", desc: "Chọn lựa được các biện pháp an toàn và bảo mật đơn giản" },
        { code: "4.1.CB1d", desc: "Nhận biết được những cách thức đơn giản để quan tâm đến mức độ tin cậy và quyền riêng tư" },
        { code: "4.2.CB1a", desc: "Lựa chọn được những cách thức đơn giản để bảo vệ dữ liệu cá nhân và quyền riêng tư trong môi trường số" },
        { code: "4.2.CB1b", desc: "Nhận biết được các cách sử dụng và chia sẻ thông tin định danh cá nhân một cách an toàn, có khả năng bảo vệ bản thân và người khác" },
        { code: "4.2.CB1c", desc: "Nhận diện được các tuyên bố cơ bản trong chính sách quyền riêng tư về cách sử dụng dữ liệu cá nhân trong dịch vụ số" },
        { code: "4.3.CB1a", desc: "Phân biệt được các cách thức đơn giản để tránh rủi ro và đe dọa đến sức khỏe thể chất và tinh thần khi sử dụng công nghệ số" },
        { code: "4.3.CB1b", desc: "Lựa chọn được những cách thức đơn giản để bảo vệ bản thân khỏi nguy cơ trong môi trường số" },
        { code: "4.3.CB1c", desc: "Nhận biết được những công nghệ số đơn giản cho tăng cường thịnh vượng xã hội và sự hòa hợp trong xã hội" },
        { code: "4.4.CB1a", desc: "Nhận biết được tác động cơ bản của công nghệ số và việc sử dụng công nghệ số đối với môi trường" },
        { code: "5.1.CB1a", desc: "Xác định được các vấn đề kỹ thuật đơn giản khi vận hành thiết bị và sử dụng môi trường số" },
        { code: "5.1.CB1b", desc: "Xác định được các giải pháp đơn giản để giải quyết chúng" },
        { code: "5.2.CB1a", desc: "Xác định được nhu cầu cá nhân" },
        { code: "5.2.CB1b", desc: "Nhận ra được các công cụ số đơn giản và các giải pháp công nghệ có thể có để giải quyết những nhu cầu đó" },
        { code: "5.2.CB1c", desc: "Chọn được những cách đơn giản để điều chỉnh và tùy chỉnh môi trường số theo nhu cầu cá nhân" },
        { code: "5.3.CB1a", desc: "Xác định được các công cụ và công nghệ số đơn giản có thể được sử dụng để tạo ra kiến thức và đổi mới quy trình cũng như sản phẩm" },
        { code: "5.3.CB1b", desc: "Tuân theo quy trình nhận thức đơn giản của cá nhân và tập thể để hiểu và giải quyết các vấn đề khái niệm đơn giản và các tình huống có vấn đề trong môi trường số" },
        { code: "5.4.CB1a", desc: "Nhận ra được NLS của tôi cần được cải thiện hoặc cập nhật ở đâu" },
        { code: "5.4.CB1b", desc: "Xác định được nơi để tìm kiếm cơ hội phát triển bản thân và cập nhật sự phát triển công nghệ số" },
        { code: "6.1.CB1a", desc: "Xác định được các khái niệm cơ bản của AI" },
        { code: "6.1.CB1b", desc: "Nhớ lại được các ứng dụng đơn giản của AI trong cuộc sống hàng ngày" },
        { code: "6.2.CB1a", desc: "Áp dụng được các công cụ AI để giải quyết vấn đề đơn giản" },
        { code: "6.2.CB1b", desc: "Tương tác được với các hệ thống AI cơ bản" },
        { code: "6.2.CB1c", desc: "Tuân thủ các quy định pháp luật cơ bản khi sử dụng AI" },
        { code: "6.3.CB2a", desc: "Nhận diện được các yếu tố cơ bản của hệ thống AI cần được đánh giá" },
        { code: "6.3.CB2b", desc: "Mô tả được các chức năng chính của hệ thống AI" }
    ]
};

// --- INTRO SCREEN COMPONENT ---
const IntroScreen: React.FC<{ onStart: () => void }> = ({ onStart }) => {
    const [apiKey, setApiKey] = useState('');
    const [isKeySaved, setIsKeySaved] = useState(false);

    useEffect(() => {
        const savedKey = localStorage.getItem('GEMINI_API_KEY');
        if (savedKey) {
            setApiKey(savedKey);
            setIsKeySaved(true);
        }
    }, []);

    const handleSaveKey = () => {
        if (apiKey.trim()) {
            localStorage.setItem('GEMINI_API_KEY', apiKey.trim());
            setIsKeySaved(true);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col items-center justify-center p-4 text-center overflow-hidden font-sans">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-600/20 rounded-full blur-[100px]"></div>
                <div className="absolute top-[40%] left-[50%] transform -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-blue-500/10 rounded-full blur-[120px]"></div>
            </div>

            <div className="relative z-10 max-w-5xl w-full flex flex-col items-center space-y-6 animate-fade-in">
                {/* Main Titles */}
                <div className="space-y-4">
                    <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 drop-shadow-2xl leading-tight uppercase tracking-tight">
                        PHẦN MỀM SOẠN GIÁO ÁN (KHBD)<br/>TỰ ĐỘNG CẤP TIỂU HỌC
                    </h1>
                    <div className="h-1 w-32 bg-gradient-to-r from-cyan-400 to-purple-600 mx-auto rounded-full"></div>
                    <h2 className="text-xl md:text-3xl font-bold text-white tracking-wide drop-shadow-md">
                        CHUẨN CÔNG VĂN SỐ 2345/BGDĐT-GDTH
                    </h2>
                    <h3 className="text-lg md:text-2xl font-bold text-yellow-400 tracking-wider drop-shadow-md uppercase">
                        TÍCH HỢP KHUNG NĂNG LỰC SỐ
                    </h3>
                </div>

                {/* API Key Input Section */}
                <div className="w-full max-w-lg mt-4 z-20">
                     <div className="bg-slate-800/80 backdrop-blur-sm p-4 rounded-xl border border-slate-600 shadow-xl">
                        <label className="block text-sm font-semibold mb-2 text-left">
                            <a 
                                href="https://aistudio.google.com/api-keys" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className={`uppercase transition-colors duration-300 ${isKeySaved ? 'text-green-500 font-bold' : 'text-red-500 font-bold animate-pulse hover:text-red-400'}`}
                            >
                                Lấy API key ở đây
                            </a>
                        </label>
                        <div className="flex gap-2">
                            <input 
                                type="password" 
                                value={apiKey}
                                onChange={(e) => {
                                    setApiKey(e.target.value);
                                    setIsKeySaved(false);
                                }}
                                placeholder="Dán mã API của bạn vào đây..."
                                className="flex-grow p-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <button 
                                onClick={handleSaveKey}
                                className={`px-4 py-2 rounded-lg font-bold text-white transition-all ${isKeySaved ? 'bg-green-600 hover:bg-green-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                            >
                                {isKeySaved ? 'Đã Lưu' : 'Lưu'}
                            </button>
                        </div>
                        {isKeySaved && <p className="text-green-400 text-xs mt-2 text-left flex items-center gap-1">✓ Đã lưu key trên thiết bị. Lần sau không cần nhập lại.</p>}
                     </div>
                </div>

                {/* Author & Contact Box */}
                <div className="w-full max-w-3xl p-[2px] rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-2xl">
                    <div className="bg-slate-900/90 backdrop-blur-sm rounded-2xl p-6 flex flex-col items-center">
                         <p className="text-base text-gray-300 mb-4 font-medium tracking-wide">
                            Phát triển bởi Nguyễn Cường (Tiktok: giaovientuhocai.1984 - Youtube: @giaovientuhocai)
                        </p>
                         <a 
                            href="https://drive.google.com/file/d/1UF0z13QizgwOMAUCsL8EcV4ygvjP5ay9/view?usp=drive_link" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="group relative inline-flex items-center justify-center px-6 py-3 font-bold text-white transition-all duration-200 bg-indigo-600 font-lg rounded-full hover:bg-indigo-700 hover:scale-105 hover:shadow-[0_0_20px_rgba(79,70,229,0.5)] border border-indigo-400"
                        >
                            <span className="text-center text-sm md:text-base">
                                Bấm vào LINK để liên hệ Nguyễn Cường<br/>về phần mềm và học AI, VEO3, SORA2, CANVA
                            </span>
                            <div className="absolute inset-0 rounded-full ring-2 ring-white/20 group-hover:ring-white/40 animate-pulse"></div>
                        </a>
                    </div>
                </div>

                {/* Start Button */}
                <button 
                    onClick={onStart}
                    className="mt-4 group relative px-10 py-5 bg-transparent overflow-hidden rounded-full text-white shadow-2xl transition-all hover:scale-105 active:scale-95"
                >
                    <span className="absolute inset-0 w-full h-full bg-gradient-to-br from-blue-600 to-teal-400 opacity-80 group-hover:opacity-100 transition-opacity duration-300"></span>
                    <span className="absolute bottom-0 right-0 block w-64 h-64 mb-32 mr-4 transition duration-500 origin-bottom-left transform rotate-45 translate-x-24 bg-pink-500 opacity-30 group-hover:rotate-90 ease"></span>
                    <span className="relative text-xl font-bold uppercase tracking-widest flex items-center gap-3">
                        BẮT ĐẦU SOẠN BÀI <span className="text-2xl animate-bounce">🚀</span>
                    </span>
                </button>
            </div>
            
            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 1s ease-out forwards;
                }
            `}</style>
        </div>
    );
};
// -----------------------------

const Header: React.FC = () => (
    <header className="bg-slate-900 text-white py-2 px-4 text-center fixed top-0 left-0 right-0 z-50 shadow-md">
        <p className="text-sm md:text-base">
            Truy Cập TIKTOK: <a href="https://www.tiktok.com/@giaovientuhocai.1984" target="_blank" rel="noopener noreferrer" className="font-bold underline hover:text-indigo-400 transition-colors">GIAOVIENTUHOCAI.1984</a>
            <span className="hidden sm:inline mx-2">|</span>
            <span className="block sm:inline mt-1 sm:mt-0">ZALO: Nguyễn Cường 0906053993 (HỌC AI, VEO3 & CANVA)</span>
        </p>
    </header>
);

const Footer: React.FC = () => (
    <footer className="bg-slate-900 text-white p-4 text-center text-sm mt-auto">
        Copyright 2025 @ Development by Tiktok: <a href="https://www.tiktok.com/@giaovientuhocai.1984" target="_blank" rel="noopener noreferrer" className="font-bold underline hover:text-indigo-400 transition-colors">Giaovientuhocai.1984</a>
    </footer>
);

const CompetencySelector: React.FC<{
    periodLabel: string;
    selectedValues: string[];
    onChange: (values: string[]) => void;
    levelKey: string;
    compact?: boolean;
}> = ({ periodLabel, selectedValues, onChange, levelKey, compact }) => {
    const [isOpen, setIsOpen] = useState(false);
    const options = digitalCompetenciesData[levelKey] || [];

    const handleCheckboxChange = (code: string) => {
        if (selectedValues.includes(code)) {
            onChange(selectedValues.filter(v => v !== code));
        } else {
            onChange([...selectedValues, code]);
        }
    };

    return (
        <div className={`relative ${compact ? '' : 'mt-2'}`}>
            {!compact && <label className="text-sm font-medium text-gray-400 block mb-1">{periodLabel}</label>}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`${compact 
                    ? 'w-12 h-12 flex items-center justify-center p-0' 
                    : 'w-full text-left p-3 flex justify-between items-center'
                } bg-slate-700 border border-slate-600 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 text-gray-200 text-base`}
                title={compact ? "Chọn năng lực số" : ""}
            >
                {compact ? (
                    <div className="relative">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                        {selectedValues.length > 0 && (
                            <span className="absolute -top-2 -right-2 bg-indigo-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                {selectedValues.length}
                            </span>
                        )}
                    </div>
                ) : (
                    <>
                        <span className="truncate">
                            {selectedValues.length > 0 ? `Đã chọn ${selectedValues.length} năng lực` : "Chọn năng lực số đề xuất..."}
                        </span>
                        <svg className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </>
                )}
            </button>
            
            {isOpen && (
                <div className={`absolute z-10 bg-slate-800 border border-slate-600 rounded-md shadow-xl max-h-60 overflow-y-auto ${compact ? 'w-80 right-0 mt-1' : 'w-full mt-1'}`}>
                    {options.length === 0 ? (
                        <div className="p-3 text-base text-gray-400">Không có dữ liệu cho khối lớp này.</div>
                    ) : (
                        options.map((item) => (
                            <div key={item.code} className="flex items-start p-3 hover:bg-slate-700 cursor-pointer border-b border-slate-700/50 last:border-0" onClick={() => handleCheckboxChange(item.code)}>
                                <input
                                    type="checkbox"
                                    checked={selectedValues.includes(item.code)}
                                    onChange={() => {}} // Handled by div click
                                    className="mt-1 h-5 w-5 text-indigo-600 bg-slate-600 border-slate-500 rounded focus:ring-indigo-500 flex-shrink-0"
                                />
                                <div className="ml-3 text-base">
                                    <span className="font-bold text-indigo-400">{item.code}</span>
                                    <p className="text-gray-300 text-sm mt-1">{item.desc}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
            {/* Overlay to close when clicking outside */}
            {isOpen && (
                <div className="fixed inset-0 z-0" onClick={() => setIsOpen(false)}></div>
            )}
        </div>
    );
};


const App: React.FC = () => {
    const [showIntro, setShowIntro] = useState<boolean>(true);
    const grade = 'TIEUHOC';
    const [bookSet, setBookSet] = useState<string>('Cánh diều');
    const [className, setClassName] = useState<string>(gradeData.TIEUHOC.classes[0]);
    const [subject, setSubject] = useState<string>(gradeData.TIEUHOC.subjects[0]);
    const [topic, setTopic] = useState<string>('');
    const [lessonNames, setLessonNames] = useState<string[]>([]);
    const [numPeriods, setNumPeriods] = useState<string>('');
    const [startPeriod, setStartPeriod] = useState<string>('');
    const [endPeriod, setEndPeriod] = useState<string>('');
    const [duration, setDuration] = useState<string>('35');
    const [sourceText, setSourceText] = useState<string>('');
    const [images, setImages] = useState<{ name: string; base64: string; mimeType: string; }[]>([]);
    const [pdfFile, setPdfFile] = useState<File | null>(null);
    const [customStructure, setCustomStructure] = useState<string>('');
    const [lessonPlans, setLessonPlans] = useState<DetailedLessonPlan[] | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>('');
    const [progressPercent, setProgressPercent] = useState<number>(0);
    const [error, setError] = useState<string | null>(null);
    const [zoomLevel, setZoomLevel] = useState<number>(1.5);
    const [layoutMode, setLayoutMode] = useState<'columns' | 'linear'>('columns');
    
    // State for selected competencies per period. Index corresponds to the period index (0 to numPeriods-1)
    const [selectedCompetencies, setSelectedCompetencies] = useState<string[][]>([]);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const pdfInputRef = useRef<HTMLInputElement>(null);
    
    // Determine Competency Level based on Class for Primary
    const getCompetencyLevelKey = (cls: string): string => {
        const clsNum = parseInt(cls, 10);
        if (clsNum >= 1 && clsNum <= 3) return "CB1";
        if (clsNum >= 4 && clsNum <= 5) return "CB2";
        return "CB1"; // Default
    };

    const competencyLevelKey = getCompetencyLevelKey(className);

    useEffect(() => {
        const totalPeriods = parseInt(numPeriods, 10);
        if (!isNaN(totalPeriods) && totalPeriods > 0) {
            // Preserve existing names and competencies if the array size changes
            setLessonNames(prev => {
                const newLessonNames = new Array(totalPeriods).fill('');
                for (let i = 0; i < Math.min(prev.length, totalPeriods); i++) {
                    newLessonNames[i] = prev[i];
                }
                return newLessonNames;
            });
            setSelectedCompetencies(prev => {
                const newCompetencies = new Array(totalPeriods).fill([]);
                for (let i = 0; i < Math.min(prev.length, totalPeriods); i++) {
                    newCompetencies[i] = prev[i];
                }
                return newCompetencies;
            });
        } else {
            setLessonNames([]);
            setSelectedCompetencies([]);
        }
    }, [numPeriods]);

    const handleLessonNameChange = (index: number, value: string) => {
        const newLessonNames = [...lessonNames];
        newLessonNames[index] = value;
        setLessonNames(newLessonNames);
    };

    const handleCompetencyChange = (index: number, values: string[]) => {
        const newCompetencies = [...selectedCompetencies];
        newCompetencies[index] = values;
        setSelectedCompetencies(newCompetencies);
    };

    const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.1, 3));
    const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.1, 0.5));

    const fileToBase64 = (file: File): Promise<{ base64: string, mimeType: string }> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                const result = reader.result as string;
                const base64 = result.split(',')[1];
                resolve({ base64, mimeType: file.type });
            };
            reader.onerror = error => reject(error);
        });
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            const files = Array.from(event.target.files);
            const imageFiles = files.filter((file: File) => file.type.startsWith('image/'));
            
            if (imageFiles.length > 0) {
                 const newImages = await Promise.all(
                    imageFiles.map(async (file: File) => {
                        const { base64, mimeType } = await fileToBase64(file);
                        return { name: file.name, base64, mimeType };
                    })
                );
                setImages(prev => [...prev, ...newImages]);
            }
        }
    };
    
    const handlePdfFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files.length > 0) {
            setPdfFile(event.target.files[0]);
        }
    };

    const handlePaste = async (event: React.ClipboardEvent<HTMLDivElement>) => {
        const items = event.clipboardData.items;
        const imageFiles: File[] = [];

        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                const file = items[i].getAsFile();
                if (file) {
                    const namedFile = new File([file], `pasted_image_${Date.now()}.png`, { type: file.type });
                    imageFiles.push(namedFile);
                }
            }
        }

        if (imageFiles.length > 0) {
            event.preventDefault();
            const newImages = await Promise.all(
                imageFiles.map(async (file: File) => {
                    const { base64, mimeType } = await fileToBase64(file);
                    return { name: file.name, base64, mimeType };
                })
            );
            setImages(prev => [...prev, ...newImages]);
        }
    };

    const removeImage = (index: number) => {
        setImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleClearInputs = () => {
        setSourceText('');
        setImages([]);
        setPdfFile(null);
        setCustomStructure('');
        setClassName(gradeData.TIEUHOC.classes[0]);
        setSubject(gradeData.TIEUHOC.subjects[0]);
        setTopic('');
        setLessonNames([]);
        setNumPeriods('');
        setStartPeriod('');
        setEndPeriod('');
        setDuration('35');
        setLessonPlans(null);
        setError(null);
        setSelectedCompetencies([]);
        setLayoutMode('columns');
        if(fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        if(pdfInputRef.current) {
            pdfInputRef.current.value = '';
        }
    };

    const handleGenerate = useCallback(async () => {
        if (!sourceText && images.length === 0) {
            setError('Vui lòng nhập tài liệu hoặc tải lên hình ảnh.');
            return;
        }
        const totalPeriodsNum = parseInt(numPeriods, 10);
        const startPeriodNum = parseInt(startPeriod, 10);

        if (isNaN(totalPeriodsNum) || totalPeriodsNum <= 0) {
            setError('Vui lòng nhập tổng số tiết là một số dương hợp lệ.');
            return;
        }
        if (isNaN(startPeriodNum) || startPeriodNum <= 0) {
            setError('Vui lòng nhập tiết bắt đầu là một số dương hợp lệ.');
            return;
        }
        if (lessonNames.some(name => !name.trim())) {
            setError('Vui lòng nhập đầy đủ tên bài học cho tất cả các tiết.');
            return;
        }

        // Get API Key from localStorage
        const storedApiKey = localStorage.getItem('GEMINI_API_KEY');
        if (!storedApiKey) {
            setError('Bạn chưa nhập API Key. Vui lòng quay lại màn hình chính để nhập.');
            setShowIntro(true);
            return;
        }

        setIsLoading(true);
        setProgressPercent(0);
        setError(null);
        setLessonPlans(null);

        try {
            const imagePayload = images.map(img => ({ base64: img.base64, mimeType: img.mimeType }));
            const generatedPlans: DetailedLessonPlan[] = [];

            for (let i = 0; i < totalPeriodsNum; i++) {
                const currentPeriod = startPeriodNum + i;
                const currentLessonName = lessonNames[i];
                // Get competencies for current period (with full descriptions from data)
                const currentCompetencyCodes = selectedCompetencies[i] || [];
                const currentCompetenciesWithDesc = currentCompetencyCodes.map(code => {
                    const comp = digitalCompetenciesData[competencyLevelKey]?.find(c => c.code === code);
                    return comp ? `${code}: ${comp.desc}` : code;
                });

                setLoadingMessage(`AI đang soạn giáo án cho tiết ${currentPeriod}...`);
                
                const result = await generateLessonPlan(
                    grade, bookSet, className, subject, topic, currentLessonName,
                    currentPeriod,
                    numPeriods,
                    duration,
                    sourceText, imagePayload, customStructure,
                    currentCompetenciesWithDesc,
                    layoutMode,
                    storedApiKey
                );
                generatedPlans.push(result);
                
                const newProgress = ((i + 1) / totalPeriodsNum) * 100;
                setProgressPercent(newProgress);
            }
            setLessonPlans(generatedPlans);

        } catch (e: any) {
            setError(e.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.');
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    }, [grade, bookSet, className, subject, topic, lessonNames, numPeriods, startPeriod, endPeriod, duration, sourceText, images, customStructure, selectedCompetencies, competencyLevelKey, layoutMode]);
    
    const handleDownloadDoc = () => {
        if (!lessonPlans) return;

        let content = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
                <meta charset='utf-8'>
                <title>Kế hoạch dạy học</title>
                <style>
                    body { font-family: 'Times New Roman', serif; font-size: 14pt; line-height: 1.3; }
                    h1, h2, h3, h4 { font-weight: bold; margin: 10pt 0; }
                    .header { text-align: center; font-weight: bold; font-size: 16pt; margin-bottom: 20pt; text-transform: uppercase; }
                    .section-title { font-weight: bold; margin-top: 15pt; margin-bottom: 5pt; text-transform: uppercase; text-decoration: underline; }
                    .sub-section { margin-left: 0; }
                    table { border-collapse: collapse; width: 100%; margin-top: 10pt; }
                    th, td { border: 1px solid black; padding: 5pt; vertical-align: top; }
                    th { background-color: #f0f0f0; }
                    p { margin: 5pt 0; }
                </style>
            </head>
            <body>
        `;

        if (topic) {
            content += `<p class="header">${topic}</p>`;
        }

        lessonPlans.forEach((plan, index) => {
            const currentPeriod = (parseInt(startPeriod, 10) || 1) + index;
            const lessonTitle = lessonNames[index] || plan.title;

            content += `
                <div style="margin-bottom: 30pt;">
                    <p style="text-align: center; font-weight: bold; font-size: 14pt; text-transform: uppercase;">
                        TIẾT ${currentPeriod}: ${lessonTitle.toUpperCase()} <br/>
                        <span style="font-size: 12pt; font-weight: normal; text-transform: none;">(Thời lượng: ${duration} phút)</span>
                    </p>
                    
                    <p style="font-weight: bold; text-decoration: underline;">I. YÊU CẦU CẦN ĐẠT</p>
                    <div class="sub-section">
                        <p>${plan.objective.knowledge}</p>
                    </div>

                    <p style="font-weight: bold; text-decoration: underline;">II. ĐỒ DÙNG DẠY HỌC</p>
                    <div class="sub-section">
                        <p>${plan.equipmentAndMaterials.replace(/\n/g, '<br/>')}</p>
                    </div>

                    <p style="font-weight: bold; text-decoration: underline;">III. CÁC HOẠT ĐỘNG DẠY HỌC CHỦ YẾU</p>
                    <div class="sub-section">
            `;

            plan.teachingProcess.forEach(activity => {
                content += `
                    <div style="margin-bottom: 15pt;">
                        <p style="font-weight: bold;">${activity.title}</p>
                        <p><strong>a) Mục tiêu:</strong> ${activity.objective.replace(/\n/g, '<br/>')}</p>
                        <p><strong>b) Nội dung:</strong> ${activity.content.replace(/\n/g, '<br/>')}</p>
                        <p><strong>c) Sản phẩm:</strong> ${activity.product.replace(/\n/g, '<br/>')}</p>
                        <p><strong>d) Tổ chức thực hiện:</strong></p>
                `;
                
                if (layoutMode === 'columns') {
                    content += `
                        <table>
                            <thead>
                                <tr>
                                    <th style="width: 50%;">Hoạt động của giáo viên</th>
                                    <th style="width: 50%;">Hoạt động của học sinh</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>${activity.teacherActivity.replace(/\n/g, '<br/>')}</td>
                                    <td>${activity.studentActivity.replace(/\n/g, '<br/>')}</td>
                                </tr>
                            </tbody>
                        </table>
                    `;
                } else {
                     content += `
                        <div style="margin-top: 5pt; margin-left: 10pt;">
                            <p style="font-style: italic; font-weight: bold;">* Hoạt động của giáo viên:</p>
                            <p>${activity.teacherActivity.replace(/\n/g, '<br/>')}</p>
                            <p style="font-style: italic; font-weight: bold; margin-top: 10pt;">* Hoạt động của học sinh:</p>
                            <p>${activity.studentActivity.replace(/\n/g, '<br/>')}</p>
                        </div>
                    `;
                }
                
                content += `</div>`;
            });

            content += `
                <p style="font-weight: bold; text-decoration: underline;">IV. ĐIỀU CHỈNH SAU BÀI DẠY</p>
                <div class="sub-section">
                    <p>.........................................................................................................................................</p>
                    <p>.........................................................................................................................................</p>
                </div>
            `;

            content += `</div></div>`;
            
            if (index < lessonPlans.length - 1) {
                content += `<br clear=all style='mso-special-character:line-break;page-break-before:always'>`;
            }
        });

        content += `</body></html>`;

        const blob = new Blob(['\ufeff', content], {
            type: 'application/msword'
        });
        
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${topic ? topic.replace(/[\\/:*?"<>|]/g, '_') : 'Giao_an'}.doc`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    if (showIntro) {
        return <IntroScreen onStart={() => setShowIntro(false)} />;
    }

    return (
        <div className="flex flex-col min-h-screen font-sans">
            <Header />
            <div className="flex-grow flex flex-col pt-20 p-4 md:p-6 lg:flex-row lg:space-x-6">
                <header className="lg:hidden mb-4 text-center bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-700">
                    <h1 className="text-xl font-bold text-yellow-400">
                        PHẦN MỀM SOẠN GIÁO ÁN (KHBD) TỰ ĐỘNG CẤP TIỂU HỌC
                    </h1>
                    <p className="text-sm font-bold text-white mt-1">CHUẨN CÔNG VĂN SỐ 2345/BGDĐT-GDTH</p>
                    <p className="text-sm font-bold text-white mt-1 uppercase">TÍCH HỢP KHUNG NĂNG LỰC SỐ</p>
                </header>
                <aside className="w-full lg:w-5/12 bg-slate-800 text-gray-300 text-base p-6 rounded-xl shadow-lg border border-slate-700 flex flex-col space-y-5 h-full lg:h-auto lg:sticky lg:top-20">
                    <div className="text-center hidden lg:block">
                        <h1 className="text-2xl font-bold text-yellow-400">
                            PHẦN MỀM SOẠN GIÁO ÁN (KHBD) TỰ ĐỘNG CẤP TIỂU HỌC
                        </h1>
                        <h2 className="text-xl font-bold text-white mt-2">
                            CHUẨN CÔNG VĂN SỐ 2345/BGDĐT-GDTH
                        </h2>
                        <h3 className="text-lg font-bold text-white mt-1 uppercase">
                            TÍCH HỢP KHUNG NĂNG LỰC SỐ
                        </h3>
                    </div>
                    
                    <div className="space-y-4">
                        <label className="font-semibold text-gray-100 text-lg">1. Thông tin bài dạy</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-400">Lớp</label>
                                 <select value={className} onChange={(e) => setClassName(e.target.value)} className="mt-1 w-full p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-1 focus:ring-indigo-500 text-gray-200 text-base">
                                    {(gradeData.TIEUHOC.classes || []).map(c => <option key={c} value={c}>Lớp {c}</option>)}
                                </select>
                            </div>
                             <div>
                                <label className="text-sm font-medium text-gray-400">Môn học</label>
                                <select value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 w-full p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-1 focus:ring-indigo-500 text-gray-200 text-base">
                                   {(gradeData.TIEUHOC.subjects || []).map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-400">Bộ sách</label>
                            <select value={bookSet} onChange={(e) => setBookSet(e.target.value)} className="mt-1 w-full p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-1 focus:ring-indigo-500 text-gray-200 text-base">
                                <option>Cánh diều</option>
                                <option>Chân trời sáng tạo</option>
                                <option>Kết nối tri thức với cuộc sống</option>
                            </select>
                        </div>
                        <div>
                           <label className="text-sm font-medium text-gray-400">Tên bài học</label>
                            <textarea
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                placeholder="Nhập tên bài học (Ví dụ: Bài 1. Chào hỏi và làm quen)"
                                rows={2}
                                className="mt-1 w-full p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-1 focus:ring-indigo-500 text-gray-200 text-base placeholder-gray-400"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-400">Tổng số tiết</label>
                                <input type="number" value={numPeriods} onChange={(e) => setNumPeriods(e.target.value)} placeholder="Vd: 2" className="mt-1 w-full p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-1 focus:ring-indigo-500 text-gray-200 text-base placeholder-gray-400" />
                            </div>
                            <div className="flex items-end space-x-2">
                                <div className="flex-1">
                                    <label className="text-sm font-medium text-gray-400">Từ tiết</label>
                                    <input type="number" value={startPeriod} onChange={(e) => setStartPeriod(e.target.value)} placeholder="Bắt đầu" className="mt-1 w-full p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-1 focus:ring-indigo-500 text-gray-200 text-base placeholder-gray-400" />
                                </div>
                                <span className="pb-3 text-gray-400">-</span>
                                <div className="flex-1">
                                    <label className="text-sm font-medium text-gray-400">Đến tiết</label>
                                    <input type="number" value={endPeriod} onChange={(e) => setEndPeriod(e.target.value)} placeholder="Kết thúc" className="mt-1 w-full p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-1 focus:ring-indigo-500 text-gray-200 text-base placeholder-gray-400" />
                                </div>
                                <div className="w-24">
                                    <label className="text-sm font-medium text-gray-400">Thời lượng</label>
                                    <div className="relative mt-1">
                                        <input
                                            type="number"
                                            value={duration}
                                            onChange={(e) => setDuration(e.target.value)}
                                            placeholder="Phút"
                                            className="w-full p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-1 focus:ring-indigo-500 text-gray-200 text-base placeholder-gray-400 text-center"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Digital Competencies Selection & Lesson Name Per Period */}
                        {parseInt(numPeriods, 10) > 0 && (
                            <div className="mt-6 pt-6 border-t border-slate-600">
                                <label className="text-base font-bold text-yellow-400 block mb-3">Chi tiết từng tiết học & Năng lực số</label>
                                <div className="space-y-3">
                                    {Array.from({ length: parseInt(numPeriods, 10) }).map((_, index) => {
                                        const currentPeriod = (parseInt(startPeriod, 10) || 1) + index;
                                        return (
                                            <div key={index} className="flex gap-3 items-start">
                                                <div className="flex-grow">
                                                    <input
                                                        type="text"
                                                        value={lessonNames[index] || ''}
                                                        onChange={(e) => handleLessonNameChange(index, e.target.value)}
                                                        placeholder={`Tên nội dung tiết ${currentPeriod}`}
                                                        className="w-full p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-1 focus:ring-indigo-500 text-gray-200 text-base placeholder-gray-500"
                                                    />
                                                </div>
                                                <div className="w-12 flex-shrink-0">
                                                    <CompetencySelector
                                                        periodLabel=""
                                                        selectedValues={selectedCompetencies[index] || []}
                                                        onChange={(values) => handleCompetencyChange(index, values)}
                                                        levelKey={competencyLevelKey}
                                                        compact={true}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="space-y-2" onPaste={handlePaste}>
                        <label className="font-semibold text-gray-100 text-lg">2. Nhập tài liệu và hình ảnh</label>
                        <textarea
                            value={sourceText}
                            onChange={(e) => setSourceText(e.target.value)}
                            placeholder="Dán ảnh chụp bài học sách giáo khoa vào đây"
                            className="w-full h-32 p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition text-gray-200 text-base placeholder-gray-400"
                        />
                        <div className="p-4 bg-slate-900/50 border border-dashed border-slate-600 rounded-md space-y-4">
                             <div className="flex flex-col sm:flex-row gap-3">
                                <button onClick={() => fileInputRef.current?.click()} className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-slate-700 hover:bg-slate-600 rounded-md transition text-base text-gray-300">
                                    <UploadIcon className="w-6 h-6"/>
                                    <span>Tải ảnh...</span>
                                </button>
                                <button onClick={() => pdfInputRef.current?.click()} className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-slate-700 hover:bg-slate-600 rounded-md transition text-base text-gray-300">
                                    <DocumentIcon className="w-6 h-6"/>
                                    <span>Tải SGK (PDF)...</span>
                                </button>
                             </div>
                             <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple accept="image/*" className="hidden"/>
                             <input type="file" ref={pdfInputRef} onChange={handlePdfFileChange} accept="application/pdf" className="hidden"/>
                             {pdfFile && (
                                <div className="flex items-center justify-between bg-slate-700 p-3 rounded-md text-base">
                                    <p className="flex items-center gap-2 text-gray-300 truncate">
                                        <DocumentIcon className="w-5 h-5 text-indigo-400 flex-shrink-0" />
                                        <span className="truncate">{pdfFile.name}</span>
                                    </p>
                                    <button onClick={() => setPdfFile(null)} className="p-1 text-gray-400 hover:text-white">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                    </button>
                                </div>
                             )}
                             {images.length > 0 && (
                                <div className="grid grid-cols-3 gap-3">
                                    {images.map((img, i) => (
                                        <div key={i} className="relative group">
                                            <img src={`data:${img.mimeType};base64,${img.base64}`} alt={img.name} className="rounded-md w-full"/>
                                            <button onClick={() => removeImage(i)} className="absolute top-0 right-0 m-1 p-1 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="http://www.w3.org/2000/svg" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                             )}
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <label className="font-semibold text-gray-100 text-lg">3. Nhập cấu trúc (Tùy chọn)</label>
                        <textarea
                            value={customStructure}
                            onChange={(e) => setCustomStructure(e.target.value)}
                            placeholder="Nếu bạn có cấu trúc giáo án riêng, hãy nhập vào đây. Ví dụ:&#10;1. Khởi động&#10;2. Khám phá&#10;3. Luyện tập..."
                            className="w-full h-24 p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition text-gray-200 text-base placeholder-gray-400"
                        />
                    </div>
                    
                    <div className="space-y-2 pt-2">
                         <label className="font-semibold text-gray-100 text-lg">4. Chọn kiểu trình bày</label>
                         <div className="flex flex-col sm:flex-row gap-3">
                             <div 
                                className={`flex-1 p-3 rounded-lg border cursor-pointer transition flex items-center ${layoutMode === 'columns' ? 'bg-indigo-900/50 border-indigo-500' : 'bg-slate-700 border-slate-600 hover:bg-slate-600'}`}
                                onClick={() => setLayoutMode('columns')}
                             >
                                 <input type="radio" checked={layoutMode === 'columns'} onChange={() => setLayoutMode('columns')} className="h-5 w-5 text-indigo-600 bg-slate-600 border-slate-500 focus:ring-indigo-500 mr-2"/>
                                 <span className="text-gray-200">Giáo án chia 2 cột</span>
                             </div>
                             <div 
                                className={`flex-1 p-3 rounded-lg border cursor-pointer transition flex items-center ${layoutMode === 'linear' ? 'bg-indigo-900/50 border-indigo-500' : 'bg-slate-700 border-slate-600 hover:bg-slate-600'}`}
                                onClick={() => setLayoutMode('linear')}
                             >
                                 <input type="radio" checked={layoutMode === 'linear'} onChange={() => setLayoutMode('linear')} className="h-5 w-5 text-indigo-600 bg-slate-600 border-slate-500 focus:ring-indigo-500 mr-2"/>
                                 <span className="text-gray-200">Giáo án viết liền mạch</span>
                             </div>
                         </div>
                    </div>

                    <div className="flex items-center space-x-3 pt-4">
                        <button
                            onClick={handleGenerate}
                            disabled={isLoading}
                            className="w-full flex items-center justify-center space-x-2 py-4 px-6 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed rounded-lg font-bold text-white text-lg transition-transform transform active:scale-95 shadow-lg"
                        >
                            <GenerateIcon className="w-8 h-8"/>
                            <span>{isLoading ? 'Đang tạo...' : 'Tạo giáo án'}</span>
                        </button>
                        <button onClick={handleClearInputs} disabled={isLoading} className="p-4 bg-red-600 hover:bg-red-700 disabled:bg-red-400 rounded-lg transition-transform transform active:scale-95">
                            <DeleteIcon className="w-8 h-8 text-white"/>
                        </button>
                    </div>
                </aside>

                <main className={`w-full lg:w-7/12 ${isLoading ? 'bg-gradient-to-br from-cyan-100 via-teal-100 to-blue-200' : 'bg-gray-200'} p-6 rounded-xl shadow-lg border border-gray-200 mt-6 lg:mt-0 flex-grow flex flex-col transition-colors duration-500`}>
                    {isLoading && (
                        <div className="flex-grow flex flex-col items-center justify-center text-center p-4">
                            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-500"></div>
                            <p className="mt-4 text-lg font-semibold text-slate-800">{loadingMessage || 'AI đang soạn giáo án...'}</p>
                            <div className="w-full max-w-sm bg-slate-300/50 rounded-full h-4 mt-4 shadow-inner overflow-hidden">
                                <div 
                                    className="bg-gradient-to-r from-teal-400 to-indigo-600 h-4 rounded-full transition-all duration-500 ease-out" 
                                    style={{ width: `${progressPercent}%` }}
                                ></div>
                            </div>
                            <p className="text-slate-700 mt-2 font-bold text-lg">{Math.round(progressPercent)}%</p>
                            <p className="text-slate-500 text-sm mt-1">Quá trình này có thể mất một vài phút, vui lòng không tắt trang.</p>
                        </div>
                    )}
                    {error && (
                        <div className="flex-grow flex items-center justify-center">
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg w-full">
                                <strong className="font-bold">Lỗi!</strong>
                                <p>{error}</p>
                            </div>
                        </div>
                    )}
                    {!isLoading && !error && lessonPlans && lessonPlans.length > 0 && (
                        <div className="flex-grow overflow-y-auto">
                            <div 
                                className="bg-white shadow-xl p-8 sm:p-12 md:p-16 max-w-4xl mx-auto my-8 rounded-lg transition-transform duration-200"
                                style={{ 
                                    fontFamily: "'Times New Roman', serif", 
                                    fontSize: '14pt',
                                    transform: `scale(${zoomLevel})`,
                                    transformOrigin: 'top center'
                                }}
                            >
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 pb-4 border-b border-gray-300">
                                    <h2 
                                        className="text-2xl lg:text-3xl font-bold text-indigo-700 mb-2 sm:mb-0"
                                        style={{ fontFamily: 'sans-serif' }}
                                    >
                                        KẾ HOẠCH BÀI DẠY
                                    </h2>
                                    <div className="flex items-center space-x-4 mt-2 sm:mt-0">
                                        <button 
                                            onClick={handleDownloadDoc}
                                            className="flex items-center space-x-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-sm font-bold transition shadow-sm"
                                            title="Tải xuống file Word (.doc)"
                                            style={{ fontFamily: 'sans-serif' }}
                                        >
                                            <DownloadIcon className="w-5 h-5" />
                                            <span className="hidden sm:inline">Tải về .doc</span>
                                        </button>
                                        <div className="h-6 w-px bg-gray-300 mx-2"></div>
                                        <div className="flex items-center space-x-1" style={{ fontFamily: 'sans-serif' }}>
                                            <button onClick={handleZoomOut} className="p-2 bg-slate-600 hover:bg-slate-700 rounded-md text-white transition disabled:bg-slate-400" title="Thu nhỏ">
                                                <ZoomOutIcon className="w-5 h-5" />
                                            </button>
                                            <span className="px-2 text-sm font-semibold text-slate-700 w-12 text-center">{Math.round(zoomLevel * 100)}%</span>
                                            <button onClick={handleZoomIn} className="p-2 bg-slate-600 hover:bg-slate-700 rounded-md text-white transition disabled:bg-slate-400" title="Phóng to">
                                                <ZoomInIcon className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {topic && (
                                    <h3 className="text-xl font-bold text-center text-slate-800 my-4 uppercase whitespace-pre-wrap">
                                        {topic}
                                    </h3>
                                )}

                                <div className="space-y-12 mt-6">
                                    {lessonPlans.map((lessonPlan, index) => {
                                        const currentPeriod = (parseInt(startPeriod, 10) || 1) + index;
                                        const lessonTitle = lessonNames[index] || lessonPlan.title;
                                        return (
                                        <div key={index}>
                                            <h3 className="text-xl font-bold text-center text-gray-800 mb-4 pb-2 border-b-2 border-gray-400">
                                                TIẾT {currentPeriod}: {lessonTitle.toUpperCase()}
                                            </h3>
                                            <div className="space-y-6 text-gray-700">
                                                <div>
                                                    <h3 className="text-lg font-bold text-indigo-700 border-b-2 border-indigo-200 pb-1 mb-2">I. YÊU CẦU CẦN ĐẠT</h3>
                                                    <div className="pl-4 space-y-1">
                                                        <p className="whitespace-pre-wrap">{lessonPlan.objective.knowledge}</p>
                                                    </div>
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-indigo-700 border-b-2 border-indigo-200 pb-1 mb-2">II. ĐỒ DÙNG DẠY HỌC</h3>
                                                    <p className="pl-4 whitespace-pre-wrap">{lessonPlan.equipmentAndMaterials}</p>
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-indigo-700 border-b-2 border-indigo-200 pb-1 mb-2">III. CÁC HOẠT ĐỘNG DẠY HỌC CHỦ YẾU</h3>
                                                    <div className="space-y-4 mt-3">
                                                        {lessonPlan.teachingProcess.map((activity, index) => (
                                                            <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
                                                                <h4 className="text-lg font-bold text-green-700">{activity.title}</h4>
                                                                <div className="pl-2 mt-2 space-y-1">
                                                                    <p><strong className="font-semibold text-gray-800">a) Mục tiêu:</strong> <span className="whitespace-pre-wrap">{activity.objective}</span></p>
                                                                    <p><strong className="font-semibold text-gray-800">b) Nội dung:</strong> <span className="whitespace-pre-wrap">{activity.content}</span></p>
                                                                    <p><strong className="font-semibold text-gray-800">c) Sản phẩm:</strong> <span className="whitespace-pre-wrap">{activity.product}</span></p>
                                                                    <p className="font-semibold text-gray-800 mt-2">d) Tổ chức thực hiện:</p>
                                                                    {layoutMode === 'columns' ? (
                                                                        <table className="w-full mt-1 border-collapse border border-gray-300">
                                                                            <thead className="bg-gray-200">
                                                                                <tr><th className="p-2 border border-gray-300 w-1/2">Hoạt động của giáo viên</th><th className="p-2 border border-gray-300 w-1/2">Hoạt động của học sinh</th></tr>
                                                                            </thead>
                                                                            <tbody>
                                                                                <tr><td className="p-2 border border-gray-300 align-top whitespace-pre-wrap">{activity.teacherActivity}</td><td className="p-2 border border-gray-300 align-top whitespace-pre-wrap">{activity.studentActivity}</td></tr>
                                                                            </tbody>
                                                                        </table>
                                                                    ) : (
                                                                        <div className="mt-2 pl-2 border-l-4 border-indigo-300 bg-indigo-50/50 p-2 rounded">
                                                                            <div className="mb-3">
                                                                                <p className="font-bold text-indigo-800 italic">* Hoạt động của giáo viên:</p>
                                                                                <p className="whitespace-pre-wrap mt-1">{activity.teacherActivity}</p>
                                                                            </div>
                                                                            <div>
                                                                                <p className="font-bold text-indigo-800 italic">* Hoạt động của học sinh:</p>
                                                                                <p className="whitespace-pre-wrap mt-1">{activity.studentActivity}</p>
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-indigo-700 border-b-2 border-indigo-200 pb-1 mb-2">IV. ĐIỀU CHỈNH SAU BÀI DẠY</h3>
                                                    <p className="pl-4 whitespace-pre-wrap">.........................................................................................................................................</p>
                                                    <p className="pl-4 whitespace-pre-wrap">.........................................................................................................................................</p>
                                                </div>
                                            </div>
                                        </div>
                                        )})}
                                </div>
                            </div>
                        </div>
                    )}
                    {!isLoading && !error && !lessonPlans && (
                        <div className="flex-grow flex flex-col items-center justify-center text-center text-gray-400">
                            <GenerateIcon className="w-24 h-24 mb-4"/>
                            <h3 className="text-xl font-semibold text-gray-600">Khu vực hiển thị giáo án</h3>
                            <p>Điền thông tin và nhấn "Tạo giáo án" để bắt đầu.</p>
                        </div>
                    )}
                </main>
            </div>
            <Footer/>
        </div>
    );
};

export default App;