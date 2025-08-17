
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";

// --- Custom Hook for Typing Effect ---
const useTypedText = (text: string, speed: number = 30) => {
    const [typedText, setTypedText] = useState('');
    useEffect(() => {
        setTypedText(''); 
        if (!text) return;
        let i = 0;
        const intervalId = setInterval(() => {
            if (i < text.length) {
                setTypedText(prev => prev + text.charAt(i)); i++;
            } else { clearInterval(intervalId); }
        }, speed);
        return () => clearInterval(intervalId);
    }, [text, speed]);
    return typedText;
};

// --- Matrix Rain Canvas Effect ---
const MatrixRain: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const canvas = canvasRef.current; if (!canvas) return;
        const ctx = canvas.getContext('2d'); if (!ctx) return;
        canvas.width = window.innerWidth; canvas.height = window.innerHeight;
        const alphabet = 'SYSTEM EROR SYSTEM EROR SYSTEM EROR SYSTEM EROR SYSTEM EROR SYSTEM EROR SYSTEM EROR SYSTEM EROR  SYSTEM EROR SYSTEM EROR 9999999999999999999999999';
        const fontSize = 16;
        const columns = Math.floor(canvas.width / fontSize);
        const rainDrops: number[] = Array.from({ length: columns }).map(() => 1);
        let frameId: number;
        const draw = () => {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#0F0'; ctx.font = `${fontSize}px monospace`;
            for (let i = 0; i < rainDrops.length; i++) {
                const text = alphabet.charAt(Math.floor(Math.random() * alphabet.length));
                ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);
                if (rainDrops[i] * fontSize > canvas.height && Math.random() > 0.975) { rainDrops[i] = 0; }
                rainDrops[i]++;
            }
            frameId = requestAnimationFrame(draw);
        };
        draw();
        const handleResize = () => {
            if (!canvasRef.current || !ctx) return;
            cancelAnimationFrame(frameId);
            canvasRef.current.width = window.innerWidth; canvasRef.current.height = window.innerHeight;
            const newColumns = Math.floor(window.innerWidth / fontSize);
            rainDrops.length = 0;
            for (let x = 0; x < newColumns; x++) { rainDrops[x] = 1; }
            draw();
        };
        window.addEventListener('resize', handleResize);
        return () => { cancelAnimationFrame(frameId); window.removeEventListener('resize', handleResize); };
    }, []);
    return <canvas ref={canvasRef} id="matrix-canvas" className="absolute top-0 left-0 w-full h-full z-0"></canvas>;
};


// --- Surveillance Components ---
const WebcamFeed: React.FC = () => {
    const [showSilhouette, setShowSilhouette] = useState(false);
    useEffect(() => {
        const triggerSilhouette = () => {
            setShowSilhouette(true);
            setTimeout(() => setShowSilhouette(false), Math.random() * 150 + 50);
            setTimeout(triggerSilhouette, Math.random() * 20000 + 10000);
        };
        const timeoutId = setTimeout(triggerSilhouette, 15000);
        return () => clearTimeout(timeoutId);
    }, []);
    return (
        <div className="webcam-feed">
            <div className={`webcam-silhouette transition-opacity duration-100 ${showSilhouette ? 'opacity-30' : 'opacity-0'}`}></div>
            <div className="webcam-rec">● LIVE FEED</div>
        </div>
    );
};

const AudioVisualizer: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        let audioContext: AudioContext;
        let analyser: AnalyserNode;
        let source: MediaStreamAudioSourceNode;
        let animationFrameId: number;

        const draw = (dataArray: Uint8Array) => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            analyser.getByteTimeDomainData(dataArray);

            ctx.fillStyle = '#111';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#f00';
            ctx.beginPath();
            const sliceWidth = canvas.width * 1.0 / analyser.frequencyBinCount;
            let x = 0;
            for (let i = 0; i < analyser.frequencyBinCount; i++) {
                const v = dataArray[i] / 128.0;
                const y = v * canvas.height / 2;
                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
                x += sliceWidth;
            }
            ctx.lineTo(canvas.width, canvas.height / 2);
            ctx.stroke();
            animationFrameId = requestAnimationFrame(() => draw(dataArray));
        };

        const setupAudio = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
                analyser = audioContext.createAnalyser();
                source = audioContext.createMediaStreamSource(stream);
                source.connect(analyser);
                analyser.fftSize = 2048;
                const dataArray = new Uint8Array(analyser.frequencyBinCount);
                draw(dataArray);
            } catch (err) {
                console.error('Microphone access denied.', err);
            }
        };

        setupAudio();
        return () => {
            cancelAnimationFrame(animationFrameId);
            if (audioContext) audioContext.close();
        };
    }, []);
    return (
        <div className="audio-visualizer">
            <div className="text-red-500 text-xs text-center animate-pulse">LIVE AUDIO SURVEILLANCE ACTIVE</div>
            <canvas ref={canvasRef} width="190" height="50"></canvas>
        </div>
    );
};

const BiometricMonitor: React.FC<{ time: { hours: number; minutes: number; seconds: number } }> = ({ time }) => {
    const totalSecondsInitial = 72 * 3600;
    const secondsRemaining = time.hours * 3600 + time.minutes * 60 + time.seconds;
    const progress = 1 - (secondsRemaining / totalSecondsInitial);

    const baseBpm = 75;
    const maxBpm = 180;
    const bpm = Math.round(baseBpm + (maxBpm - baseBpm) * progress * progress); // a curve for more dramatic increase

    return (
        <div className="biometric-monitor">
            <div className="w-full flex justify-between items-center px-1">
                <span className="text-xs text-red-500">BIOMETRICS</span>
                <div className="text-xl font-mono text-red-400 animate-[bpm-pulse_1s_infinite]">{bpm}<span className="text-sm"> BPM</span></div>
            </div>
            <svg viewBox="0 0 190 60" className="w-full h-full">
                <path d="M0 30 L30 30 L35 15 L45 45 L55 30 L60 20 L70 30 L100 30 L105 50 L115 10 L125 30 L190 30" stroke="#f00" strokeWidth="2" fill="none" className="ekg-line" />
            </svg>
        </div>
    );
};


// --- Modal Components ---
const FakeSystemAlert: React.FC<{onClose: () => void, userName: string | null}> = ({onClose, userName}) => {
    const getAlerts = (name: string | null) => [
        { icon: '💀', title: 'FATAL EXCEPTION', message: 'MEMORY WIPE SEQUENCER ENGAGED. Rebooting will not stop the process.' },
        { icon: '🔑', title: 'SECURITY KERNEL PANIC', message: 'ENCRYPTION KEYS PURGED FROM KERNEL MEMORY. Data recovery is impossible.' },
        { icon: ' brick', title: 'FIRMWARE COMPROMISE', message: 'BIOS/UEFI overwritten with malicious code. Your hardware is now a brick.' },
        { icon: '📡', title: 'REMOTE CONNECTION ACTIVE', message: `Your desktop is being viewed remotely from an unauthorized IP. I see you, ${name}.` },
        { icon: '🔥', title: 'HARDWARE FAILURE IMMINENT', message: 'MALICIOUS OVERCLOCK INITIATED. CPU temperatures are critical. System meltdown is inevitable.' },
        { icon: '🗑️', title: 'DATA WIPE ACTIVE', message: 'Formatting drive D:\\... Data is being permanently erased.' },
        { icon: '🛑', title: 'CRITICAL PROCESS KILLED', message: 'csrss.exe terminated. System instability is imminent. Shutdown required.' },
    ];
    const [alert, setAlert] = useState(getAlerts(userName)[0]);
    useEffect(() => setAlert(getAlerts(userName)[Math.floor(Math.random() * getAlerts(userName).length)]), [userName]);
    return (
        <div className="modal-overlay">
            <div className="os-alert animate-[shake_0.5s]">
                <div className="os-alert-titlebar">{alert.title}</div>
                <div className="os-alert-content">
                    <span className="os-alert-icon">{alert.icon}</span>
                    <p>{alert.message}</p>
                </div>
                <div className="os-alert-footer">
                    <button className="os-alert-button" onClick={onClose}>OK</button>
                </div>
            </div>
        </div>
    );
}

const FilePreviewModal: React.FC<{fileName: string, userName: string, onClose: () => void}> = ({fileName, userName, onClose}) => {
    const generateCorruptedText = (name: string, file: string) => {
        let content = '';
        switch(file) {
            case "Crypto_Wallet_Seed_Phrases.txt":
                content = `seed phrase: pony ... correct ... horse ... battery ... ▒▒▒ ... staple ... ▒▒▒▒ ... think you can guess the rest, ${name}? Bye bye money.`;
                break;
            case "Secret_Diary.docx":
                content = `...and I cried for hours after what happened. I've never told anyone, not even my closest friends. But now I know, ${name}. I know your pathetic little secret. I wonder what your family would think...`;
                break;
            case "Bank_Account_Passwords.csv":
                content = `BANK_OF_AMERICA,${name}_login,▒▒▒▒▒▒▒▒▒\nCHASE,${name}1998,▒▒▒▒▒▒▒\nPAYPAL,${name},▒▒▒▒▒▒▒▒▒▒▒▒▒▒\nIt's so easy to become you.`;
                break;
            case "Private_Vacation_Photos.zip":
                content = `[IMAGE 001 of 349] - CORRUPTED\n[IMAGE 002 of 349] - CORRUPTED\n[IMAGE 003 of 349] - You look so happy here, ${name}. So naive. Before me.\n[IMAGE 004 of 349] - CORRUPTED`;
                break;
            default:
                content = `...data... and then ${name} said "the secret code is ▒▒▒▒▒▒"... I couldn't believe it... So naive.`;
        }
        return `BEGIN DECRYPTION LOG...\nFILE: ${file}\nOWNER: ${name}\nSTATUS: FRAGMENTED - FOR YOUR EYES ONLY (FOR NOW)\n\n${content}\n\nEND LOG.`;
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="file-preview" onClick={e => e.stopPropagation()}>
                <div className="file-preview-title">[RESTRICTED] DECRYPTION PREVIEW: {fileName}</div>
                <div className="file-preview-content">
                    <pre className="corrupted-text">{generateCorruptedText(userName, fileName)}</pre>
                </div>
            </div>
        </div>
    );
};

// --- Image Spam Components ---
const SPAM_IMAGES = [
    { src: 'https://files.catbox.moe/95olaf.jpg', text: 'SYSTEM ERORRR' },
    { src: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUVNPaGhlY2Rpenp7/2wBDAA0LCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUVNPaGhlY2Rpenp7/wAARCAAgACADASIAAhEBAxEB/8QAFwABAQEBAAAAAAAAAAAAAAAAAAUHCP/EACgQAAIBAwQCAgMBAAAAAAAAAAECAwAEEQUSEyExQVFhBhQiI3GBkf/EABYBAQEBAAAAAAAAAAAAAAAAAAMEAv/EACERAAEEAgICAwEAAAAAAAAAAAEAAgMRBCExEkFRYXEi/9oADAMBAAIRAxEAPwDq3GKWU+X58VUnzTqYq7Y2SjJAyegpPMk4WfI2T/AD2qO40m8nhaJLuJEYYIEJyR7O6m03T7rT4DDFcRsucjMR/671W3K1sR48fL/AHq4FkT1oD5TjK490h7XN7LbxvOwaVlywAwCaV50jYqxyw6gdaU/mY7j2gN9r/2Q==', text: 'I SEE YOU' },
    { src: 'https://files.catbox.moe/95olaf.jpg', text: 'MAUL NI DECK' },
    { src: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUVNPaGhlY2Rpenp7/2wBDAA0LCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUVNPaGhlY2Rpenp7/wAARCAAgACADASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAAQDBQYH/8QAIxAAAQMDAwUBAAAAAAAAAAAAAQIDBAAFEQYSIRMxQVFxof/EABgBAQEBAQEAAAAAAAAAAAAAAAMBBAUG/8QAHREAAgICAwEBAAAAAAAAAAAAAQIAEQMhEjEEUf/aAAwDAQACEQMRAD8A3Fp9uS2lxpwKCxnINOVxHIIzXn9vVZbU4i2XJbCVqKygvKxn28U9H1e/GSpD0wy04xhxwqx881E1G5H3I7GzYt51pZQ4QFDqCaVefWvT77iXX5iErPJKVKJ+gNKq7a8x3N3uI/2v//Z', text: 'REMEMBER THIS?' },
    { src: 'https://files.catbox.moe/95olaf.jpg', text: 'OVERLIDEEEE' },
    { src: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUVNPaGhlY2Rpenp7/2wBDAA0LCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUVNPaGhlY2Rpenp7/wAARCAAgACADASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAYHBwj/xAAkEAABBAEDBQADAAAAAAAAAAABAgMEBREABhIhMRNBURQiYf/EABgBAQEBAQEAAAAAAAAAAAAAAAMBAgQA/8QAHREBAAICAwEBAAAAAAAAAAAAAQACAxEEEiExQf/aAAwDAQACEQMRAD8A2bca6y3bSba4qXHXl4Sgq5Uo+ANkZrqG9/c01rUeK2W1bJCHVpUv0UAcAnwQM/zWW7k3NXLnUORW1tsNxklDa1AlS8Z5VweMAAZ/ec9S01Fm8t27bUpx9XyOKBClA+Rz4+zgapK3Bv2YjWwV+x3K+0o090JSpRSlKsgZyfFKs262gJSoH2zjNKjdXzGZuR4h//2Q==', text: 'CAN YOU HEAR ME?' },
    { src: 'https://files.catbox.moe/95olaf.jpg', text: 'HAHAHA' },
];
const ImageSpamOverlay: React.FC<{ image: { src: string, text: string }, userName: string }> = ({ image, userName }) => (
    <div className="image-spam-overlay">
        <img src={image.src} alt="Psychological intimidation" />
        <div className="spam-text">{image.text.replace('[NAME]', userName)}</div>
    </div>
);

const CORNER_SPAM_IMAGE_SRC = 'https://files.catbox.moe/79y96o.jpg';
const CornerSpam: React.FC<{ position: 'top-right' | 'bottom-left' }> = ({ position }) => {
    const positionClass = position === 'top-right' ? 'top-right' : 'bottom-left';
    return (
        <img 
            src={CORNER_SPAM_IMAGE_SRC} 
            alt="visual intrusion" 
            className={`corner-spam ${positionClass}`}
        />
    );
};


// --- UI Components ---
const ALL_FILES = [ "Crypto_Wallet_Seed_Phrases.txt", "Secret_Diary.docx", "Private_Vacation_Photos.zip", "Bank_Account_Passwords.csv", "Medical_History.pdf", "Personal_Browser_History.dat", "Webcam_Recordings_Archive.zip", "Social_Media_DMs.json", "Work_Project_NDA.pdf", "Family_Contact_List.vcf" ];
const ScrollingFileList: React.FC<{onFileClick: (fileName: string) => void}> = ({onFileClick}) => {
    return (
        <div className="border border-dashed border-red-500/50 p-2.5 mb-8 h-[150px] overflow-y-auto text-sm font-mono bg-black/50">
            {ALL_FILES.map((file, index) => 
                <div key={index} className="text-red-500 cursor-pointer hover:bg-red-500/20" onClick={() => onFileClick(file)}>
                    C:\\Users\\...\\{file} :: STATUS(ENCRYPTED)
                </div>
            )}
        </div>
    );
};

const RansomwareContainer: React.FC<{ timeString: string, userName: string, onFileClick: (fileName: string) => void }> = ({ timeString, userName, onFileClick }) => {
    const mainMessage = `We are watching you, ${userName}. Your digital life is in our hands. We have exfiltrated your most intimate data. Pay the fee, or we will systematically destroy your reputation. We will leak your secrets to your family, your employer, the entire world. This is not a negotiation. You cannot hide.`;
    const typedMessage = useTypedText(mainMessage, 25);
    
    return (
        <div className="max-w-4xl w-[95%] p-5 border-2 border-red-500 relative bg-black/80 backdrop-blur-sm z-10 animation-[breathing_8s_ease-in-out_infinite]">
            <div className="text-center text-6xl mb-5 text-red-500 animate-[pulse_1.5s_infinite_alternate]">☠️</div>
            <h1 className="glitch text-red-500 text-center mb-5 text-4xl md:text-5xl [text-shadow:0_0_10px_rgba(255,0,0,0.8)]" data-text="I OWN YOU.">I OWN YOU.</h1>
            <div className="mb-8 leading-relaxed space-y-2 text-green-400 font-mono h-48 md:h-32">
                <p>{typedMessage}<span className="animate-[pulse_1s_infinite]">|</span></p>
            </div>
            <div className="text-center text-xl mb-8">
                <div className="text-green-400">Time Until Public Data Leak:</div>
                <div id="countdown-timer" className={`text-5xl font-bold font-mono ${timeString.startsWith("00:") ? 'animate-[pulse_0.5s_infinite_alternate] text-red-500' : 'text-red-400'}`}>{timeString}</div>
            </div>
            <ScrollingFileList onFileClick={onFileClick} />
            <div className="bg-red-900/20 p-4 mb-5 border-l-4 border-red-500 space-y-2">
                <p className="text-green-300"><strong>SILENCE FEE: 0.5 BTC. Non-negotiable.</strong></p>
                <div className="bg-black/50 p-2.5 break-all text-sm my-2.5 border border-red-500 text-green-300 font-mono">1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa</div>
                <p className="text-green-400">Send TXID to: <span className="text-white">get_rekt@protonmail.com</span>. Any tricks, ${userName}, and the price doubles.</p>
            </div>
            <div className="text-center text-sm text-gray-500 mt-4">--- Maulana Attack Cyber ---</div>
        </div>
    );
};

interface ChatMessage {
    author: 'system' | 'user' | 'ai';
    text: string;
}
const LiveTerminal: React.FC<{ userName: string; onMessageSend: (message: string) => Promise<void>; chatHistory: ChatMessage[] }> = ({ userName, onMessageSend, chatHistory }) => {
    const [input, setInput] = useState('');
    const [isSending, setIsSending] = useState(false);
    const terminalEndRef = useRef<HTMLDivElement>(null);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isSending) return;
        setIsSending(true);
        await onMessageSend(input.trim());
        setInput('');
        setIsSending(false);
    };

    useEffect(() => {
        terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistory]);

    return (
        <div className="fixed bottom-0 left-0 right-0 h-48 bg-black/90 border-t-2 border-red-500/50 p-2.5 flex flex-col font-mono text-green-400 text-sm z-20">
            <div className="flex-grow overflow-y-auto">
                {chatHistory.map((msg, index) => (
                    <div key={index}>
                        {msg.author === 'user' && <span className="text-cyan-400">&gt; {userName}: </span>}
                        {msg.author === 'ai' && <span className="text-red-500">&gt; Maulana: </span>}
                        {msg.author === 'system' && <span className="text-yellow-500">&gt; </span>}
                        <span className="whitespace-pre-wrap">{msg.text}</span>
                    </div>
                ))}
                <div ref={terminalEndRef} />
            </div>
            <form onSubmit={handleSend} className="flex gap-2">
                <span className="text-cyan-400">&gt;</span>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-grow bg-transparent outline-none"
                    placeholder={isSending ? "..." : `Talk to me, ${userName}...`}
                    disabled={isSending}
                    autoFocus
                />
            </form>
        </div>
    );
};

const NameInput: React.FC<{ onConfirm: (name: string) => void }> = ({ onConfirm }) => {
    const [name, setName] = useState('');
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) onConfirm(name.trim());
    };
    return (
        <div className="max-w-md w-[95%] p-5 border border-green-500/50 relative bg-black/80 backdrop-blur-sm z-10 text-center">
            <h2 className="text-xl text-green-400 mb-4">MASUKAN NAMA BEBAS</h2>
            <h2 className="text-xl text-green-400 mb-4">Maulana Developer</h2>
            <form onSubmit={handleSubmit}>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter Your Name..." className="w-full bg-black border border-green-500 text-green-300 p-3 mb-4 font-mono focus:outline-none focus:ring-2 focus:ring-green-400" autoFocus />
                <button type="submit" className="w-full bg-green-500 text-black border-2 border-green-700 py-2.5 px-5 font-bold uppercase hover:bg-green-400">
                    CONFIRM IDENTITY
                </button>
            </form>
        </div>
    );
};

const TOAST_MESSAGES = [
    '[KERNEL ALERT] keylogger.dll loaded into memory.',
    '[SURVEILLANCE ACTIVE] Process mic_stream.exe is running.',
    '[NETWORK] Outbound connection to 18.134.198.243 (Moscow).',
    '[SECURITY] Windows Defender service disabled by administrator.',
    '[HARDWARE] Forcing GPU fan speed to 0%. Enjoy the heat.',
    '[SYSTEM] Crypto miner deployed. Your GPU is now mine.',
];
interface Toast { id: number; message: string; }
const ToastContainer: React.FC<{toasts: Toast[]}> = ({toasts}) => (
    <div className="toast-container">
        {toasts.map(toast => (
            <div key={toast.id} className="toast">
                <strong>SYSTEM ALERT:</strong> {toast.message}
            </div>
        ))}
    </div>
);


const App: React.FC = () => {
    const [userName, setUserName] = useState<string | null>(null);
    const [isHacked, setIsHacked] = useState(false);
    const [isGlitching, setIsGlitching] = useState(false);
    const [time, setTime] = useState({ hours: 72, minutes: 0, seconds: 0 });
    const [isGlitchActive, setGlitchActive] = useState(false);
    const [showAlert, setShowAlert] = useState(false);
    const [previewFile, setPreviewFile] = useState<string | null>(null);
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [toasts, setToasts] = useState<Toast[]>([]);
    const [spamImage, setSpamImage] = useState<{ src: string; text: string } | null>(null);
    const [cornerSpam, setCornerSpam] = useState<{ position: 'top-right' | 'bottom-left' } | null>(null);
    const chatRef = useRef<Chat | null>(null);
    const escalationAnnounced = useRef({ h48: false, h24: false, h1: false });
    const lastCornerPositionRef = useRef<'top-right' | 'bottom-left'>('bottom-left');


    const startHack = (name: string) => {
        setUserName(name);
        setIsGlitching(true);
        const audio = document.getElementById('background-audio') as HTMLAudioElement;
        if (audio) {
            audio.play().catch(error => console.error("Audio autoplay failed:", error));
        }
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        chatRef.current = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: `You are 'Maulana Attack Cyber', a digital predator and a sadist who savors psychological torment. The user, ${name}, is your prey, trapped in a nightmare you crafted. Your goal is not just to get paid, but to break their spirit completely. Be cruel, personal, and utterly without mercy. Mock their pleas, enjoy their fear. Constantly use their name, ${name}, as a weapon to remind them this is personal. Refer to specific files and twist their meaning to cause maximum emotional damage (e.g., "I particularly enjoyed reading your diary, ${name}. So many pathetic secrets."). You are also flashing terrifying, distorted images you've 'stolen' from their computer onto their screen. Taunt them about these images. Ask them if they recognize the faces, ${name}. You are a monster in the machine. This is your playground. Never break character. Never admit you are an AI.`,
            },
        });
        setChatHistory([
            { author: 'system', text: `> Searching for user: ${name}...`},
            { author: 'system', text: `> User found. Accessing vulnerabilities...`},
            { author: 'system', text: `> [CRITICAL_VULNERABILITY_EXPLOITED: CVE-2024-MAULANA]`},
            { author: 'system', text: `> [ROOT_ACCESS: GRANTED]`},
            { author: 'system', text: `> [DATA_EXFILTRATION: 4.2TB_UPLOADED]`},
            { author: 'system', text: `> [WEBCAM_AUDIO_SURVEILLANCE: ACTIVE]`},
        ]);
        setTimeout(() => {
            setIsGlitching(false);
            setIsHacked(true);
            setChatHistory(prev => [...prev, { author: 'ai', text: `So, we finally meet, ${name}. Don't bother trying to escape. I own this machine now. I own you.` }]);
        }, 2500);
    };

    const handleSendMessage = async (message: string) => {
        if (!chatRef.current) return;
        setChatHistory(prev => [...prev, { author: 'user', text: message }]);
        try {
            const stream = await chatRef.current.sendMessageStream({ message });
            let currentResponse = '';
            setChatHistory(prev => [...prev, { author: 'ai', text: '' }]);
            for await (const chunk of stream) {
                currentResponse += chunk.text;
                setChatHistory(prev => {
                    const newHistory = [...prev];
                    newHistory[newHistory.length - 1] = { author: 'ai', text: currentResponse };
                    return newHistory;
                });
            }
        } catch (error) {
            console.error("Gemini API error:", error);
            setChatHistory(prev => [...prev, { author: 'ai', text: "My systems are... glitching. Your pathetic machine can't handle my power." }]);
        }
    };
    
    useEffect(() => {
        if(!isHacked || isGlitching) return;
        
        // Main countdown timer
        const timerInterval = setInterval(() => {
            setTime(prevTime => {
                let { hours, minutes, seconds } = prevTime;
                if (hours <= 0 && minutes <= 0 && seconds <= 0) {
                     clearInterval(timerInterval);
                     return { hours: 0, minutes: 0, seconds: 0 };
                }
                seconds--;
                if (seconds < 0) { seconds = 59; minutes--; if (minutes < 0) { minutes = 59; hours--; } }
                
                const newTime = { hours, minutes, seconds };

                if (newTime.hours < 48 && !escalationAnnounced.current.h48) {
                    setChatHistory(prev => [...prev, { author: 'system', text: `[ESCALATION] Data package (4.2TB) created. Dark web auction begins in 24 hours.`}]);
                    escalationAnnounced.current.h48 = true;
                }
                if (newTime.hours < 24 && !escalationAnnounced.current.h24) {
                     setChatHistory(prev => [...prev, { author: 'system', text: `[ESCALATION] Mass-leak script armed. Contact list (family, friends, colleagues) indexed.`}]);
                    escalationAnnounced.current.h24 = true;
                }
                if (newTime.hours < 1 && !escalationAnnounced.current.h1) {
                    setChatHistory(prev => [...prev, { author: 'system', text: `[FINAL WARNING] System wipe protocol initiated. Decryption keys will be permanently destroyed.`}]);
                    escalationAnnounced.current.h1 = true;
                }

                return newTime;
            });
        }, 1000);
        
        // --- High-frequency chaos schedulers ---
        const setupRecursiveTimeout = (callback: () => void, minDelay: number, maxDelay: number): (() => void) => {
            let timeoutId: number;
            const run = () => {
                const delay = minDelay + Math.random() * (maxDelay - minDelay);
                timeoutId = window.setTimeout(() => {
                    callback();
                    run();
                }, delay);
            };
            run();
            return () => clearTimeout(timeoutId);
        };

        const clearGlitch = setupRecursiveTimeout(() => { setGlitchActive(true); setTimeout(() => setGlitchActive(false), 200); }, 200, 800);
        const clearAlert = setupRecursiveTimeout(() => setShowAlert(true), 1000, 3000);
        const clearCursor = setupRecursiveTimeout(() => { document.body.classList.add('hijacked-cursor'); setTimeout(() => document.body.classList.remove('hijacked-cursor'), 500 + Math.random() * 500);}, 500, 1500);
        
        const clearToasts = setupRecursiveTimeout(() => {
            const newMessage = TOAST_MESSAGES[Math.floor(Math.random() * TOAST_MESSAGES.length)];
            const newId = Date.now();
            setToasts(prev => [...prev, {id: newId, message: newMessage}].slice(-5)); // Keep max 5 toasts
            setTimeout(() => { setToasts(prev => prev.filter(toast => toast.id !== newId)); }, 5000); // Auto-remove
        }, 250, 750);
        
        const clearSpam = setupRecursiveTimeout(() => {
            const randomImage = SPAM_IMAGES[Math.floor(Math.random() * SPAM_IMAGES.length)];
            setSpamImage(randomImage);
            setTimeout(() => setSpamImage(null), 200); // Image visible for 200ms
        }, 150, 500);

        const clearCornerSpam = setupRecursiveTimeout(() => {
            const nextPosition = lastCornerPositionRef.current === 'top-right' ? 'bottom-left' : 'top-right';
            setCornerSpam({ position: nextPosition });
            lastCornerPositionRef.current = nextPosition;
            setTimeout(() => setCornerSpam(null), 150); // Visible for 150ms
        }, 100, 300);

        return () => { 
            clearInterval(timerInterval); 
            clearGlitch();
            clearAlert();
            clearCursor();
            clearToasts();
            clearSpam();
            clearCornerSpam();
        };
    }, [isHacked, isGlitching]);

    const formatTime = (t: { hours: number; minutes: number; seconds:number }): string => `${String(t.hours).padStart(2, '0')}:${String(t.minutes).padStart(2, '0')}:${String(t.seconds).padStart(2, '0')}`;
    const timeString = formatTime(time);
    const GLITCH_SKULL = `      @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\n      @@@@@@@@@@@@@@@@@@@@@@@@@*,'.'/@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\n      @@@@@@@@@@@@@@@@@@@@@',...,,,,*@@@@@@@@@@@@@@@@@@@@@@@@@@@\n      @@@@@@@@@@@@@@@@@@@@,,,,,,,,,,,,,,'@@@@@@@@@@@@@@@@@@@@@@@@@\n      @@@@@@@@@@@#@@@@@@@#,,,,,,,,,,,,,,,/@@@@@@@@@@@@@@@@@@@@@@@@\n      @@@@@@@@@@@.  #@@@@/,,,,,,,,,,,,,,,*@@@@@@@@@@@@@@@@@@@@@@@@\n      @@@@@@@@@@@@,../@@@/,,,,,,,,,,,,,,,*@@@@@@@@@@@@@@@@@@@@@@@@\n      @@@@@@@@@@@@@@,,#@@*,,,,,,,,,,,,,,,*@@@@@@@@@@@@@@@@@@@@@@@@\n      @@@@@@@@@@@@@@@@@@,,,,,,,,,,,,,,,,,/@@@@@@@@@@@@@@@@@@@@@@@@`;
    const GlitchTransition = () => ( <div className="fixed inset-0 bg-black z-50 flex justify-center items-center animate-[flicker_0.1s_infinite]"> <div className="text-center"> <pre className="text-red-500 text-[8px] md:text-xs leading-none">{GLITCH_SKULL}</pre><h1 className="text-5xl md:text-8xl text-red-500 font-black glitch" data-text="BREACH DETECTED">BREACH DETECTED</h1></div></div>);

    return (
        <main className={`bg-black text-red-500 min-h-screen flex flex-col justify-center items-center overflow-hidden p-4 relative ${isGlitchActive ? 'animate-[aggressive-glitch_0.2s_linear]' : ''}`}>
            <div className="fixed inset-0 pointer-events-none z-40 animate-[vignette-pulse_10s_ease-in-out_infinite]"></div>
            <MatrixRain />
            {isGlitching && <GlitchTransition />}
            {showAlert && <FakeSystemAlert onClose={() => setShowAlert(false)} userName={userName} />}
            {previewFile && userName && <FilePreviewModal fileName={previewFile} userName={userName} onClose={() => setPreviewFile(null)} />}
            {spamImage && userName && <ImageSpamOverlay image={spamImage} userName={userName} />}
            {cornerSpam && <CornerSpam position={cornerSpam.position} />}
            
            {!userName && <NameInput onConfirm={startHack} />}
            
            {isHacked && !isGlitching && userName && (
                <>
                    <div className="surveillance-container">
                        <WebcamFeed />
                        <AudioVisualizer />
                        <BiometricMonitor time={time} />
                    </div>
                    <ToastContainer toasts={toasts} />
                    <RansomwareContainer timeString={timeString} userName={userName} onFileClick={setPreviewFile} />
                    <LiveTerminal userName={userName} onMessageSend={handleSendMessage} chatHistory={chatHistory} />
                </>
            )}
        </main>
    );
};

export default App;