import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const ONEMAP_ROUTE_URL = 'https://www.onemap.gov.sg/api/public/routingsvc/route';
const ONEMAP_TOKEN_URL = 'https://www.onemap.gov.sg/api/auth/post/getToken';
const TOKEN_EXPIRY_BUFFER_MS = 60_000;

let cachedToken = '';
let cachedTokenExpiryMs = 0;
let pendingTokenRefresh = null;

const parseEnvFile = () => {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!existsSync(envPath)) {
    return {};
  }

  return readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .reduce((entries, line) => {
      const match = line.match(/^\s*([^#=\s]+)\s*=(.*)$/);
      if (!match) {
        return entries;
      }
      const value = match[2].trim().replace(/^(['"])(.*)\1$/, '$2');
      entries[match[1]] = value;
      return entries;
    }, {});
};

const parseExpiryMs = (value) => {
  const timestamp = Number(value);
  if (!Number.isFinite(timestamp) || timestamp <= 0) {
    return 0;
  }
  return timestamp * 1000;
};

const getOneMapConfig = () => {
  const envFile = parseEnvFile();
  return {
    token:
      process.env.ONEMAP_API_TOKEN ||
      envFile.ONEMAP_API_TOKEN ||
      process.env.VITE_ONEMAP_API_TOKEN ||
      envFile.VITE_ONEMAP_API_TOKEN ||
      '',
    expiryMs: parseExpiryMs(process.env.ONEMAP_TOKEN_EXPIRY || envFile.ONEMAP_TOKEN_EXPIRY),
    email: process.env.ONEMAP_EMAIL || envFile.ONEMAP_EMAIL || '',
    password: process.env.ONEMAP_EMAIL_PASSWORD || envFile.ONEMAP_EMAIL_PASSWORD || ''
  };
};

const isTokenFresh = (token, expiryMs = 0) =>
  Boolean(token) && (!expiryMs || expiryMs - TOKEN_EXPIRY_BUFFER_MS > Date.now());

const refreshOneMapToken = async ({ email, password }) => {
  if (!email || !password) {
    const error = new Error('ONEMAP_TOKEN_MISSING');
    error.statusCode = 503;
    throw error;
  }

  if (!pendingTokenRefresh) {
    pendingTokenRefresh = fetch(ONEMAP_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    })
      .then(async (response) => {
        if (!response.ok) {
          const error = new Error(`ONEMAP_TOKEN_${response.status}`);
          error.statusCode = response.status;
          throw error;
        }

        const data = await response.json();
        if (!data?.access_token) {
          const error = new Error('ONEMAP_TOKEN_INVALID_RESPONSE');
          error.statusCode = 502;
          throw error;
        }

        cachedToken = data.access_token;
        cachedTokenExpiryMs = parseExpiryMs(data.expiry_timestamp);
        return cachedToken;
      })
      .finally(() => {
        pendingTokenRefresh = null;
      });
  }

  return pendingTokenRefresh;
};

const getOneMapToken = async ({ forceRefresh = false } = {}) => {
  if (!forceRefresh && isTokenFresh(cachedToken, cachedTokenExpiryMs)) {
    return cachedToken;
  }

  const config = getOneMapConfig();
  if (!forceRefresh && isTokenFresh(config.token, config.expiryMs)) {
    cachedToken = config.token;
    cachedTokenExpiryMs = config.expiryMs;
    return cachedToken;
  }

  if (config.email && config.password) {
    return refreshOneMapToken(config);
  }

  if (config.token) {
    cachedToken = config.token;
    cachedTokenExpiryMs = config.expiryMs;
    return cachedToken;
  }

  const error = new Error('ONEMAP_TOKEN_MISSING');
  error.statusCode = 503;
  throw error;
};

const isValidPoint = (point) =>
  point &&
  Number.isFinite(Number(point.lat)) &&
  Number.isFinite(Number(point.lng));

const readRequestBody = (req) =>
  new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 32_000) {
        reject(new Error('REQUEST_TOO_LARGE'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });

const sendJson = (res, statusCode, payload) => {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
};

const requestOneMapDriveRoute = async ({ origin, destination, token }) => {
  if (!isValidPoint(origin) || !isValidPoint(destination)) {
    const error = new Error('INVALID_ROUTE_POINTS');
    error.statusCode = 400;
    throw error;
  }

  const params = new URLSearchParams({
    start: `${Number(origin.lat)},${Number(origin.lng)}`,
    end: `${Number(destination.lat)},${Number(destination.lng)}`,
    routeType: 'drive'
  });

  const response = await fetch(`${ONEMAP_ROUTE_URL}?${params.toString()}`, {
    headers: { Authorization: token }
  });

  return response;
};

export const fetchOneMapDriveRoute = async ({ origin, destination, token } = {}) => {
  let authToken = token || (await getOneMapToken());
  let response = await requestOneMapDriveRoute({ origin, destination, token: authToken });

  if (!token && response.status === 401) {
    authToken = await getOneMapToken({ forceRefresh: true });
    response = await requestOneMapDriveRoute({ origin, destination, token: authToken });
  }

  if (!response.ok) {
    const error = new Error(`ONEMAP_ROUTING_${response.status}`);
    error.statusCode = response.status;
    throw error;
  }

  return response.json();
};

export const handleOneMapRouteRequest = async (req, res) => {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'METHOD_NOT_ALLOWED' });
    return;
  }

  try {
    const body = JSON.parse((await readRequestBody(req)) || '{}');
    const data = await fetchOneMapDriveRoute({
      origin: body.origin,
      destination: body.destination
    });
    sendJson(res, 200, data);
  } catch (error) {
    const statusCode = error.statusCode && error.statusCode >= 400 ? error.statusCode : 500;
    sendJson(res, statusCode, { error: error.message || 'ONEMAP_ROUTE_PROXY_FAILED' });
  }
};

const ONEMAP_SEARCH_URL = 'https://www.onemap.gov.sg/api/common/elastic/search';

const requestOneMapSearch = (searchVal, pageNum, token) => {
  const params = new URLSearchParams({
    searchVal,
    returnGeom: 'Y',
    getAddrDetails: 'Y',
    pageNum: String(pageNum || 1)
  });
  return fetch(`${ONEMAP_SEARCH_URL}?${params.toString()}`, {
    headers: token ? { Authorization: token } : {}
  });
};

export const fetchOneMapSearch = async (searchVal, pageNum = 1) => {
  let token = await getOneMapToken();
  let response = await requestOneMapSearch(searchVal, pageNum, token);
  if (response.status === 401) {
    token = await getOneMapToken({ forceRefresh: true });
    response = await requestOneMapSearch(searchVal, pageNum, token);
  }
  if (!response.ok) {
    const error = new Error(`ONEMAP_SEARCH_${response.status}`);
    error.statusCode = response.status;
    throw error;
  }
  return response.json();
};

export const handleOneMapSearchRequest = async (req, res) => {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'METHOD_NOT_ALLOWED' });
    return;
  }

  try {
    const url = new URL(req.url || '', 'http://localhost');
    const searchVal = (url.searchParams.get('searchVal') || '').trim().slice(0, 200);
    if (!searchVal) {
      sendJson(res, 400, { error: 'MISSING_SEARCH_VALUE' });
      return;
    }
    const data = await fetchOneMapSearch(searchVal, url.searchParams.get('pageNum') || 1);
    sendJson(res, 200, data);
  } catch (error) {
    const statusCode = error.statusCode && error.statusCode >= 400 ? error.statusCode : 500;
    sendJson(res, statusCode, { error: error.message || 'ONEMAP_SEARCH_PROXY_FAILED' });
  }
};
