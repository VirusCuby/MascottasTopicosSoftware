export class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  private getHeaders() {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Try to get token from localStorage if not set in memory
    const token = this.token || (typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null);
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    } else if (typeof window !== 'undefined') {
      console.warn('No auth token found in localStorage or memory for API request');
    }

    return headers;
  }

  private async request(endpoint: string, method = 'GET', body?: unknown) {
    // URL relativa a propósito: el frontend y la API viven en el mismo dominio,
    // y una URL absoluta basada en NEXT_PUBLIC_APP_URL puede no coincidir con el
    // dominio real (ej. una URL de preview/deployment distinta a la configurada),
    // causando que el navegador bloquee la petición como cross-origin.
    const url = `/api${endpoint}`;
    const options: RequestInit = {
      method,
      headers: this.getHeaders(),
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, options);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `API request failed: ${response.status}`);
      }

      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`API Error [${method} ${endpoint}]:`, errorMessage);
      throw error;
    }
  }

  // Auth endpoints
  async register(email: string, password: string, name: string) {
    const data = await this.request('/auth/register', 'POST', {
      email,
      password,
      name,
    });
    if (data.token) {
      this.setToken(data.token);
    }
    return data;
  }

  async login(email: string, password: string) {
    const data = await this.request('/auth/login', 'POST', {
      email,
      password,
    });
    if (data.token) {
      this.setToken(data.token);
    }
    return data;
  }

  async getCurrentUser() {
    return this.request('/auth/me', 'GET');
  }

  // Pets endpoints
  async getPets(
    skip = 0,
    take = 10,
    status?: string,
    type?: string
  ) {
    let endpoint = `/pets?skip=${skip}&take=${take}`;
    if (status) endpoint += `&status=${status}`;
    if (type) endpoint += `&type=${type}`;
    return this.request(endpoint, 'GET');
  }

  async getMyPets() {
    return this.request('/my-pets', 'GET');
  }

  async getPet(id: number) {
    return this.request(`/pets/${id}`, 'GET');
  }

  async createPet(data: {
    type: string;
    gender: string;
    size: string;
    primaryColor: string;
    description?: string;
    status: string;
    location?: {
      district: string;
      address?: string;
      latitude?: number;
      longitude?: number;
    };
    images?: string[];
  }) {
    return this.request('/pets', 'POST', data);
  }

  async updatePet(
    id: number,
    data: Partial<{
      type: string;
      gender: string;
      size: string;
      primaryColor: string;
      description: string;
      status: string;
      location: {
        district: string;
        address?: string;
        latitude?: number;
        longitude?: number;
      };
    }>
  ) {
    return this.request(`/pets/${id}`, 'PUT', data);
  }

  async deletePet(id: number) {
    return this.request(`/pets/${id}`, 'DELETE');
  }

  // Messages
  async getMessages(conversationWith: number) {
    return this.request(`/messages?conversationWith=${conversationWith}`, 'GET');
  }

  async sendMessage(receiverId: number, text: string, petId?: number) {
    return this.request('/messages', 'POST', {
      receiverId,
      text,
      petId,
    });
  }

  async getConversations() {
    return this.request('/conversations', 'GET');
  }

  // Favorites
  async getFavorites() {
    try {
      const data = await this.request('/favorites', 'GET');
      return { data: Array.isArray(data) ? data : null, error: null };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch favorites';
      return { data: null, error: errorMessage };
    }
  }

  async addFavorite(petId: number) {
    return this.request('/favorites', 'POST', { petId });
  }

  async removeFavorite(petId: number) {
    return this.request(`/favorites/${petId}`, 'DELETE');
  }

  // Notifications
  async getNotifications(unreadOnly = false) {
    try {
      const data = await this.request(
        `/notifications${unreadOnly ? '?unreadOnly=true' : ''}`,
        'GET'
      );
      return { data: Array.isArray(data) ? data : null, error: null };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch notifications';
      return { data: null, error: errorMessage };
    }
  }

  async markNotificationAsRead(notificationId: number) {
    return this.request(
      `/notifications/${notificationId}/read`,
      'PUT'
    );
  }

  async markAllNotificationsAsRead() {
    return this.request('/notifications/read-all', 'POST');
  }

  // User Profile
  async getProfile() {
    try {
      const data = await this.request('/users/profile', 'GET');
      return { data, error: null };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch profile';
      return { data: null, error: errorMessage };
    }
  }

  async updateProfile(data: {
    name?: string;
    phone?: string;
    avatar?: string;
    bio?: string;
  }) {
    try {
      const response = await this.request('/users/profile', 'PUT', data);
      return { data: response, error: null };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update profile';
      return { data: null, error: errorMessage };
    }
  }
}

export const apiClient = new ApiClient();
