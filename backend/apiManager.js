const https = require("https");
const http = require("http");

class ApiManager {
  constructor(baseUrl, options = {}) {
    const url = new URL(baseUrl);
    this.baseUrl = baseUrl;
    this.protocol = url.protocol === "https:" ? https : http;
    this.host = url.hostname;
    this.port = url.port || (url.protocol === "https:" ? 443 : 80);
    this.basePath = url.pathname.replace(/\/$/, "");
    this.defaultHeaders = {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...options.headers,
    };
    this.timeout = options.timeout ?? 10000;
  }

  request(method, path, { body, headers, query } = {}) {
    return new Promise((resolve, reject) => {
      let fullPath = this.basePath + path;
      if (query) {
        const params = new URLSearchParams(
          Object.entries(query).filter(([, v]) => v != null)
        );
        if (params.size) fullPath += "?" + params.toString();
      }

      const payload = body != null ? JSON.stringify(body) : null;

      const options = {
        hostname: this.host,
        port: this.port,
        path: fullPath,
        method: method.toUpperCase(),
        headers: {
          ...this.defaultHeaders,
          ...headers,
          ...(payload ? { "Content-Length": Buffer.byteLength(payload) } : {}),
        },
      };

      const req = this.protocol.request(options, (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const raw = Buffer.concat(chunks).toString();
          let data;
          try {
            data = JSON.parse(raw);
          } catch {
            data = raw;
          }
          if (res.statusCode >= 400) {
            const err = new Error(`HTTP ${res.statusCode}`);
            err.status = res.statusCode;
            err.data = data;
            return reject(err);
          }
          resolve({ status: res.statusCode, headers: res.headers, data });
        });
      });

      req.setTimeout(this.timeout, () => {
        req.destroy(new Error(`Request timed out after ${this.timeout}ms`));
      });

      req.on("error", reject);

      if (payload) req.write(payload);
      req.end();
    });
  }

  get(path, options) {
    return this.request("GET", path, options);
  }

  post(path, body, options) {
    return this.request("POST", path, { ...options, body });
  }

  put(path, body, options) {
    return this.request("PUT", path, { ...options, body });
  }

  patch(path, body, options) {
    return this.request("PATCH", path, { ...options, body });
  }

  delete(path, options) {
    return this.request("DELETE", path, options);
  }

  setHeader(key, value) {
    this.defaultHeaders[key] = value;
  }
}

module.exports = ApiManager;
