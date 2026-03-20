/**
 * Hint Routes
 * Defines the API routes for hint generation
 */

import express from 'express';
import { getHint } from '../controllers/hintController.js';

const router = express.Router();

/**
 * POST /hint
 * Generate a hint for a LeetCode problem
 *
 * Request body:
 * {
 *   title: string,
 *   description: string,
 *   code: string,
 *   hintLevel: number (1-3),
 *   difficulty?: string,
 *   language?: string
 * }
 *
 * Response:
 * {
 *   hint: string
 * }
 */
router.post('/hint', getHint);

export default router;
