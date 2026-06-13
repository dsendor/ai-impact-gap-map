// Color maps for the 12 domains in the new platform.
// Hues match the original site's 6 domains; 6 new domains use analogous hues.
export const DOMAIN_COLORS: Record<string, string> = {
  Healthcare: '#5B9BD5',
  Education: '#6BAF7B',
  'Climate/Energy': '#D4900A',
  'Scientific Research': '#9B7DC8',
  'Labor/Employment': '#D4A843',
  'Cross-Domain': '#8E8578',
  'Economy/AI Industry': '#D4900A',
  'Agriculture/Water': '#6BAF7B',
  'Entertainment/Creative Industries': '#9B7DC8',
  'Housing/Cost of Living': '#5B9BD5',
  'Government/Public Services': '#8E8578',
  'Conservation/Environment': '#2D8B5F',
};

export const TYPE_COLORS: Record<string, string> = {
  Benefit: '#6BAF7B',
  Harm: '#F87171',
  Mitigation: '#60A5FA',
};

export const INVESTMENT_COLORS: Record<string, string> = {
  Heavy: '#5B9BD5',
  Moderate: '#7BAFCF',
  Light: '#A3C4DB',
  'Minimal/None': '#C7402D',
  Unknown: '#6B635A',
};

export const EVIDENCE_COLORS: Record<string, string> = {
  Strong: '#6BAF7B',
  Moderate: '#D4A843',
  Speculative: '#D4900A',
  None: '#C7402D',
};

export const IMPACT_COLORS: Record<string, string> = {
  Transformational: '#9B7DC8',
  Large: '#6BAF7B',
  Moderate: '#D4A843',
  Small: '#8E8578',
};

export const IMPACT_VALUES: Record<string, number> = {
  Transformational: 4,
  Large: 3,
  Moderate: 2,
  Small: 1,
};

export const INVESTMENT_VALUES: Record<string, number> = {
  Heavy: 4,
  Moderate: 3,
  Light: 2,
  'Minimal/None': 1,
  Unknown: 0,
};

export const INVESTMENT_NUMERIC: Record<string, number> = {
  Heavy: 4,
  Moderate: 3,
  Light: 2,
  'Minimal/None': 1,
  Unknown: 0,
};

export const EVIDENCE_SIZE: Record<string, number> = {
  Strong: 16,
  Moderate: 13,
  Speculative: 8,
  None: 4,
};
