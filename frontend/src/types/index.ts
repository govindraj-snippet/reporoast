// RepoRoast Frontend Types

export type AnalysisStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

// Directory structure types
export interface FileNode {
  name: string;
  type: 'file' | 'directory';
  path: string;
  children?: FileNode[];
  extension?: string;
  size?: number;
}

// Architecture diagram types
export interface DiagramComponent {
  name: string;
  type: string;
  files: string[];
}

export interface DiagramConnection {
  from: string;
  to: string;
  type: string;
}

export interface DiagramData {
  components: DiagramComponent[];
  connections: DiagramConnection[];
}

export interface AnalysisResponse {
  requestId: string;
  repoUrl: string;
  status: AnalysisStatus;
  message: string;
  diagram?: DiagramData;
  directoryTree?: FileNode[]; // New field for full directory structure
  roast?: string;
  tips?: string[];
  completedAt?: string;
  error?: string;
}

export interface RepoRequest {
  repoUrl: string;
}
