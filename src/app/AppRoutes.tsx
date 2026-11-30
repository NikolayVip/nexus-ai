import { Route, Routes } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import HomePage from '../pages/HomePage';
import SubjectsPage from '../pages/SubjectsPage';
import AssignmentsPage from '../pages/AssignmentsPage';
import NotFoundPage from '../pages/NotFoundPage';
import ProgressPage from '../pages/ProgressPage';
import SubjectPage from '../pages/SubjectPage';
import TutorPage from '../pages/TutorPage';
import LessonPage from '../pages/LessonPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/subjects" element={<SubjectsPage />} />
        <Route path="/assignments" element={<AssignmentsPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/subjects/:subjectId" element={<SubjectPage />} />
        <Route path="/subjects/:subjectId/topics/:topicId" element={<LessonPage />} />
        <Route path="/tutor" element={<TutorPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
