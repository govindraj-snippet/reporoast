// RepoRoast API Service
import type { AnalysisResponse } from '../types';

const API_BASE = 'http://localhost:8080/api';

export async function submitAnalysis(repoUrl: string): Promise<AnalysisResponse> {
  const response = await fetch(`${API_BASE}/repo/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repoUrl })
  });
  if (!response.ok) throw new Error('Failed to submit analysis');
  return response.json();
}

export async function pollStatus(requestId: string): Promise<AnalysisResponse> {
  const response = await fetch(`${API_BASE}/repo/status/${requestId}`);
  if (!response.ok) throw new Error('Failed to get status');
  return response.json();
}
