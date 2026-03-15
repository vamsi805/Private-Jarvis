import { Request, Response } from 'express';

export function healthHandler(req: Request, res: Response): void {
  res.json({ status: 'ok', timestamp: Date.now() });
}
