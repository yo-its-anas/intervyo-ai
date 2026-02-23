# IntervyoAI - AI-Powered Real-Time Interview Intelligence

A production-grade AI SaaS platform that analyzes interview responses in real-time, providing instant feedback on speaking patterns, STAR structure, and confidence levels.

## Features

- **Real-Time Transcription**: Live speech-to-text with 3-second chunk processing
- **Voice Analysis**: Transcription with OpenAI Whisper (local, no API needed)
- **Filler Word Detection**: Identifies "um", "uh", "like", etc.
- **Speaking Metrics**: Words per minute, pause analysis
- **STAR Structure Evaluation**: Semantic pattern detection for Situation, Task, Action, Result
- **Confidence Scoring**: Clarity, persuasiveness, specificity analysis
- **Comprehensive Reports**: Hire readiness, strengths, improvement plan
- **100+ Role Support**: Primary roles + custom roles with AI-generated questions

## Tech Stack

### Frontend
- Next.js 15+ (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion
- shadcn/ui components

### Backend
- FastAPI (Python 3.11)
- OpenAI Whisper (local speech-to-text)
- Rule-based STAR analysis (no external API required)
- ffmpeg for audio processing

## Project Structure

```
intervyo_ai/
├── frontend/
│   ├── app/
│   │   ├── page.tsx              # Landing page
│   │   ├── interview/page.tsx    # Interview flow
│   │   └── report/page.tsx       # Results dashboard
│   ├── components/
│   │   ├── ui/                   # Base UI components
│   │   ├── audio-recorder.tsx    # MediaRecorder component
│   │   ├── star-breakdown.tsx    # STAR analysis display
│   │   ├── confidence-meter.tsx  # Confidence visualization
│   │   └── ...
│   └── lib/
│       ├── api.ts               # API client
│       ├── types.ts             # TypeScript types
│       └── roles.ts             # 100+ common job roles
│
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app
│   │   ├── routes/              # API endpoints
│   │   ├── services/            # Business logic
│   │   │   ├── transcription_service.py  # Whisper transcription
│   │   │   ├── star_analysis.py          # STAR detection
│   │   │   ├── speech_metrics.py         # WPM, pauses
│   │   │   └── filler_analysis.py        # Filler word detection
│   │   ├── models/              # Pydantic schemas
│   │   └── core/                # Configuration
│   ├── Dockerfile               # HuggingFace Spaces ready
│   └── requirements.txt
│
├── DEPLOYMENT.md                # Deployment instructions
└── README.md
```

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- ffmpeg (required for audio processing)

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local with your API URL
npm run dev
```

### Backend Setup

```bash
# Install ffmpeg (required for audio processing)
# Ubuntu/Debian
sudo apt install ffmpeg

# macOS
brew install ffmpeg

# Windows: Download from https://ffmpeg.org/download.html

# Setup Python environment
cd backend
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows
pip install -r requirements.txt

# Run the server
uvicorn app.main:app --reload --port 8000
```

### Environment Variables

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

#### Backend (.env)
```env
DEBUG=true
CORS_ORIGINS=http://localhost:3000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/generate-questions` | Generate role-specific questions |
| POST | `/api/transcribe` | Transcribe audio to text |
| POST | `/api/analyze` | Analyze transcription for STAR, fillers, confidence |
| POST | `/api/report` | Generate final comprehensive report |
| GET | `/api/health` | Health check |

## STAR Analysis

The system uses semantic pattern detection to identify STAR components:

- **Situation**: Detects context-setting phrases ("once our system...", "when I was working...")
- **Task**: Identifies responsibility phrases ("I was responsible for...", "I needed to...")
- **Action**: Recognizes action verbs ("I implemented...", "I fixed...", "I built...")
- **Result**: Finds outcome phrases ("as a result...", "improved by...", "successfully...")

Each component scores 0-25 points for a total of 0-100.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions on deploying to:
- **Backend**: HuggingFace Spaces (Docker)
- **Frontend**: Vercel

## Interview Roles Supported

### Primary Roles (Predefined Questions)
- **SDE** - Software Development Engineer
- **PM** - Product Manager
- **Marketing** - Marketing roles
- **DevOps** - DevOps Engineer

### Custom Roles (100+ Available)
Search and select from 100+ common job roles across categories:
- Engineering (Frontend, Backend, Mobile, ML, Security, etc.)
- Product & Design (UX, UI, Product Designer, etc.)
- Data & Analytics (Data Scientist, Analyst, etc.)
- Sales & Marketing (Account Executive, Growth, etc.)
- Operations & HR (Program Manager, Recruiter, etc.)

## Troubleshooting

### Common Issues

**422 Error on /api/analyze**
- Ensure frontend sends `transcript` (not `transcription`)
- Check that duration is a number, not null

**ffmpeg errors with webm files**
- Backend automatically converts webm to wav
- Ensure ffmpeg is installed: `ffmpeg -version`

**STAR score is 0 when it should be higher**
- The semantic detection looks for specific patterns
- Speak in clear STAR format for best results

**Audio recording fails**
- Check browser microphone permissions
- Ensure HTTPS or localhost (MediaRecorder requires secure context)

## License

MIT License
