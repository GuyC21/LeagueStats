import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { MainLayout } from "./components";
import { HomePage, ChampionDetail, LoginPage } from "./pages";
import "./App.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/champion/:id" element={<ChampionDetail />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
