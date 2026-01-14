
export interface DrawingSegment {
  id: string;
  type: 'dimension' | 'callout' | 'text' | 'graphic' | 'label_line' | 'callout_line' | 'frame';
  content: string;
  bbox: [number, number, number, number]; // [x, y, w, h] in percentages
}

export interface ProcessingResult {
  segments: DrawingSegment[];
  vectorSvg: string;
  summary: string;
  pageFormat?: string;
}

export enum ProcessStatus {
  IDLE = 'IDLE',
  LOADING_PDF = 'LOADING_PDF',
  SEGMENTING = 'SEGMENTING', 
  EXTRACTING_TEXT = 'EXTRACTING_TEXT',
  VECTORIZING = 'VECTORIZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
