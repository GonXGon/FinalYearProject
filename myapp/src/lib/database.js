import { getDatabase } from 'firebase/database';
import { app } from './firebase';

// Separate from firebase.js so signed-out pages do not download the database code.
export const db = getDatabase(app);
