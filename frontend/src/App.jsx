import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/login";
import Signup from "./pages/Signup";
import ChooseRole from "./pages/ChooseRole";

const Home = () => {
  return (
    <div className="overflow-hidden">
      <LandingPage />
    </div>
  );
};

const App = () => (
  <Router>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/chooserole" element={<ChooseRole />} />
    </Routes>
  </Router>
);

export default App;
