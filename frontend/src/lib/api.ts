import axios, { AxiosError } from 'axios';
import type {
  RegisterRequest,
  LoginRequest,
  TokenResponse,
  User,
  Agent,
  AgentType,
  DeployAgentRequest,
  DeployAgentResponse,
  Trade,
  AgentsListResponse,
  AgentTypesListResponse,
  TradesListResponse,
} from './types';

const api = axios.create({
  baseURL: '/api/v1',
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Auth
export async function register(data: RegisterRequest): Promise<TokenResponse> {
  const res = await api.post<TokenResponse>('/users/register', data);
  return res.data;
}

export async function login(data: LoginRequest): Promise<TokenResponse> {
  const res = await api.post<TokenResponse>('/users/login', data);
  return res.data;
}

export async function getMe(): Promise<User> {
  const res = await api.get<User>('/users/me');
  return res.data;
}

// Agents
export async function getMyAgents(): Promise<Agent[]> {
  const res = await api.get<AgentsListResponse>('/agents/');
  return res.data.agents;
}

export async function getAgentTypes(): Promise<AgentType[]> {
  const res = await api.get<AgentTypesListResponse>('/agents/types');
  return res.data.agent_types;
}

export async function deployAgent(data: DeployAgentRequest): Promise<DeployAgentResponse> {
  const res = await api.post<DeployAgentResponse>('/agents/deploy', data);
  return res.data;
}

export async function stopAgent(agentId: string): Promise<{ status: string; agent_id: string }> {
  const res = await api.post<{ status: string; agent_id: string }>(`/agents/${agentId}/stop`);
  return res.data;
}

export async function getAgentStatus(agentId: string): Promise<Agent> {
  const res = await api.get<Agent>(`/agents/${agentId}/status`);
  return res.data;
}

// Trades
export async function getTrades(params?: {
  agent_id?: string;
  status?: string;
  limit?: number;
}): Promise<{ trades: Trade[]; total: number }> {
  const res = await api.get<TradesListResponse>('/trades/', { params });
  return res.data;
}

// Error helper
export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError && error.response?.data) {
    const detail = error.response.data.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      return detail.map((d: { msg?: string }) => d.msg || String(d)).join(', ');
    }
  }
  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred';
}

export default api;
