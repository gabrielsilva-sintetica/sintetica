'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@painel/ui';
import { Button, Input, Badge, Emblem } from '@painel/ui';
import { Play, Pause } from 'lucide-react';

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
          setErrorMessage('Muitas tentativas sem sucesso. Acesso bloqueado temporariamente.');
        } else {
          setErrorMessage(data.error?.message || 'Falha ao autenticar. Verifique seus dados.');
        }
        setLoading(false);
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setErrorMessage('Erro de comunicação com o servidor de autenticação.');
      setLoading(false);
    }
  };

  return (
    <main
      id="conteudo-principal"
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        background: 'var(--bg-main)',
        padding: 'clamp(var(--pad-sm), 4vw, var(--pad-xl))',
        overflow: 'hidden',
      }}
    >
      {/* 1. Título H1 Semântico Acessível para Leitores de Tela */}
      <h1 className="sr-only">Painel Sintetica A2A — Acesso ao Centro de Comando</h1>

      {/* 2. Cena de Fundo: Vídeo em Loop da A6 com Poster e Fallback */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          poster="/painel/login/login-lattice-poster.webp"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.42,
          }}
          aria-hidden="true"
        >
          <source src="/painel/login/login-lattice-loop.webm" type="video/webm" />
          <source src="/painel/login/login-lattice-loop.mp4" type="video/mp4" />
        </video>

        {/* Camada de Aura Púrpura e Grão da A6 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 40%, rgba(168, 85, 247, 0.12) 0%, transparent 70%)',
          }}
          aria-hidden="true"
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: "url('/painel/textures/grain-subtle.webp')",
            backgroundRepeat: 'repeat',
            opacity: 0.4,
          }}
          aria-hidden="true"
        />
      </div>

      {/* 3. Botão de Controle de Animação do Fundo */}
      <button
        type="button"
        onClick={toggleVideo}
        aria-label={videoPlaying ? 'Pausar animação de fundo' : 'Reproduzir animação de fundo'}
        style={{
          position: 'absolute',
          bottom: 'var(--pad-md)',
          right: 'var(--pad-md)',
          zIndex: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          minHeight: '44px',
          minWidth: '44px',
          padding: '0 12px',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(10, 10, 12, 0.75)',
          backdropFilter: 'blur(8px)',
          border: '1px solid var(--border-color)',
          color: 'var(--text-soft)',
          fontSize: '11px',
          fontFamily: 'var(--font-mono)',
        }}
      >
        {videoPlaying ? <Pause size={14} /> : <Play size={14} />}
        <span>{videoPlaying ? 'Pausar cena' : 'Animar cena'}</span>
      </button>

      {/* 4. Caixa Central de Login */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '440px',
          zIndex: 10,
        }}
      >
        {/* Emblema Oficial da Marca (A6) */}
        <div
          style={{
            width: '80px',
            height: '80px',
            margin: '0 auto var(--pad-lg)',
            filter: 'drop-shadow(0 0 28px rgba(168, 85, 247, 0.45))',
          }}
          aria-hidden="true"
        >
          <Emblem />
        </div>

        <Card glass glow>
          <CardHeader style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
              <Badge variant="accent">Autenticação Segura</Badge>
            </div>
            <CardTitle as="h2">Painel Sintetica A2A</CardTitle>
            <CardDescription>
              Acesso exclusivo para operação e auditoria da rede multi-agêntica.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {errorMessage ? (
              <div
                role="alert"
                style={{
                  background: 'var(--danger-a15)',
                  border: '1px solid var(--danger)',
                  color: '#fff',
                  borderRadius: 'var(--radius-md)',
                  padding: '10px 14px',
                  fontSize: 'var(--step--1)',
                  marginBottom: 'var(--pad-md)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span aria-hidden="true" style={{ color: 'var(--danger)', fontWeight: 'bold' }}>
                  ⚠
                </span>
                <span>
                  {errorMessage}
                  {lockoutSeconds > 0 ? ` (${lockoutSeconds}s restantes)` : ''}
                </span>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)' }}>
              <Input
                label="Identificador ou E-mail"
                placeholder="operador@sintetica.ai"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading || lockoutSeconds > 0}
                required
                autoFocus
                autoComplete="username"
              />

              <Input
                label="Senha de Acesso"
                placeholder="••••••••••••"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading || lockoutSeconds > 0}
                required
                autoComplete="current-password"
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                disabled={lockoutSeconds > 0 || !username.trim() || !password.trim()}
                style={{ width: '100%', marginTop: 'var(--pad-xs)', minHeight: '48px' }}
              >
                {lockoutSeconds > 0
                  ? `Bloqueado (${lockoutSeconds}s)`
                  : 'Acessar centro de comando'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div style={{ textAlign: 'center', marginTop: 'var(--pad-lg)' }}>
          <span style={{ fontSize: 'var(--step--2)', color: 'var(--text-faint)', fontFamily: 'var(--font-mono)' }}>
            Sintetica Soluções Inteligentes • Sessão Criptografada
          </span>
        </div>
      </div>
    </main>
  );
}
