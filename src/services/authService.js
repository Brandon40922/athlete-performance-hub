async function request(endpoint, options = {}) {
    let response;
  
    try {
      response = await fetch(`/api/auth${endpoint}`, {
        ...options,
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });
    } catch {
      throw new Error(
        'Unable to connect to the server. Please try again.'
      );
    }
  
    let data;
  
    try {
      data = await response.json();
    } catch {
      const error = new Error(
        'The server returned an unexpected response.'
      );
  
      error.status = response.status;
  
      throw error;
    }
  
    if (!response.ok) {
      const error = new Error(
        data.message || 'Something went wrong.'
      );
  
      error.status = response.status;
  
      throw error;
    }
  
    return data;
  }
  
  export function registerUser(userData) {
    return request('/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }
  
  export function loginUser(credentials) {
    return request('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }
  
  export function getCurrentUser() {
    return request('/me');
  }
  
  export function logoutUser() {
    return request('/logout', {
      method: 'POST',
    });
  }