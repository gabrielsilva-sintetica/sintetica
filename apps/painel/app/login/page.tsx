'use client';

// Login na linguagem do site da Sintetica: o Vega no palco (monograma em luz, título display) e o acesso em vidro ao lado.
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { VegaMarca } from '@painel/vega';
import { ArrowUpRight, Play, Pause } from 'lucide-react';
import s from './login.module.css';

const CELULAR = '(max-width: 768px)';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (lockoutSeconds > 0) {
      timer = setInterval(() => {
        setLockoutSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  // Respeita prefers-reduced-motion e saveData
  useEffect(() => {
    const isReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSaveData = Boolean((navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData);

    if (isReduced || isSaveData) {
      setVideoPlaying(false);
      videoRef.current?.pause();
    }
    // No celular, o pôster da versão vertical (o vídeo já escolhe pela fonte com media).
    if (videoRef.current && window.matchMedia(CELULAR).matches) {
      videoRef.current.poster = '/painel/login/login-lattice-mobile-poster.webp';
    }
  }, []);

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setVideoPlaying(true);
    } else {
      video.pause();
      setVideoPlaying(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;

    setLoading(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429) {
          const waitSecs = data.error?.details?.waitSeconds || 60;
          setLockoutSeconds(waitSecs);
          setErrorMessage('Muitas tentativas seguidas. Espere um pouco.');
        } else {
          setErrorMessage(data.error?.message || 'Não deu para entrar. Confira o identificador e a senha.');
        }
        setLoading(false);
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setErrorMessage('Sem resposta do servidor. Tente de novo.');
      setLoading(false);
    }
  };

  const bloqueado = loading || lockoutSeconds > 0;

  return (
    <main id="conteudo-principal" className={s.pagina}>
      <div className={s.fundo} aria-hidden="true">
        <video
          ref={videoRef}
          className={s.video}
          autoPlay
          loop
          muted
          playsInline
          poster="/painel/login/login-lattice-poster.webp"
        >
          <source src="/painel/login/login-lattice-loop-mobile.webm" type="video/webm" media={CELULAR} />
          <source src="/painel/login/login-lattice-loop-mobile.mp4" type="video/mp4" media={CELULAR} />
          <source src="/painel/login/login-lattice-loop.webm" type="video/webm" />
          <source src="/painel/login/login-lattice-loop.mp4" type="video/mp4" />
        </video>
        <div className={s.aura} />
        <div className={s.grao} />
      </div>

      {/* Palco: a marca e o Vega */}
      <section className={s.palco} aria-labelledby="titulo-login">
        <div className={s.marcaTopo}>
          <img src="/painel/brand/sintetica-branco.svg" alt="Sintetica" width={124} height={18} />
          <span>Painel A2A</span>
        </div>

        <div className={s.centro}>
          <div className={s.rosto} aria-hidden="true">
            <VegaMarca estado="repouso" tamanho={220} decorativo />
          </div>
          <div>
            <p className={s.eyebrow}>[00 / Acesso]</p>
            <h1 id="titulo-login" className={s.display}>
              Vega
              <span className={s.displayContorno}>Comando</span>
            </h1>
            <p className={s.lead}>
              O agente que conduz o A2A da Sintetica: lê os eventos, roteia o trabalho entre os agentes e chama você na
              hora da decisão.
            </p>
          </div>
        </div>

        <div className={s.rodape}>
          <span>Sintetica Soluções Inteligentes</span>
          <button
            type="button"
            className={s.botaoCena}
            onClick={toggleVideo}
            aria-label={videoPlaying ? 'Pausar animação de fundo' : 'Reproduzir animação de fundo'}
          >
            {videoPlaying ? <Pause size={12} /> : <Play size={12} />}
            {videoPlaying ? 'Pausar cena' : 'Animar cena'}
          </button>
        </div>
      </section>

      {/* Acesso */}
      <section className={s.lado} aria-labelledby="titulo-acesso">
        <form onSubmit={handleSubmit} className={s.form}>
          <h2 id="titulo-acesso" className={s.formTitulo}>
            Entrar
          </h2>

          {errorMessage ? (
            <div role="alert" className={s.erro}>
              {errorMessage}
              {lockoutSeconds > 0 ? ` (${lockoutSeconds}s)` : ''}
            </div>
          ) : null}

          <label className={s.campo}>
            <span className={s.rotulo}>Identificador ou e-mail</span>
            <input
              className={s.entrada}
              placeholder="operador@sintetica.ai"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={bloqueado}
              required
              autoFocus
              autoComplete="username"
            />
          </label>

          <label className={s.campo}>
            <span className={s.rotulo}>Senha</span>
            <input
              className={s.entrada}
              placeholder="••••••••••••"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={bloqueado}
              required
              autoComplete="current-password"
            />
          </label>

          <button
            type="submit"
            className={s.entrar}
            disabled={bloqueado || !username.trim() || !password.trim()}
          >
            <span>{loading ? 'Entrando…' : lockoutSeconds > 0 ? `Espere ${lockoutSeconds}s` : 'Entrar no comando'}</span>
            <span className={s.seta} aria-hidden="true">
              <ArrowUpRight size={16} />
            </span>
          </button>
        </form>
      </section>
    </main>
  );
}
