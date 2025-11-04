import React, { useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  auth,
} from "../firebase/auth";
import { useNavigate } from "react-router-dom";

export default function Login(){
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const navegar = useNavigate();

  // Paleta de cores da área de Login
  const cor = {
    bg:"#0a0a0c", 
    superficie:"#16161a", 
    texto:"#f1f1f3", 
    sutil:"#9a9aa1",
    borda:"#23232a",
    primaria:"#ff007f", 
    input:"#0e1116"
  };

  const s = {

    tela:{ 
      minHeight:"100vh", 
      display:"grid", 
      placeItems:"center", 
      background:cor.bg, 
      padding:24 
    },

    cartao:{ 
      width:"100%", 
      maxWidth:420, 
      background:cor.superficie, 
      color:cor.texto,
      border:`1px solid ${cor.borda}`, 
      borderRadius:18, 
      padding:28, 
      textAlign:"center",
      boxShadow:"0 10px 28px rgba(0,0,0,.35)" 
    },

    titulo:{ 
      fontSize:22, 
      fontWeight:600, 
      marginBottom:6 
    },

    tituloSpan:{ 
      color:cor.primaria 
    },
    sub:{ 
      color:cor.sutil, 
      fontSize:14, 
      marginBottom:18 
    },

    form:{ 
      display:"grid", 
      gap:12, 
      textAlign:"left" 
    },

    rotulo:{ 
      display:"grid", 
      gap:6, 
      fontSize:13, 
      color:cor.sutil 
    },

    input:{ 
      width:"100%", 
      padding:"10px 12px", 
      borderRadius:10,
      border:`1px solid ${cor.borda}`, 
      background:cor.input, 
      color:cor.texto, 
      outline:"none" },

    erro:{ 
      background:"rgba(255,0,127,.10)", 
      border:"1px solid rgba(255,0,127,.30)",
      color:"#ffb4c8", 
      borderRadius:10, 
      padding:8, 
      fontSize:13 
    },

    acoes:{ 
      display:"grid", 
      gridTemplateColumns:"1fr 1fr", 
      gap:10, marginTop:6 
    },

    btnPrim:{ 
      width:"100%", 
      padding:"10px 16px",
       borderRadius:10, 
       fontWeight:700, 
       cursor:"pointer",
      background:cor.primaria, 
      color:"#10010b", 
      border:`1px solid ${cor.primaria}` 
    },

    btnSec:{ 
      width:"100%", 
      padding:"10px 16px", 
      borderRadius:10, 
      fontWeight:700, 
      cursor:"pointer",
      background:"transparent", 
      color:cor.texto, border:`1px solid ${cor.borda}` },
  };

  async function registrar(e){
    e.preventDefault();
    setCarregando(true); setErro(null);
    try{
      await createUserWithEmailAndPassword(auth, email, senha);
      navegar("/");
    }catch(err){ setErro(err.message); }
    finally{ setCarregando(false); }
  }

  async function entrar(e){
    e.preventDefault();
    setCarregando(true); setErro(null);
    try{
      await signInWithEmailAndPassword(auth, email, senha);
      navegar("/");
    }catch(err){ setErro(err.message); }
    finally{ setCarregando(false); }
  }

  return (
    <div style={s.tela}>
      <div style={s.cartao}>
        <h2 style={s.titulo}>Iara <span style={s.tituloSpan}>Games</span></h2>
        <p style={s.sub}>Acesse sua conta para continuar</p>

        <form style={s.form}>
          <label style={s.rotulo}>
            E-mail
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} style={s.input} required />
          </label>
          <label style={s.rotulo}>
            Senha
            <input type="password" value={senha} onChange={e=>setSenha(e.target.value)} style={s.input} required />
          </label>

          {erro && <p style={s.erro}>Erro: {erro}</p>}

          <div style={s.acoes}>
            <button onClick={entrar} disabled={carregando} style={s.btnPrim}>
              {carregando ? "Entrando..." : "Entrar"}
            </button>
            <button onClick={registrar} disabled={carregando} style={s.btnSec}>
              Registrar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
