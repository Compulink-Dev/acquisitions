export const cookies = {
  getOptions: () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // Fixed: Node_ENV to NODE_ENV
    sameSite: 'strict', // Fixed: samSite to sameSite
    maxAge: 24 * 60 * 60 * 1000, // 1 day (fixed from 15 minutes to match your token expiry)
  }),

  set: (res, name, value, options = {}) => {
    res.cookie(name, value, { ...cookies.getOptions(), ...options }); // Fixed: res.cookies to res.cookie, removed () from options
  },

  clear: (res, name, options = {}) => {
    res.clearCookie(name, { ...cookies.getOptions(), ...options }); // Fixed: res.clearCookies to res.clearCookie, removed () from options
  },

  get: (req, name) => {
    return req.cookies?.[name]; // Added optional chaining for safety
  },
};
