/* Requirements Buddy — API settings
 *
 * For a public site, do NOT put a real API key here.
 * On Netlify (Git or CLI deploy), set the XAI_API_KEY environment
 * variable and leave API_KEY empty. The browser will call PROXY_URL.
 * GitHub Pages and Netlify Drop have no proxy, so the site uses
 * the built-in offline demo engine.
 */
window.REQBUDDY_CONFIG = {
  API_BASE: "https://api.x.ai/v1",
  MODEL: "grok-3-mini",
  API_KEY: "",
  PROXY_URL: "/.netlify/functions/chat"
};
