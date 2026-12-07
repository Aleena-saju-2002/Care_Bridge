import path from 'path';
import { Response } from 'express';
import { HttpStatus } from '../constants/enums';
import { errorResponse } from './response';

// Sends one private uploaded file. path.basename stops "../" tricks in a stored name.
export function sendPrivateFile(res: Response, folder: string, fileName: string, notFoundMessage: string): void {
  res.setHeader('Cache-Control', 'private, no-store');
  res.sendFile(path.join(folder, path.basename(fileName)), (error) => {
    if (error && !res.headersSent) res.status(HttpStatus.NOT_FOUND).json(errorResponse(notFoundMessage));
  });
}