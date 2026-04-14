// frontend/src/config/api.js
// Central config — import this everywhere instead of hardcoding localhost

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export default API_BASE_URL;
