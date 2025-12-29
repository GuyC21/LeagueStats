import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { MainLayout } from "./components";
import { HomePage, ChampionDetail } from "./pages";
import "./App.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/champion/:id" element={<ChampionDetail />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
