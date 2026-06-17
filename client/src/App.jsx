import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { NewsFeed } from './pages/NewsFeed';
import { Radar } from './pages/Radar';
import { Portfolio } from './pages/Portfolio';
import { Forecaster } from './pages/Forecaster';
import { Settings } from './pages/Settings';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<NewsFeed />} />
          <Route path="radar" element={<Radar />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="forecaster" element={<Forecaster />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
