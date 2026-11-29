import { Routes, Route } from "react-router-dom";
import Quiz from './components/MainPages/Quiz';
import LandingPage from "./components/LandingPage/LandingPage";
import Login from './components/Login/Login';
import Register from './components/Login/Register';
import Home from './components/MainPages/Home';
import Course from "./components/MainPages/Course";
import SharedQuizzes from "./components/MainPages/SharedQuizzes";
import ProtectedRoute from "./components/Utilities/ProtectedRoute";
import ResetPassword from './components/Login/ResetPassword';
import ForgotPassword from "./components/Login/ForgotPassword";
import VerifyEmail from './components/Login/VerifyEmail';
import GradedFileView from './components/Grading/GradedFileView';
import GradingPage from './components/MainPages/GradingPage';
import Settings from './components/MainPages/Settings';
import GradingSelectionPage from './components/MainPages/GradingSelectionPage';
import OnboardingQuestionnaire from './components/Login/OnboardingQuestionnaire';

function App() {
  return (
    <Routes>

      <Route path="/" element={<LandingPage />} />
      <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
      <Route path="/shared" element={<ProtectedRoute><SharedQuizzes /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/grading" element={<ProtectedRoute><GradingSelectionPage /></ProtectedRoute>} />
      <Route path="/courses/:id" element={<ProtectedRoute><Course /></ProtectedRoute>} />
      <Route path="/courses/:courseId/quizzes/:quizId?" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
      <Route path='/courses/:courseId/graded-files/:fileId' element={<ProtectedRoute><GradedFileView /></ProtectedRoute>} />
      <Route path='/courses/:courseId/grading' element={<ProtectedRoute><GradingPage /></ProtectedRoute>} />

      {/* Login + Register */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />
      <Route path="/onboarding" element={<ProtectedRoute><OnboardingQuestionnaire /></ProtectedRoute>} />

    </Routes>
  );
}

export default App;