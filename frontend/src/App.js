import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import Navbar from './components/Navbar';
// Import your pages/components
import Footer from './components/Footer';

import LoginPage from './pages/LoginPage';
import Signup from './pages/SignUp';
function App() {
  return (
    <Router >
    <Navbar/>
      <div>
        {/* You can add a Navbar here if needed */}

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/signup" element={<Signup/>} />
          <Route path="/loginpage" element={<LoginPage />} />
        </Routes>
      </div>
      {/* <Footer></Footer> */}
    </Router>

  );
}

export default App;

