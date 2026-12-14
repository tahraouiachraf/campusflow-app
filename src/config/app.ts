export const APP_NAME = 'CampusFlow';
export const DEFAULT_SERVER_URL = 'https://campusflow.ma';

const isDevelopmentBuild = typeof __DEV__ !== 'undefined' && __DEV__;
const appEnvironment = process.env.EXPO_PUBLIC_APP_ENVIRONMENT ?? (isDevelopmentBuild ? 'development' : 'production');
const nonProductionEnvironments = ['development', 'preview', 'staging', 'test'];
const canEnableHomework = nonProductionEnvironments.includes(appEnvironment);

/** Mobile-only switches. Homework is hidden in production until the backend rollout is validated. */
export const MOBILE_FEATURES = {
  grades: false,
  homework: canEnableHomework && (process.env.EXPO_PUBLIC_HOMEWORK_ENABLED === 'true' || isDevelopmentBuild && process.env.EXPO_PUBLIC_HOMEWORK_ENABLED !== 'false'),
  homeworkProgress: canEnableHomework && process.env.EXPO_PUBLIC_HOMEWORK_PROGRESS_ENABLED === 'true',
} as const;

export const APP_ENVIRONMENT = appEnvironment;

