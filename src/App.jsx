import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:3000";
const REFRESH_MS = 10000; // Actualiza cada 10 segundos

export default function App() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [ultimaActualizacion, setUltimaActualizacion] = useState(null);

  const cargarEstado = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_URL}/auth/estado`, {
        timeout: 60000, // Tolerante al despertar de Render
      });
      setUsuarios(data.usuarios ?? []);
      setError("");
      setUltimaActualizacion(new Date());
    } catch {
      setError("No se pudo conectar con el servidor. Reintentando...");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarEstado();
    const intervalo = setInterval(cargarEstado, REFRESH_MS);
    return () => clearInterval(intervalo);
  }, [cargarEstado]);

  const totalEnLinea = usuarios.filter((u) => u.en_linea).length;

  return (
    <main className="container">
      <header className="header">
        <div>
          <h1>TLALMA-LAND</h1>
          <p className="subtitle">Jugadores en tiempo real</p>
        </div>
        <div className="counter">
          <span className="dot online" />
          <strong>{totalEnLinea}</strong> / {usuarios.length} en línea
        </div>
      </header>

      <div className="toolbar">
        <span className="updated">
          {ultimaActualizacion
            ? `Actualizado: ${ultimaActualizacion.toLocaleTimeString()}`
            : "Conectando..."}
        </span>
        <button onClick={cargarEstado} disabled={cargando}>
          Actualizar
        </button>
      </div>

      {error && <div className="alert">{error}</div>}

      {cargando ? (
        <p className="empty">
          Cargando jugadores (si Render estaba dormido, puede tardar unos
          segundos)...
        </p>
      ) : usuarios.length === 0 ? (
        <p className="empty">Aún no hay jugadores registrados.</p>
      ) : (
        <ul className="user-list">
          {usuarios.map((u) => (
            <li
              key={u.id}
              className={`user-card ${u.en_linea ? "is-online" : ""}`}
            >
              <span className="username">{u.usuario}</span>
              <span className={`badge ${u.en_linea ? "online" : "offline"}`}>
                <span className={`dot ${u.en_linea ? "online" : "offline"}`} />
                {u.en_linea ? "En línea" : "Desconectado"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
