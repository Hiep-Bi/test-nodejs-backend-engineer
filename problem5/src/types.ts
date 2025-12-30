export interface Resource {
  id?: number;
  name: string;
  description?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ResourceFilters {
  status?: string;
  name?: string;
  limit?: number;
  offset?: number;
}

