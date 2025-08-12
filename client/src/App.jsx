import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Importing components according to your folder structure
import Home from './components/clints/Home';
import AdminHomePage from './components/Admin/adminHomePage';
import About from './components/clints/clientCompenents/About';
import Project from './components/clints/clientCompenents/Project';
import Contact from './components/clints/clientCompenents/ContactUs;';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Project />} />
        <Route path="/contact" element={<Contact />} />

        {/* Admin Dashboard */}
        <Route path="/admin" element={<AdminHomePage />} />
      </Routes>
    </Router>
  );
}

export default App;
