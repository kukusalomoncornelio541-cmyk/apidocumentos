
export interface FileSystemItem {
  name: string;
  language: string;
  content: string;
  icon: string;
}

export type PipelineStepStatus = 'idle' | 'running' | 'success' | 'error';

export interface PipelineStep {
  id: string;
  name: string;
  status: PipelineStepStatus;
  logs: string[];
}

// Added missing GroundingChunk interface for search and maps results
export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
  };
}

// Added missing SearchResult interface for grounded AI responses
export interface SearchResult {
  text: string;
  sources: GroundingChunk[];
}
