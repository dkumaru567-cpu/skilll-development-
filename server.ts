import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  getAreaLabel,
  normalizeGeminiPlan,
  validateCleanupForm,
} from './src/utils/cleanupLogic';
import type { CleanupFormInput } from './src/types/cleanup';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const PLAN_JSON_SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    checklist: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          category: {
            type: 'string',
            enum: ['Preparation', 'On-Site Setup', 'Sorting & Disposal', 'Wrap-Up'],
          },
        },
        required: ['id', 'title', 'category'],
      },
    },
    safetyGear: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          item: { type: 'string' },
          perVolunteer: { type: 'number' },
          totalQuantity: { type: 'integer' },
          unit: { type: 'string' },
          notes: { type: 'string' },
        },
        required: ['id', 'item', 'perVolunteer', 'totalQuantity', 'unit', 'notes'],
      },
    },
    routePlan: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          zoneName: { type: 'string' },
          timeWindow: { type: 'string' },
          assignedVolunteers: { type: 'integer' },
          focusTask: { type: 'string' },
          landmarkHint: { type: 'string' },
        },
        required: [
          'id',
          'zoneName',
          'timeWindow',
          'assignedVolunteers',
          'focusTask',
          'landmarkHint',
        ],
      },
    },
    teamRoles: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          roleTitle: { type: 'string' },
          initials: { type: 'string' },
          headcount: { type: 'integer' },
          responsibilities: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: ['id', 'roleTitle', 'initials', 'headcount', 'responsibilities'],
      },
    },
    safetyBriefing: {
      type: 'object',
      properties: {
        hazards: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              hazardTitle: { type: 'string' },
              severity: { type: 'string', enum: ['High', 'Moderate'] },
              mitigation: { type: 'string' },
            },
            required: ['id', 'hazardTitle', 'severity', 'mitigation'],
          },
        },
        briefingScript: { type: 'string' },
      },
      required: ['hazards', 'briefingScript'],
    },
  },
  required: ['summary', 'checklist', 'safetyGear', 'routePlan', 'teamRoles', 'safetyBriefing'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/generate-plan', async (req, res) => {
    const body = req.body as Partial<CleanupFormInput>;
    const formInput: CleanupFormInput = {
      driveName: String(body.driveName ?? '').trim(),
      date: String(body.date ?? '').trim(),
      time: String(body.time ?? '').trim(),
      durationHours: Number(body.durationHours ?? 0),
      location: String(body.location ?? '').trim(),
      areaType: (body.areaType as CleanupFormInput['areaType']) || 'park',
      volunteers: Number(body.volunteers ?? 0),
    };

    const validation = validateCleanupForm(formInput);
    if (!validation.isValid) {
      res.status(400).json({
        error: 'Please fix the highlighted drive details before generating a plan.',
        fieldErrors: validation.errors,
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets, or load the Sample Drive preset to preview the dashboard.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          timeout: 18000,
          headers: { 'User-Agent': 'aistudio-build' },
        },
      });

      const areaLabel = getAreaLabel(formInput.areaType);
      const prompt = [
        `Generate a practical, well-structured community clean-up operations plan for the following event:`,
        `- Drive Name: ${formInput.driveName}`,
        `- Date: ${formInput.date}`,
        `- Start Time: ${formInput.time}`,
        `- Duration: ${formInput.durationHours} hours`,
        `- Location / Meeting Point: ${formInput.location}`,
        `- Environment / Area Type: ${areaLabel} (${formInput.areaType})`,
        `- Total Volunteers: ${formInput.volunteers}`,
        '',
        'Requirements:',
        '1. Provide 6 to 8 concise checklist items distributed across Preparation, On-Site Setup, Sorting & Disposal, and Wrap-Up.',
        '2. Provide 5 to 6 safety gear items with realistic perVolunteer ratio (use 0 for shared station items like first-aid kits or sharps buckets) and accurate totalQuantity.',
        '3. Provide 3 to 4 sequential route zones covering the entire duration with realistic timeWindows, volunteer counts that make sense for the team size, specific focusTasks tailored to the area type, and helpful landmarkHints.',
        '4. Provide 4 distinct team roles whose headcounts add up to the total volunteers.',
        '5. Provide 3 site-specific hazard warnings tailored to the area type (e.g., shoreline/water hazards for lake, traffic for roadside, stall clutter for market) and a warm, actionable 75-110 word opening safety briefing script.',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt,
        system_instruction:
          'You are an experienced municipal sustainability and community volunteer operations planner. Output accurate, concise, practical JSON matching the requested schema.',
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: PLAN_JSON_SCHEMA,
        },
      });

      const rawText = interaction?.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'The AI planner returned an empty response. Please try again.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      const plan = normalizeGeminiPlan(parsed, formInput.volunteers);
      res.json({ plan });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const rawMsg = errorObj?.message || 'Unable to generate cleanup plan right now.';
      const status =
        typeof errorObj?.status === 'number'
          ? errorObj.status
          : rawMsg.includes('503')
            ? 503
            : 500;

      if (status === 401 || status === 403) {
        res.status(status).json({
          error:
            'Gemini API authentication failed. Please check your GEMINI_API_KEY in Settings > Secrets.',
          code: 'AUTH_ERROR',
        });
        return;
      }

      if (status === 429 || status === 503) {
        res.status(status).json({
          error:
            'The AI planner is temporarily busy. Please wait a moment and try again, or preview the Sample Drive.',
          code: status === 429 ? 'RATE_LIMIT' : 'SERVICE_BUSY',
        });
        return;
      }

      res.status(500).json({
        error: `Could not generate cleanup plan: ${rawMsg}`,
        code: 'GENERATION_FAILED',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CleanSweep server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
