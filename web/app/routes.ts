import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
    index('routes/home.tsx'),
    route('patients', 'routes/patients.tsx'),
    route('activities/breathing', 'routes/activities/breathing.tsx'),
    route('activities/walking', 'routes/activities/walking.tsx'),
    route('activities/music', 'routes/activities/music.tsx'),
] satisfies RouteConfig;
