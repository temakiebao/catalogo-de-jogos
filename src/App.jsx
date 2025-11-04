import React, { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./index.css";
import Login from "./pages/Login";
import { auth, onAuthStateChanged, signOut } from "./firebase/auth";
import { buscarJogos } from "./api";

/* Aqui vai exigir que o usuário esteja logado */

function RotaProtegida({ usuario, children }){

  if (usuario === undefined) return <p style= {{  padding:16  }}> Carregando… </p>;
  
  if (!usuario) return <Navigate to="/login" replace />;
  
  return children;
}

/* Catálogo de jogos */

function Portal(){
  
  // filtros

  const [busca, setBusca] = useState("");
  const [genero, setGenero] = useState("all");
  const [plataforma, setPlataforma] = useState("all");
  const [ordenar, setOrdenar] = useState("relevance");

  // Dados

  const [jogos, setJogos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  // Carrega da API sempre que filtros mudarem

  useEffect(() => {
    async function carregar(){
      try{
        setCarregando(true); setErro(null);
        const dados = await buscarJogos({ plataforma, genero, ordenarPor: ordenar });
        setJogos(Array.isArray(dados) ? dados : []);
      }catch(e){
        setErro(e.message || String(e)); setJogos([]);
      }finally{ setCarregando(false); }
    }
    carregar();
  }, [plataforma, genero, ordenar]);

  // Busca local por título
  const listaFiltrada = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if(!q) return jogos;
    return jogos.filter(j => (j.title || "").toLowerCase().includes(q));
  }, [jogos, busca]);

  // Ordena local alfabética
  const listaFinal = useMemo(() => {
    if (ordenar === "alphabetical") return [...listaFiltrada].sort((a,b)=>a.title.localeCompare(b.title));
    return listaFiltrada; // outras ordenações já vêm da API
  }, [listaFiltrada, ordenar]);

  function aplicarFiltros(e){ e.preventDefault(); /* a API já recarrega no useEffect */ }
  function limparFiltros(){
    setBusca(""); setGenero("all"); setPlataforma("all"); setOrdenar("relevance");
  }

  return (
    <>
      <header className="cabecalho">
        <div className="cabecalho-titulo">
          <div className="cabecalho-logo" />
          
            <div>Iara <span style={{color:" var(--primaria) "}}>Games</span></div>
        </div>
        <div className="cabecalho-acoes">
          <button onClick={() => signOut(auth)}>Sair</button>
        </div>
      </header>

      <section className="filtros container">
        <form className="filtros-form" onSubmit={aplicarFiltros}>
          <div className="campo">
            <input
              type="text"
              placeholder="Buscar por título…"
              value={busca}
              onChange={(e)=>setBusca(e.target.value)}
              aria-label="Buscar"
            />
          </div>

          <div className="campo">
            <select value={genero} onChange={(e)=>setGenero(e.target.value)} aria-label="Gênero">
              <option value="all">Todos os gêneros</option>
              
              <option value="shooter">Shooter</option>
              
              <option value="mmorpg">MMORPG</option>
              
              <option value="racing">Corrida</option>
              
              <option value="sports">Esportes</option>
              
              <option value="card">Card</option>
              
              <option value="strategy">Strategy</option>
              
              <option value="moba">MOBA</option>
              
              <option value="survival">Survival</option>
              
              <option value="battle-royale">Battle Royale</option>
            </select>
          </div>

          <div className="campo">
            <select value={plataforma} onChange={(e)=>setPlataforma(e.target.value)} aria-label="Plataforma">
              
              <option value="all">Todas as plataformas</option>
              
              <option value="pc">PC</option>
              
              <option value="browser">Browser</option>
            </select>
          </div>

          <div className="campo">
            <select value={ordenar} onChange={(e)=>setOrdenar(e.target.value)} aria-label="Ordenação">
              
              <option value="relevance">Relevância</option>
              
              <option value="alphabetical">A–Z</option>
              
              <option value="release-date">Lançamentos</option>
              
              <option value="popularity">Popularidade</option>
            </select>
          </div>

          <div className="acoes">
            <button type="submit" className="btn-primario">Aplicar filtros</button>
            
            <button type="button" className="btn-reset" onClick={limparFiltros}>Resetar</button>
          </div>
        </form>
      </section>

      <section className="grade container">
        {erro && <div className="cartao" style={{gridColumn:"1 / -1", color:"#ffb4c8"}}>Erro ao carregar: {erro}</div>}

        {carregando
          ? Array.from({ length: 8 }).map((_, i) => 
          <div key={i} className="esqueleto" 
          />)
          : listaFinal.map(j => (
            <article key={j.id} className="cartao">
              
              <img className="miniatura" src={j.thumbnail} alt={j.title} loading="lazy" />
              
              <h3>{j.title}</h3>
              
              <p>{j.short_description}</p>
              
              <div className="cartao-rodape">
                <span>{j.genre}</span>
                <span>{j.platform}</span>
              </div>
              
              <div style={{ 
                marginTop:10 
              }}>
                <a href={j.game_url} target="_blank" rel="noreferrer" style={{ 
                    display:"inline-block", 
                    background:"var(--primaria)", 
                    color:"#10010b",
                    padding:"10px 16px", 
                    borderRadius:10, 
                    fontWeight:700, 
                    textDecoration:"none" 
                  }}>Ver mais</a>
              </div>
            </article>
          ))
        }
      </section>

      <footer className="rodape">Feito com React — Iara Games</footer>
    </>
  );
}

/* Aqui é onde vai definir as rotas */
export default function App(){
  const [usuario, setUsuario] = useState(undefined);

  useEffect(() => {
    const un = onAuthStateChanged(auth, (u) => setUsuario(u));
    return () => un();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          <RotaProtegida usuario={usuario}>
            <Portal />
          </RotaProtegida>
        }/>
        <Route path="/login" element={
          usuario ? <Navigate to="/" replace /> : <Login />
        }/>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
