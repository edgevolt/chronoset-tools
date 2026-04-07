import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Timezone from './pages/Timezone';

import Pomodoro from './pages/Pomodoro';
import DevOps from './pages/DevOps';
import Countdown from './pages/Countdown';
import Calc from './pages/Calc';
import Extras from './pages/Extras';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="timezones" element={<Timezone />} />

          <Route path="pomodoro" element={<Pomodoro />} />
          <Route path="devops" element={<DevOps />} />
          <Route path="countdown" element={<Countdown />} />
          <Route path="calc" element={<Calc />} />
          <Route path="extras" element={<Extras />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
