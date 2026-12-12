import { Route, Switch } from 'react-router-dom';
import Notice from '../components/Notice';
import { ProfileProvider, useProfile } from '../context/ProfileContext';
import { SavedProvider, useSaved } from '../context/SavedContext';
import BmiPage from './BmiPage';
import ExercisePage from './ExercisePage';
import ExercisesPage from './ExercisesPage';
import MealPlanPage from './MealPlanPage';
import MealsPage from './MealsPage';
import NotFoundPage from './NotFoundPage';
import PlanPage from './PlanPage';
import ProfilePage from './ProfilePage';
import ProgressPage from './ProgressPage';
import RecipePage from './RecipePage';
import SavedPage from './SavedPage';

function SaveError() {
  const saved = useSaved().error;
  const profile = useProfile().error;
  const error = saved || profile;
  return error ? <div className="container"><Notice tone="error">{error}</Notice></div> : null;
}

export default function SignedInArea() {
  return (
    <SavedProvider>
      <ProfileProvider>
        <SaveError />
        <Switch>
          <Route exact path="/exercises" component={ExercisesPage} />
          <Route exact path="/exercises/:id" component={ExercisePage} />
          <Route exact path="/meals" component={MealsPage} />
          <Route exact path="/meals/:id" component={RecipePage} />
          <Route exact path="/meal-plan" component={MealPlanPage} />
          <Route exact path="/plan" component={PlanPage} />
          <Route exact path="/profile" component={ProfilePage} />
          <Route exact path="/progress" component={ProgressPage} />
          <Route exact path="/saved" component={SavedPage} />
          <Route exact path="/bmi" component={BmiPage} />
          <Route component={NotFoundPage} />
        </Switch>
      </ProfileProvider>
    </SavedProvider>
  );
}
