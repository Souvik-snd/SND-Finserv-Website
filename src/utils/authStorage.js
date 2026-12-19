
const AUTH_KEY = "sndfinserv_user";

export const authStorage = {
  getUser() {
    try {
      const user = localStorage.getItem(AUTH_KEY);
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  },

  setUser(user) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  },

  clearUser() {
    localStorage.removeItem(AUTH_KEY);
  },

  isAuthenticated() {
    return Boolean(this.getUser());
  },
};
