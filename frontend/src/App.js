import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import GymHome from "@/pages/GymHome";
import { Toaster } from "@/components/ui/sonner";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<GymHome />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        theme="dark"
        position="top-right"
        toastOptions={{
          style: {
            background: "#141414",
            border: "1px solid #27272a",
            color: "#ffffff",
            borderRadius: "2px",
          },
        }}
      />
    </div>
  );
}

export default App;
