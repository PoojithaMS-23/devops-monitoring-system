import { useEffect, useState } from "react";
import axios from "axios";

function App() {

  const [metrics, setMetrics] = useState({});

  useEffect(() => {

    const fetchMetrics = async () => {

      try {

        const response = await axios.get("http://localhost:8000/metrics");

        setMetrics(response.data);

      } catch (error) {

        console.log(error);

      }

    };

    fetchMetrics();

    const interval = setInterval(fetchMetrics, 3000);

    return () => clearInterval(interval);

  }, []);

  return (

    <div style={{padding:"40px"}}>

      <h1>Server Monitoring Dashboard</h1>

      <h2>CPU Usage: {metrics.cpu}%</h2>

      <h2>Memory Usage: {metrics.memory}%</h2>

      <h2>Disk Usage: {metrics.disk}%</h2>

    </div>

  );

}

export default App;
