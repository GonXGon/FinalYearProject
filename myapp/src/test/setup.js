import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/react';

// The first visit to a lazy page has to load its code.
configure({ asyncUtilTimeout: 5000 });
