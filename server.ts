import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = parseInt(process.env.PORT || '3000', 10);
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '2mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Endpoint for AI Tutor grading
app.post('/api/grade-answer', async (req: Request, res: Response) => {
  const {
    questionId,
    questionTitle,
    questionText,
    marks,
    rubric,
    studentAnswer,
    expectedSolution,
  } = req.body;

  if (!studentAnswer || typeof studentAnswer !== 'string' || studentAnswer.trim().length === 0) {
    return res.status(400).json({
      error: 'Please enter your solution or assembly code before requesting AI grading.',
    });
  }

  const maxScore = Number(marks) || 5;

  // If Gemini API key is available, run comprehensive AI evaluation
  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = `You are an expert Professor of Electrical & Computer Engineering grading an undergraduate exam for "ECE 481: Microprocessor Interfacing & Applications" (Moi University syllabus: Z80 CPU, 74LS138 decoding, Z80 PIO, 8255 PPI, interrupts, memory mapping, debouncing).

Question [${questionId || 'N/A'}]: ${questionTitle || ''}
Total Marks: ${maxScore}

Question Text:
${questionText}

Official Model Solution & Marking Scheme:
${expectedSolution || 'Standard Z80 engineering criteria'}

Rubric Guidelines:
${rubric || 'Accuracy of assembly instructions, T-states, address calculations, register usage, hardware pin logic.'}

Student's Submitted Answer / Code:
"""
${studentAnswer}
"""

Evaluate the student's answer fairly and rigorously. Provide your grading response in valid JSON matching this schema:
{
  "score": <number between 0 and ${maxScore}, rounded to 0.5>,
  "status": "<'Full Marks' | 'Partial Credit' | 'Needs Revision'>",
  "summary": "<1-2 concise sentences summarizing the evaluation>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "missingPoints": ["<specific missed criterion or mistake 1>", "<mistake 2>"],
  "modelGuidance": "<helpful advice on how to achieve full marks in university exams>"
}
Ensure the output is raw JSON without markdown backticks.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const rawText = response.text || '';
      try {
        const cleaned = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        return res.json({
          score: Math.min(maxScore, Math.max(0, Number(parsed.score) || 0)),
          maxMarks: maxScore,
          status: parsed.status || (parsed.score >= maxScore * 0.8 ? 'Full Marks' : 'Partial Credit'),
          summary: parsed.summary || 'Answer evaluated against rubric.',
          strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
          missingPoints: Array.isArray(parsed.missingPoints) ? parsed.missingPoints : [],
          modelGuidance: parsed.modelGuidance || '',
          source: 'gemini-ai',
        });
      } catch (err) {
        console.warn('JSON parse error from Gemini output, falling back to clean text:', err);
      }
    } catch (err: unknown) {
      console.error('Error invoking Gemini API for grading:', err);
      // Fall through to deterministic rubric grading
    }
  }

  // Deterministic rule-based grading fallback (guarantees robust student experience)
  const normalized = studentAnswer.toLowerCase();
  let score = 0;
  const strengths: string[] = [];
  const missingPoints: string[] = [];

  // Keywords check depending on question
  if (normalized.includes('ld') || normalized.includes('push') || normalized.includes('pop') || normalized.includes('in ') || normalized.includes('out ')) {
    strengths.push('Employed valid Z80 assembly mnemonics and register syntax.');
    score += maxScore * 0.35;
  }
  if (normalized.includes('hl') || normalized.includes('sp') || normalized.includes('bc') || normalized.includes('4000h') || normalized.includes('219ah')) {
    strengths.push('Identified relevant registers and targeted memory addresses.');
    score += maxScore * 0.25;
  }
  if (normalized.includes('delay') || normalized.includes('loop') || normalized.includes('dec') || normalized.includes('djnz') || normalized.includes('jp nz')) {
    strengths.push('Implemented loop control or timing delay logic.');
    score += maxScore * 0.2;
  }
  if (normalized.includes('decoder') || normalized.includes('74ls138') || normalized.includes('enable') || normalized.includes('chip enable') || normalized.includes('g1') || normalized.includes('g2')) {
    strengths.push('Understood address decoding and active-low chip select signals.');
    score += maxScore * 0.25;
  }
  if (normalized.includes('nand') || normalized.includes('debounce') || normalized.includes('latch') || normalized.includes('sr')) {
    strengths.push('Addressed switch mechanical chatter and cross-coupled bistable action.');
    score += maxScore * 0.25;
  }

  // Refine score bounds
  score = Math.min(maxScore, Math.max(1, Math.round(score * 2) / 2));
  if (score < maxScore) {
    missingPoints.push('Ensure complete calculation of clock cycles (T-states) or exact pin signal mapping.');
    missingPoints.push('Verify proper stack preservation and register restoration before return.');
  }

  return res.json({
    score,
    maxMarks: maxScore,
    status: score >= maxScore * 0.85 ? 'Full Marks' : score >= maxScore * 0.5 ? 'Partial Credit' : 'Needs Revision',
    summary: `Your answer achieved ${score}/${maxScore} marks based on standard university grading criteria.`,
    strengths: strengths.length > 0 ? strengths : ['Attempted response with relevant technical context.'],
    missingPoints: missingPoints.length > 0 ? missingPoints : ['Verify formatting matches Moi University exam marking criteria.'],
    modelGuidance: 'Review the step-by-step model solution and test your routine directly in the interactive Virtual Lab.',
    source: 'rubric-engine',
  });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`ECE 481 Platform running on port ${port} (${isProduction ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
