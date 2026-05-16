import { useEffect, useState } from "react";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Server, Cpu, HardDrive, Network } from "lucide-react";
import "./index.css"; // Assume basic resets are here

function App() {
  const [metricsHistory, setMetricsHistory] = useState([]);
  const [latestMetric, setLatestMetric] = useState(null);
  const [wsStatus, setWsStatus] = useState("Connecting...");

  useEffect(() => {
    // 1. Fetch historical metrics
    const fetchMetrics = async () => {
      try {
        const response = await axios.get("http://localhost:8000/metrics/");
        const data = response.data.map(d => ({
          ...d,
          timeStr: new Date(d.timestamp).toLocaleTimeString()
        }));
        setMetricsHistory(data);
        if (data.length > 0) setLatestMetric(data[data.length - 1]);
      } catch (error) {
        console.error("Error fetching historical metrics:", error);
      }
    };
    fetchMetrics();

    let ws;
    let reconnectTimeout;

    const connectWebSocket = () => {
      ws = new WebSocket("ws://localhost:8000/ws/live");

      ws.onopen = () => {
        setWsStatus("Connected");
      };

      ws.onmessage = (event) => {
        try {
          const newMetric = JSON.parse(event.data);
          newMetric.timeStr = new Date(newMetric.timestamp).toLocaleTimeString();
          
          setLatestMetric(newMetric);
          setMetricsHistory(prev => {
            const updated = [...prev, newMetric];
            if (updated.length > 50) updated.shift();
            return updated;
          });
        } catch (e) {
          console.error("Error parsing websocket message", e);
        }
      };

      ws.onclose = () => {
        setWsStatus("Disconnected");
        // Auto-reconnect after 3 seconds
        reconnectTimeout = setTimeout(connectWebSocket, 3000);
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
        setWsStatus("Error");
        ws.close(); // Force close to trigger onclose and reconnect
      };
    };

    connectWebSocket();

    return () => {
      clearTimeout(reconnectTimeout);
      if (ws) {
        ws.onclose = null; // Prevent reconnect loop on unmount
        ws.close();
      }
    };
  }, []);

  const darkThemeStyles = {
    dashboard: {
      backgroundColor: "#0f1115",
      color: "#e2e8f0",
      minHeight: "100vh",
      padding: "30px 40px",
      fontFamily: "'Inter', 'Roboto', sans-serif",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "30px",
      paddingBottom: "20px",
      borderBottom: "1px solid #1e293b"
    },
    statusBadge: {
      padding: "6px 12px",
      borderRadius: "20px",
      fontSize: "14px",
      fontWeight: "bold",
      backgroundColor: wsStatus === "Connected" ? "rgba(16, 185, 129, 0.2)" : "rgba(239, 68, 68, 0.2)",
      color: wsStatus === "Connected" ? "#10b981" : "#ef4444",
      display: "flex",
      alignItems: "center",
      gap: "6px"
    },
    metricCard: {
      backgroundColor: "#1e293b",
      padding: "24px",
      borderRadius: "16px",
      margin: "10px 0",
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      display: "flex",
      flexDirection: "column",
      gap: "10px",
      border: "1px solid #334155",
      position: "relative",
      overflow: "hidden"
    },
    chartContainer: {
      backgroundColor: "#1e293b",
      padding: "24px",
      borderRadius: "16px",
      marginTop: "30px",
      border: "1px solid #334155",
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
      height: "400px"
    }
  };

  return (
    <div style={darkThemeStyles.dashboard}>
      <div style={darkThemeStyles.header}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Server size={32} color="#3b82f6" />
          <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "700" }}>DevOps Monitoring Platform</h1>
        </div>
        <div style={darkThemeStyles.statusBadge}>
          <div style={{
            width: "8px", height: "8px", borderRadius: "50%", 
            backgroundColor: wsStatus === "Connected" ? "#10b981" : "#ef4444"
          }} />
          WebSocket: {wsStatus}
        </div>
      </div>

      {latestMetric ? (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" }}>
            
            <div style={darkThemeStyles.metricCard}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#94a3b8" }}>
                <Cpu size={20} />
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600" }}>CPU Usage</h3>
              </div>
              <h1 style={{ margin: "10px 0 0 0", fontSize: "36px", color: "#10b981" }}>{latestMetric.cpu}%</h1>
              <div style={{ position: "absolute", bottom: 0, left: 0, height: "4px", backgroundColor: "#10b981", width: `${latestMetric.cpu}%`, transition: "width 0.5s ease" }} />
            </div>

            <div style={darkThemeStyles.metricCard}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#94a3b8" }}>
                <Server size={20} />
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600" }}>Memory Usage</h3>
              </div>
              <h1 style={{ margin: "10px 0 0 0", fontSize: "36px", color: "#3b82f6" }}>{latestMetric.memory}%</h1>
              <div style={{ position: "absolute", bottom: 0, left: 0, height: "4px", backgroundColor: "#3b82f6", width: `${latestMetric.memory}%`, transition: "width 0.5s ease" }} />
            </div>

            <div style={darkThemeStyles.metricCard}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#94a3b8" }}>
                <HardDrive size={20} />
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600" }}>Disk Usage</h3>
              </div>
              <h1 style={{ margin: "10px 0 0 0", fontSize: "36px", color: "#f59e0b" }}>{latestMetric.disk}%</h1>
              <div style={{ position: "absolute", bottom: 0, left: 0, height: "4px", backgroundColor: "#f59e0b", width: `${latestMetric.disk}%`, transition: "width 0.5s ease" }} />
            </div>

            <div style={darkThemeStyles.metricCard}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#94a3b8" }}>
                <Network size={20} />
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600" }}>Active Processes</h3>
              </div>
              <h1 style={{ margin: "10px 0 0 0", fontSize: "36px", color: "#8b5cf6" }}>{latestMetric.running_processes}</h1>
              <div style={{ position: "absolute", bottom: 0, left: 0, height: "4px", backgroundColor: "#8b5cf6", width: "100%" }} />
            </div>

          </div>

          <div style={darkThemeStyles.chartContainer}>
            <h2 style={{ margin: "0 0 20px 0", fontSize: "18px", color: "#f8fafc" }}>Real-time Resource Utilization</h2>
            <ResponsiveContainer width="100%" height="90%">
              <LineChart data={metricsHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="timeStr" stroke="#94a3b8" tick={{fontSize: 12}} />
                <YAxis stroke="#94a3b8" tick={{fontSize: 12}} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f1115", borderColor: "#334155", color: "#f8fafc", borderRadius: "8px" }}
                  itemStyle={{ fontWeight: "bold" }}
                />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="cpu" name="CPU (%)" stroke="#10b981" strokeWidth={3} dot={false} activeDot={{ r: 6 }} isAnimationActive={false} />
                <Line type="monotone" dataKey="memory" name="Memory (%)" stroke="#3b82f6" strokeWidth={3} dot={false} activeDot={{ r: 6 }} isAnimationActive={false} />
                <Line type="monotone" dataKey="disk" name="Disk (%)" stroke="#f59e0b" strokeWidth={3} dot={false} activeDot={{ r: 6 }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "60vh", color: "#94a3b8" }}>
          <div className="spinner" style={{ border: "4px solid rgba(255,255,255,0.1)", borderLeftColor: "#3b82f6", borderRadius: "50%", width: "40px", height: "40px", animation: "spin 1s linear infinite", marginBottom: "20px" }}></div>
          <h2>Waiting for Agent Data...</h2>
          <p>Please ensure the monitoring agent is running.</p>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
      )}
    </div>
  );
}

export default App;
