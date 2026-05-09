const { XMLParser } = require('fast-xml-parser');

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  trimValues: true,
  parseTagValue: true,
});

function arrayify(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function readDeep(object, path) {
  return path.reduce((current, key) => (current && current[key] !== undefined ? current[key] : undefined), object);
}

function normalizeSapDate(value) {
  if (!value) {
    return null;
  }

  if (typeof value === 'string') {
    const sapDateMatch = value.match(/\/Date\((\d+)\)\//);
    if (sapDateMatch) {
      return new Date(Number(sapDateMatch[1]));
    }
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parsePayload(data) {
  if (typeof data !== 'string') {
    return data;
  }

  const trimmed = data.trim();
  if (!trimmed) {
    return '';
  }

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      return JSON.parse(trimmed);
    } catch (error) {
      return trimmed;
    }
  }

  if (trimmed.startsWith('<')) {
    try {
      return xmlParser.parse(trimmed);
    } catch (error) {
      return trimmed;
    }
  }

  return trimmed;
}

function extractCollection(data) {
  const parsed = parsePayload(data);

  if (Array.isArray(parsed)) {
    return parsed;
  }

  const jsonCandidates = [
    parsed?.value,
    parsed?.d?.results,
    parsed?.d?.value,
    readDeep(parsed, ['feed', 'entry']),
    readDeep(parsed, ['entry']),
  ];

  for (const candidate of jsonCandidates) {
    if (candidate) {
      return arrayify(candidate).map(normalizeXmlEntity);
    }
  }

  return [];
}

function normalizeXmlEntity(entry) {
  if (!entry || typeof entry !== 'object') {
    return entry;
  }

  if (entry.content?.properties) {
    return flattenXmlProperties(entry.content.properties);
  }

  return flattenXmlProperties(entry);
}

function flattenXmlProperties(object) {
  if (Array.isArray(object)) {
    return object.map(flattenXmlProperties);
  }

  if (!object || typeof object !== 'object') {
    return object;
  }

  const result = {};

  for (const [key, value] of Object.entries(object)) {
    if (key.startsWith('@')) {
      continue;
    }

    if (value && typeof value === 'object' && 'text' in value && Object.keys(value).length <= 2) {
      result[key] = value.text;
      continue;
    }

    result[key] = flattenXmlProperties(value);
  }

  return result;
}

function extractEntity(data) {
  const parsed = parsePayload(data);

  if (!parsed) {
    return null;
  }

  const candidates = [
    parsed?.d,
    parsed?.value && !Array.isArray(parsed.value) ? parsed.value : null,
    parsed?.entry,
    parsed,
  ];

  for (const candidate of candidates) {
    if (candidate && !Array.isArray(candidate)) {
      return normalizeXmlEntity(candidate);
    }
  }

  return null;
}

module.exports = {
  extractCollection,
  extractEntity,
  normalizeSapDate,
  parsePayload,
};
