import { Analytics } from "@vercel/analytics/react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import AnniversaryPage from "./pages/AnniversaryPage";
import OurStoryPage from "./pages/OurStoryPage";
import BirthdayGate from "./components/birthday/BirthdayGate";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AnniversaryPage />} />
        <Route path="/anniversary" element={<OurStoryPage />} />
      </Routes>
      <BirthdayGate />
      <Analytics />
    </BrowserRouter>
  );
}

export default App;
